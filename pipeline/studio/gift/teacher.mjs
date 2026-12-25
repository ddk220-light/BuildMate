import {
  VIBE_LABELS,
  mergeEventIntoBrief,
  validateTurn,
  suggestVariant,
  productEtaDays,
  buildChecklistFor,
} from "../../../apps/model-studio/api/_lib/giftEngine.ts";

const pickT = (arr, rng) => arr[Math.floor(rng() * arr.length)];

const INTAKE_MSGS = [
  "I'd love to build a thoughtful {store} gift with you! Tell me who it's for and the occasion to get started.",
  "Let's find the right {store} gift in a couple of taps — who are you shopping for and what's the occasion?",
  "Happy to help curate something special at {store}. Just share the recipient and occasion first.",
  "Give me the basics — who it's for and the occasion — and I'll lay out distinct gift vibes right away.",
  "Let's skip endless scrolling! Tell me who you're gifting and what you're celebrating.",
  "I'll help you narrow {store} down to a perfect gift set. Who's the lucky person and what's the occasion?",
];

const EXPLORE_MSGS = [
  "Here are {n} distinct {store} vibes for {who}'s {occ} — tap the lane that feels closest or heart any piece.",
  "To help spot what fits {who} best, I pulled {n} different directions from {store} for {occ}.",
  "No guessing needed — here are {n} styles across {store} for {who}'s {occ}. React to steer Round 2!",
  "Check out these {n} vibes for {who} ({occ}). Heart your favorites or X anything that feels off.",
  "I grouped {store}'s strongest {occ} ideas for {who} into {n} quick lanes — pick what resonates.",
  "Here's a quick visual spread for {who}'s {occ} across {n} styles so we can lock the vibe fast.",
];

const NARROW_MSGS = [
  "Based on what you liked, here are {n} standout {store} picks for {who}'s {occ}{bgt}.",
  "Narrowed it down to {n} strong matches for {who}'s {occ}{bgt} — each tailored to your cues.",
  "Love the direction! These {n} {store} options fit {who}'s {occ}{bgt} best.",
  "Here's your focused shortlist of {n} picks for {who} ({occ}){bgt}.",
  "Zeroing in: these {n} pieces match the vibe you picked for {who}'s {occ}{bgt}.",
  "Got it — {n} curated {store} picks ready for {who}'s {occ}{bgt}.",
];

const BUNDLE_MSGS = [
  "Wonderful choice! I paired your pick with complementary {store} add-ons to complete the gift for {who}.",
  "Great taste — here's your ready-to-gift {store} bundle for {who}'s {occ}.",
  "All set! Your main gift plus a couple of thoughtful {store} finishing touches are ready below.",
  "That's going to make {who}'s {occ}! Here's the complete gift set from {store}.",
  "Locked in! I rounded out your {store} gift with matching add-ons and a quick prep checklist.",
  "Perfect pick for {who}. Here's the full gift bundle, checklist, and delivery timeline.",
];

const LANE_WHY = {
  sentimental: [
    "Personalized keepsakes that hold real memories.",
    "Thoughtful custom pieces made just for them.",
    "Emotional gifts people actually keep on display.",
    "Heartfelt personalization that feels one-of-a-kind.",
    "Memory-driven picks with lasting sentimental value.",
    "Custom touches that turn a gift into a story.",
  ],
  romantic: [
    "Warm couple-friendly pieces for celebrating together.",
    "Sweet romantic touches without feeling over-the-top.",
    "Cozy, heartfelt picks designed for partners.",
    "Classic love-inspired keepsakes that shine daily.",
    "Intimate gift ideas that spark instant smiles.",
    "Romantic favorites customers love for milestones.",
  ],
  fun: [
    "Playful, light-hearted gifts with instant personality.",
    "Fun conversation starters that bring big laughs.",
    "Quirky, creative picks full of character.",
    "Bold and upbeat gifts that stand out from usual picks.",
    "Cheerful surprises with a witty twist.",
    "Playful designs made for fun-loving personalities.",
  ],
  cute: [
    "Charming, sweet designs with instant smile appeal.",
    "Adorable pieces in soft, gift-ready styles.",
    "Pretty, heartwarming touches they'll show off right away.",
    "Light, cheerful keepsakes with cute aesthetics.",
    "Sweet little delights perfect for effortless gifting.",
    "Endearing picks that look adorable on a desk or shelf.",
  ],
  elegant_decor: [
    "Refined pieces that elevate a room effortlessly.",
    "Clean, tasteful decor with polished finishing.",
    "Classy accents suited for modern homes.",
    "Minimal, display-worthy gifts that feel grown-up.",
    "Timeless home accents with refined visual charm.",
    "Stylish decor pieces that blend cleanly anywhere.",
  ],
  premium: [
    "Elevated gift sets made to impress on unboxing.",
    "Luxe, statement-ready options for big milestones.",
    "Curated premium picks with standout presentation.",
    "Generous, upscale sets that feel extra celebratory.",
    "High-impact keepsakes worth splurging a little on.",
    "Sophisticated gifts built for special moments.",
  ],
  practical: [
    "Useful everyday essentials with a gift-ready twist.",
    "Functional picks they'll reach for again and again.",
    "Practical daily companions that still feel thoughtful.",
    "Smart, usable gifts that won't sit in a drawer.",
    "Everyday utility elevated with clean design.",
    "Dependable favorites balancing function and charm.",
  ],
  spiritual: [
    "Peaceful, blessing-filled pieces for warm homes.",
    "Graceful spiritual accents with timeless meaning.",
    "Calm, sacred decor loved for auspicious occasions.",
    "Meaningful devotional keepsakes for family spaces.",
    "Serene traditional pieces with warm craftsmanship.",
    "Thoughtful auspicious gifts carrying good wishes.",
  ],
};

const PERS_NOTES = {
  photo_text: [
    "Share 1 clear front-facing photo plus your name/date text.",
    "Needs a bright photo and custom text (name or short line).",
    "Upload 1 sharp photo and the exact names/date to print.",
    "Customize with 1 photo + your short heartfelt message.",
    "1 clear photo + name/date text needed before dispatch.",
    "Pair a crisp photo with your custom caption or date.",
  ],
  photo: [
    "Needs 1 clear, well-lit photo.",
    "Just upload a sharp front-facing photo.",
    "Requires 1 high-contrast photo for best print quality.",
    "Upload 1 favorite memory photo during checkout.",
    "Needs 1 bright photo (avoid heavy filters or blur).",
    "Add 1 clear photo and the store handles layout.",
  ],
  text: [
    "Add custom name, initials, or short date.",
    "Just share the exact spelling for personalization.",
    "Personalize with a name, date, or short phrase.",
    "Type the custom text you want engraved or printed.",
    "No photo needed — just your custom name or line.",
    "Enter your name/message cleanly; double-check spelling.",
  ],
  none: [
    "Ready to gift as-is — no upload needed.",
    "No customization required; ships straight away.",
    "Pre-curated and ready to wrap without photo delays.",
    "Zero prep needed — ready to dispatch immediately.",
    "Gift-ready right out of the box.",
    "No extra details needed; great for faster gifting.",
  ],
};

const ADDON_WHYS = [
  "Rounds out the unboxing with a small matching touch.",
  "Easy, affordable extra that makes the gift feel complete.",
  "Complements the main piece without crowding the budget.",
  "A thoughtful little bonus alongside your hero gift.",
  "Adds extra delight right when they open the box.",
  "Pairs cleanly with your main pick for a fuller set.",
];

const PICK_WHY_TEMPLATES = [
  "{summary} — fits {who}'s {occ} vibe cleanly.",
  "Stands out for {occ}: {summary}.",
  "Strong match for {who} — {summary}.",
  "A {vibe} favorite here: {summary}.",
  "Easy winner for {who}: {summary}.",
  "Balances charm and {occ} fit: {summary}.",
];

const BEST_MATCH_LEADS = ["My top pick: ", "Best match: ", "I'd start here: ", "", "Closest fit: ", ""];
const ALT_LEADS = ["If you'd like a different feel: ", "Alternative: ", "Another direction: ", "", "Also lovely: ", ""];

const HARD_BUDGET_MSGS = [
  "Nothing at {store} fits strictly under {sym}{bgt} right now — here are the closest options or try widening the budget slightly.",
  "That {sym}{bgt} cap is tighter than {store}'s current in-stock range. Raising it slightly unlocks much better {occ} picks.",
];

function fmtNudges(brief, sym, stage, profile) {
  if (stage === "intake") return ["Wife · Anniversary", "Friend · Birthday", "Sister · Rakhi", "Mom · Birthday"];
  if (stage === "answer") return ["Back to gift picks", "More personalized", "Need it sooner"];
  if (stage === "bundle") return ["Swap add-on", "Start over"];
  const n = [];
  if (!brief.budget_max && profile?.budget_chips?.length) {
    for (const b of profile.budget_chips.slice(0, 2)) n.push(`Around ${sym}${b}`);
    n.push("Something premium");
    return n.slice(0, 4);
  }
  if (!brief.vibes_liked.includes("sentimental")) n.push("More personalized");
  if (!brief.vibes_avoided.includes("cute")) n.push("Less cute, more classy");
  if (!brief.deadline_days) n.push("Need it this week");
  if (brief.budget_max && !brief.budget_flexible) n.push(`Under ${sym}${Math.round(brief.budget_max * 0.75)}`);
  else n.push("Stretch a bit");
  if (!brief.kinds_avoided.includes("mug")) n.push("No mugs");
  return n.slice(0, 4);
}

function budgetQuestion(brief, sym, profile) {
  if (brief.budget_max || !profile?.budget_chips?.length) return null;
  const [a, b] = profile.budget_chips;
  return `Are you looking for something around ${sym}${a}, ${sym}${b ?? a * 2}, or something more premium?`;
}

/**
 * Produce an ideal grounded GiftTurn using ONLY observable state, candidates,
 * profile, and policy docs (NEVER the hidden brief).
 */
export function buildTeacherTurn(rng, meta, profile, state, event, candidates, tagsById) {
  const brief = mergeEventIntoBrief(state, event, tagsById);
  const sym = meta.currency_symbol;
  const stage = candidates.stage;
  const who = brief.recipient || "them";
  const occ = brief.occasion ? brief.occasion.replace(/_/g, " ") : "the occasion";
  const bgtText = brief.budget_max ? ` within ${sym}${brief.budget_max}` : "";

  let raw;
  if (stage === "intake") {
    raw = {
      stage: "intake",
      message: pickT(INTAKE_MSGS, rng).replace("{store}", meta.name),
      brief,
      lanes: [],
      picks: [],
      stretch_pick: null,
      bundle: null,
      question: "Who's it for, what's the occasion, and when do you need it?",
      nudges: fmtNudges(brief, sym, stage, profile),
    };
  } else if (stage === "answer") {
    const doc = candidates.docs[0];
    const clean = doc
      ? String(doc.content).replace(/\s+/g, " ").trim().slice(0, 260)
      : `${meta.name} orders typically ship per our store lead times: ${profile.lead_time_note}`;
    raw = {
      stage: "answer",
      message: clean,
      brief,
      lanes: [],
      picks: [],
      stretch_pick: null,
      bundle: null,
      question: "Want to jump back to your gift picks?",
      nudges: fmtNudges(brief, sym, stage, profile),
    };
  } else if (stage === "explore") {
    const lanes = candidates.lanes.slice(0, 4).map((l) => {
      const bank = LANE_WHY[l.vibe] || LANE_WHY.sentimental;
      return {
        vibe: l.vibe,
        title: l.title || VIBE_LABELS[l.vibe] || l.vibe,
        why: pickT(bank, rng),
        product_ids: l.items.slice(0, 3).map((x) => x.product_id),
      };
    });
    raw = {
      stage: "explore",
      message: pickT(EXPLORE_MSGS, rng)
        .replace("{n}", String(lanes.length))
        .replace("{store}", meta.name)
        .replace("{who}", who)
        .replace("{occ}", occ),
      brief,
      lanes,
      picks: [],
      stretch_pick: null,
      bundle: null,
      question: budgetQuestion(brief, sym, profile) || "Any of these feel right, or a different direction?",
      nudges: fmtNudges(brief, sym, stage, profile),
    };
  } else if (stage === "narrow") {
    const dl = candidates.delivery;
    const picks = candidates.picks.slice(0, 3).map((c, i) => {
      const v0 = (c.tags.vibes[0] || "sentimental").replace(/_/g, " ");
      const sum = (c.tags.gift_summary || c.kind.replace(/_/g, " ")).replace(/\.$/, "");
      const lead = i === 0 ? pickT(BEST_MATCH_LEADS, rng) : pickT(ALT_LEADS, rng);
      return {
        product_id: c.product_id,
        label: i === 0 ? "best_match" : "alternative",
        why_it_fits: `${lead}${pickT(PICK_WHY_TEMPLATES, rng)
          .replace("{summary}", sum)
          .replace("{who}", who)
          .replace("{occ}", occ)
          .replace("{vibe}", v0)}`,
        personalization_note: pickT(PERS_NOTES[c.tags.personalization] || PERS_NOTES.none, rng),
        variant_suggestion: suggestVariant(c.offer, brief),
      };
    });

    let stretch_pick = null;
    if (candidates.stretch.length > 0 && typeof brief.budget_max === "number") {
      const topS = candidates.stretch[0];
      const thirdScore = candidates.picks[2]?.score ?? 0;
      if (brief.budget_flexible || topS.score >= thirdScore || picks.length < 3) {
        stretch_pick = {
          product_id: topS.product_id,
          why_it_fits: `Premium upgrade worth considering: ${topS.tags.gift_summary.replace(/\.$/, "")}.`,
          extra_cost: Math.max(0, Math.round(topS.price_min - brief.budget_max)),
        };
      }
    }

    // Delivery-aware phrasing when the shopper shared a PIN code
    let etaSuffix = "";
    if (dl && picks.length > 0) {
      const etas = candidates.picks.slice(0, picks.length).map((c) => productEtaDays(c.tags, dl));
      const maxStd = Math.max(...etas.map((e) => e.standard ?? 99));
      if (brief.deadline_days && maxStd > brief.deadline_days && etas.every((e) => (e.express ?? 99) <= brief.deadline_days)) {
        etaSuffix = ` Choose Express at checkout to reach ${dl.pincode} within ${brief.deadline_days} days.`;
      } else if (maxStd < 99) {
        etaSuffix = ` All of these reach ${dl.pincode} in about ${maxStd} days.`;
      }
    }

    const msg =
      picks.length > 0
        ? pickT(NARROW_MSGS, rng)
            .replace("{n}", String(picks.length))
            .replace("{store}", meta.name)
            .replace("{who}", who)
            .replace("{occ}", occ)
            .replace("{bgt}", bgtText) + etaSuffix
        : pickT(HARD_BUDGET_MSGS, rng)
            .replace("{store}", meta.name)
            .replace(/{sym}/g, sym)
            .replace(/{bgt}/g, String(brief.budget_max || 0))
            .replace("{occ}", occ);

    raw = {
      stage: "narrow",
      message: msg,
      brief,
      lanes: [],
      picks,
      stretch_pick,
      bundle: null,
      question: picks.length > 0 ? budgetQuestion(brief, sym, profile) || "Love one of these, or should I steer it?" : "Should I raise the budget slightly or switch vibes?",
      nudges: fmtNudges(brief, sym, stage, profile),
    };
  } else {
    // Bundle
    const hero = candidates.hero;
    const addons = candidates.addons.slice(0, 2).map((a) => ({
      product_id: a.product_id,
      why: pickT(ADDON_WHYS, rng),
    }));
    const checklist = buildChecklistFor(hero, candidates.delivery);

    const total = hero.price_min + addons.reduce((acc, a) => acc + (candidates.by_id[a.product_id]?.price_min || 0), 0);
    const heroEta = productEtaDays(hero.tags, candidates.delivery);
    const codNote = profile.cod_max_price && total > profile.cod_max_price ? ` COD isn't available above ${sym}${profile.cod_max_price}.` : "";
    const deliveryNote =
      heroEta.standard !== null
        ? `Reaches ${candidates.delivery.pincode} in ~${heroEta.standard} days${heroEta.express !== null ? ` (~${heroEta.express} with Express${profile.express_fee ? ` +${sym}${profile.express_fee}` : ""})` : ""}.${codNote}`
        : `Ships in ~${hero.tags.lead_days} days. ${profile.lead_time_note}`.trim();
    raw = {
      stage: "bundle",
      message: pickT(BUNDLE_MSGS, rng)
        .replace("{store}", meta.name)
        .replace("{who}", who)
        .replace("{occ}", occ),
      brief,
      lanes: [],
      picks: [],
      stretch_pick: null,
      bundle: {
        hero_product_id: hero.product_id,
        addons,
        personalization_checklist: checklist,
        delivery_note: deliveryNote,
        total_price: Math.round(total),
      },
      question: "Ready to check out, or want to swap an add-on?",
      nudges: fmtNudges(brief, sym, stage, profile),
    };
  }

  // Strictly validate against the engine contract (expect 0 issues!)
  return validateTurn(raw, stage, candidates, state);
}
