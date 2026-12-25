import {
  RECIPIENTS,
  OCCASIONS,
  VIBES,
  getOfferKind,
  fallbackTagsForOffer,
  lookupPincode,
  productEtaDays,
} from "../../../apps/model-studio/api/_lib/giftEngine.ts";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];

export function shuffle(arr, rng) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Hidden-brief shopper utility in [0, 1] used by both data simulation
 * and closed-loop evaluation. Higher = better fit for the shopper's hidden truth.
 */
export function computeUtility(offer, tags, hidden) {
  if (!offer || !offer.available) return 0;
  const t = tags || fallbackTagsForOffer(offer);
  const price = Number(offer.price_min) || 0;
  const cap = hidden.true_budget.max;
  const maxAllowed = hidden.flexible ? Math.round(cap * 1.25) : cap;
  if (price > maxAllowed) return 0;

  let u = 0;
  // Budget fit (0.24)
  if (price <= cap) {
    u += price >= hidden.true_budget.min * 0.7 ? 0.24 : 0.17;
  } else {
    // Stretch within +25%
    u += 0.14;
  }

  // Recipient fit (0.24)
  const r = hidden.recipient;
  const partnerSwap =
    (r === "wife" && t.recipients.includes("girlfriend")) ||
    (r === "girlfriend" && t.recipients.includes("wife")) ||
    (r === "husband" && t.recipients.includes("boyfriend")) ||
    (r === "boyfriend" && t.recipients.includes("husband"));
  if (t.recipients.includes(r)) u += 0.24;
  else if (partnerSwap) u += 0.17;
  else if (t.recipients.includes("couple") && (r === "wife" || r === "husband")) u += 0.18;
  else if (t.recipients.includes("friend")) u += 0.08;

  // Occasion fit (0.2)
  const occ = hidden.occasion;
  if (t.occasions.includes(occ)) u += 0.2;
  else if (t.occasions.includes("birthday") || t.occasions.includes("just_because")) u += 0.09;

  // Vibe fit (0.24)
  const vibeHits = (hidden.true_vibes || []).filter((v) => t.vibes.includes(v)).length;
  if (vibeHits > 0) u += Math.min(0.24, 0.18 + 0.06 * (vibeHits - 1));
  if ((hidden.dislike_vibes || []).some((v) => t.vibes.includes(v))) u -= 0.25;

  // Disliked kinds
  const kind = getOfferKind(offer);
  if ((hidden.dislike_kinds || []).some((k) => kind.includes(k) || offer.title.toLowerCase().includes(k))) {
    u -= 0.4;
  }

  // Personalization feasibility
  const needsPhoto = t.personalization === "photo" || t.personalization === "photo_text";
  if (hidden.has_photo === false && needsPhoto) u -= 0.45;
  else if (hidden.has_photo === true && needsPhoto) u += 0.06;

  // Deadline feasibility (pincode-based ETA when the store publishes delivery times)
  if (typeof hidden.deadline_days === "number") {
    const eta = productEtaDays(t, hidden.delivery || null);
    const best = eta.standard !== null || eta.express !== null ? Math.min(eta.standard ?? 99, eta.express ?? 99) : t.lead_days;
    if (best > hidden.deadline_days) u -= 0.35;
    else u += 0.04;
  }

  // Interest bonus
  if (hidden.interest) {
    const hay = `${offer.title} ${(offer.tags || []).join(" ")} ${t.gift_summary}`.toLowerCase();
    if (hay.includes(hidden.interest.toLowerCase())) u += 0.1;
  }

  return Math.max(0, Math.min(1, Number(u.toFixed(4))));
}

function makeBudgetBand(rng, profile, hard = false) {
  const sweetMin = Math.max(250, Math.round(profile.budget_sweet_spot.min / 100) * 100);
  const sweetMax = Math.max(sweetMin + 400, Math.round(profile.budget_sweet_spot.max / 100) * 100);
  if (hard) {
    const lowCap = Math.max(150, Math.min(350, Math.round(sweetMin * 0.45 / 50) * 50));
    return { min: 100, max: lowCap };
  }
  const anchors = [
    { min: Math.max(250, sweetMin - 200), max: Math.max(700, Math.round(sweetMin * 1.15 / 100) * 100) },
    { min: sweetMin, max: sweetMax },
    { min: Math.round((sweetMin + sweetMax) / 200) * 100, max: Math.round(sweetMax * 1.35 / 100) * 100 },
    { min: sweetMax, max: Math.round(sweetMax * 2.0 / 100) * 100 },
  ];
  return pick(anchors, rng);
}

/**
 * Sample a realistic hidden shopper brief whose catalog has >= 3 good matches (utility >= 0.7),
 * or ~5% hard briefs (impossible budget / tight constraint).
 */
export function sampleHiddenBrief(rng, storeMeta, offers, tagsById, profile, opts = {}) {
  const forceHard = Boolean(opts.forceHard);
  const forceDecisiveness = opts.decisiveness || null;

  const vibeCounts = {};
  for (const o of offers) {
    if (!o.available) continue;
    const t = tagsById[String(o.product_id)];
    if (!t) continue;
    for (const v of t.vibes) vibeCounts[v] = (vibeCounts[v] || 0) + 1;
  }
  const validVibes = Object.entries(vibeCounts).filter(([, c]) => c >= 8).map(([v]) => v);
  const vibePool = validVibes.length >= 3 ? validVibes : [...VIBES];

  const decPool = ["decisive", "normal", "normal", "explorer"];
  const kindList = ["mug", "keychain", "coaster"];
  const pinTable = opts.pincodeTable || null;
  const pinKeys = pinTable ? (sampleHiddenBrief._pinKeys ||= Object.keys(pinTable)) : null;

  for (let attempt = 0; attempt < 40; attempt++) {
    const hard = forceHard || (attempt === 0 && rng() < 0.05 && !opts.noHard);
    const recipient = pick(RECIPIENTS.slice(0, 13), rng);
    const occasion = pick(OCCASIONS.slice(0, 12), rng);
    const true_budget = makeBudgetBand(rng, profile, hard);
    const flexible = !hard && rng() < 0.35;
    const v1 = pick(vibePool, rng);
    const v2 = rng() < 0.45 ? pick(vibePool.filter((v) => v !== v1), rng) : null;
    const true_vibes = v2 ? [v1, v2] : [v1];
    const dislike_vibes = rng() < 0.35 ? [pick(VIBES.filter((v) => !true_vibes.includes(v)), rng)] : [];
    const dislike_kinds = rng() < 0.3 ? [pick(kindList, rng)] : [];
    const has_photo = rng() < 0.72;
    const deadline_days = pinTable ? (rng() < 0.45 ? pick([3, 4, 5, 7, 10], rng) : null) : rng() < 0.3 ? pick([4, 5, 7], rng) : null;
    const pincode = pinKeys && rng() < 0.75 ? pick(pinKeys, rng) : null;
    const delivery = pincode ? lookupPincode(pinTable, pincode) : null;
    const decisiveness = forceDecisiveness || pick(decPool, rng);

    const hidden = {
      recipient,
      occasion,
      true_budget,
      flexible,
      true_vibes,
      dislike_vibes,
      dislike_kinds,
      has_photo,
      deadline_days,
      pincode,
      delivery,
      decisiveness,
      hard,
      reveal_policy: {
        reveal_budget_at_intake: rng() < 0.8,
        reveal_vibe_at_intake: rng() < 0.22,
        reveal_timeline_at_intake: rng() < 0.55,
        ask_policy_prob: 0.08,
      },
      currency_symbol: storeMeta.currency_symbol,
    };

    if (hard) return hidden;
    // Check catalog feasibility (>= 3 in-stock products with utility >= 0.7)
    let good = 0;
    for (const o of offers) {
      if (!o.available) continue;
      if (computeUtility(o, tagsById[String(o.product_id)], hidden) >= 0.7) {
        good++;
        if (good >= 3) return hidden;
      }
    }
  }

  // Fallback safe brief guaranteed to exist
  const sigV = (profile.signature_vibes && profile.signature_vibes[0]) || "sentimental";
  return {
    recipient: "friend",
    occasion: "birthday",
    true_budget: { min: profile.budget_sweet_spot.min, max: Math.round(profile.budget_sweet_spot.max * 1.4) },
    flexible: true,
    true_vibes: [sigV],
    dislike_vibes: [],
    dislike_kinds: [],
    has_photo: true,
    deadline_days: null,
    pincode: null,
    delivery: null,
    decisiveness: forceDecisiveness || "normal",
    hard: false,
    reveal_policy: { reveal_budget_at_intake: true, reveal_vibe_at_intake: false, ask_policy_prob: 0.08 },
    currency_symbol: storeMeta.currency_symbol,
  };
}

/**
 * Create the opening intake ShopperEvent.
 * Mix: 60% structured fields, 30% fields + intake_text, 10% text-only (may omit fields -> intake stage).
 */
export function buildIntakeEvent(rng, hidden, utterances) {
  const roll = rng();
  const fields = {
    recipient: hidden.recipient,
    occasion: hidden.occasion,
    ...(hidden.reveal_policy.reveal_budget_at_intake
      ? { budget_min: hidden.true_budget.min, budget_max: hidden.true_budget.max, budget_flexible: hidden.flexible }
      : {}),
    ...(hidden.reveal_policy.reveal_vibe_at_intake ? { vibes_liked: [hidden.true_vibes[0]] } : {}),
    ...(hidden.reveal_policy.reveal_timeline_at_intake && hidden.deadline_days ? { deadline_days: hidden.deadline_days } : {}),
    ...(hidden.reveal_policy.reveal_timeline_at_intake && hidden.pincode ? { pincode: hidden.pincode } : {}),
  };

  if (roll < 0.6) {
    return { type: "intake", fields };
  }

  const intakeUtts = (utterances || []).filter((u) => u.type === "intake_text");
  if (roll < 0.9) {
    const text =
      intakeUtts.length > 0 && rng() < 0.6
        ? composeIntakeText(hidden, rng)
        : composeIntakeText(hidden, rng);
    return { type: "intake", fields, text };
  }

  // 10% text-only (sometimes omits occasion or recipient to trigger intake stage!)
  if (rng() < 0.5 && intakeUtts.length > 0) {
    const u = pick(intakeUtts, rng);
    return { type: "text", text: u.text };
  }
  const omitOcc = rng() < 0.6;
  const text = omitOcc
    ? `Need a gift for my ${hidden.recipient}${hidden.reveal_policy.reveal_budget_at_intake ? ` under ${hidden.currency_symbol}${hidden.true_budget.max}` : ""}`
    : `Looking for something for my ${hidden.recipient}'s ${hidden.occasion.replace(/_/g, " ")} around ${hidden.currency_symbol}${hidden.true_budget.max}`;
  return { type: "text", text };
}

function composeIntakeText(hidden, rng) {
  const bits = [];
  if (hidden.has_photo === false) bits.push("I don't have a photo handy");
  else if (hidden.has_photo === true && rng() < 0.5) bits.push("I have a nice photo ready");
  if (hidden.deadline_days) bits.push(`need it in ${hidden.deadline_days} days`);
  if (hidden.dislike_kinds?.length && rng() < 0.5) bits.push(`no ${hidden.dislike_kinds[0]}s`);
  if (hidden.flexible && rng() < 0.5) bits.push("budget is a bit flexible");
  if (bits.length === 0) bits.push(`something ${hidden.true_vibes[0].replace(/_/g, " ")} would be nice`);
  return bits.join(", ");
}

const VIBE_CHIP = {
  sentimental: "More personalized",
  romantic: "More romantic",
  fun: "More fun & playful",
  cute: "Cute vibe",
  elegant_decor: "Less cute, more classy",
  premium: "Premium & luxe",
  practical: "Something practical",
  spiritual: "Spiritual vibe",
};

/**
 * React to an agent's GiftTurn using the hidden brief.
 * Returns the next ShopperEvent, or null if the shopper accepts/abandons.
 */
export function reactToTurn(rng, turn, state, hidden, offersById, tagsById, utterances) {
  if (turn.stage === "intake") {
    return {
      type: "intake",
      fields: {
        recipient: hidden.recipient,
        occasion: hidden.occasion,
        budget_min: hidden.true_budget.min,
        budget_max: hidden.true_budget.max,
        budget_flexible: hidden.flexible,
      },
    };
  }

  if (turn.stage === "bundle") {
    if (state.round <= 4 && turn.bundle?.addons?.length && rng() < 0.1) {
      return { type: "accept", swap_addon_id: turn.bundle.addons[0].product_id, text: "Looks great, maybe swap the add-on?" };
    }
    return null; // Accepted -> session ends cleanly!
  }

  // After policy answer, return to gift picking
  if (turn.stage === "answer") {
    return {
      type: "chip",
      chip: "Back to gift picks",
      fields: { recipient: hidden.recipient, occasion: hidden.occasion },
    };
  }

  // Collect shown product ids from this turn
  const shownIds = [];
  if (turn.stage === "explore") {
    for (const l of turn.lanes || []) for (const id of l.product_ids || []) shownIds.push(String(id));
  } else if (turn.stage === "narrow") {
    for (const p of turn.picks || []) shownIds.push(String(p.product_id));
    if (turn.stretch_pick?.product_id) shownIds.push(String(turn.stretch_pick.product_id));
  }

  // Score shown products with hidden utility
  const scored = shownIds
    .map((id) => {
      const o = offersById.get(id);
      const t = tagsById[id];
      return { id, u: o ? computeUtility(o, t, hidden) : 0 };
    })
    .sort((a, b) => b.u - a.u);

  const best = scored[0] || { id: null, u: 0 };
  const threshold =
    hidden.decisiveness === "decisive"
      ? state.round >= 1
        ? 0.68
        : 0.99
      : hidden.decisiveness === "normal"
        ? state.round >= 2
          ? 0.72
          : 0.99
        : state.round >= 3
          ? 0.62
          : 0.99;

  // Choose!
  if (best.id && best.u >= threshold) {
    return { type: "choose", product_id: best.id };
  }
  // If round >= 3 and explorer/normal still hasn't picked, allow final pick if decent (>= 0.55)
  if (state.round >= 3 && best.id && best.u >= 0.55 && !hidden.hard) {
    return { type: "choose", product_id: best.id };
  }
  // Round 3 exhausted -> abandon
  if (state.round >= 3) {
    return null;
  }

  // 8% chance of asking a policy question mid-flow (max once per session)
  if (rng() < (hidden.reveal_policy?.ask_policy_prob ?? 0.08) && !state.history_summary.some((h) => h.includes("answer:"))) {
    const qs = (utterances || []).filter((u) => u.type === "question");
    const qText = qs.length > 0 ? pick(qs, rng).text : "How long does delivery usually take?";
    return { type: "question", text: qText };
  }

  // Otherwise react with likes/rejects + optional reveal chip or mid_text
  const liked = scored.filter((x) => x.u >= 0.58).slice(0, 2).map((x) => x.id);
  const rejected = scored.filter((x) => x.u < 0.35).slice(0, 2).map((x) => x.id);

  // Pick a vibe lane if in explore
  let lane_vibe = undefined;
  if (turn.stage === "explore" && (turn.lanes || []).length > 0) {
    const matchingLane = turn.lanes.find((l) => hidden.true_vibes.includes(l.vibe));
    if (matchingLane) lane_vibe = matchingLane.vibe;
  }

  // Reveal one unrevealed hidden attribute
  const b = state.brief;
  let chip = undefined;
  let text = undefined;
  if (!b.vibes_liked.some((v) => hidden.true_vibes.includes(v))) {
    const tv = hidden.true_vibes[0];
    chip = VIBE_CHIP[tv] || "More personalized";
    if (rng() < 0.4) {
      text = `Something ${tv.replace(/_/g, " ")} feels closer to their style`;
    }
  } else if (hidden.dislike_kinds.length > 0 && !b.kinds_avoided.includes(hidden.dislike_kinds[0])) {
    text = `No ${hidden.dislike_kinds[0]}s please, they already have plenty`;
  } else if (hidden.dislike_vibes.length > 0 && !b.vibes_avoided.includes(hidden.dislike_vibes[0])) {
    text = `Less ${hidden.dislike_vibes[0].replace(/_/g, " ")} please`;
  } else if (hidden.has_photo === false && b.has_photo !== false) {
    text = "Actually I don't have a photo handy right now";
  } else if (hidden.deadline_days && !b.deadline_days) {
    text = `Need it within ${hidden.deadline_days} days`;
  } else if (hidden.pincode && !b.pincode) {
    text = rng() < 0.5 ? `Delivering to ${hidden.pincode}` : `pin code is ${hidden.pincode}, will it reach in time?`;
  } else if (hidden.flexible && !b.budget_flexible && rng() < 0.5) {
    chip = "Stretch a bit";
  } else {
    const mids = (utterances || []).filter((u) => u.type === "mid_text");
    if (mids.length > 0 && rng() < 0.25) {
      // Only send utterance consistent with non-contradicting generic hints
      text = "Show me a few more options like the ones I liked";
    }
  }

  return { type: "react", liked, rejected, ...(lane_vibe ? { lane_vibe } : {}), ...(chip ? { chip } : {}), ...(text ? { text } : {}) };
}
