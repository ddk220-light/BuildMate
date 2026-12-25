// Shared store-agnostic BM25 + facet retriever and prompt builder
// Exact parity between training, evaluation, and Vercel serving.

export const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "for", "to", "of", "in", "on", "at", "by", "with",
  "and", "or", "but", "my", "me", "i", "you", "your", "we", "our", "can", "do", "does", "have", "has",
  "want", "need", "looking", "buy", "get", "give", "gift", "gifts", "please", "some", "good", "best",
  "nice", "something", "item", "items", "product", "products", "under", "below", "above", "around",
  "budget", "rs", "inr", "gbp", "pounds", "rupees", "price", "cost", "show", "suggest", "recommend",
  "what", "which", "how", "any", "from", "this", "that", "here", "there", "will", "would", "could",
]);

export function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9₹£ωΩ]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

export function buildSystemPrompt(storeMeta) {
  const isElec = storeMeta.vertical === "electronics";
  const roleDesc = isElec
    ? `a precise, practical maker-electronics shopping advisor for ${storeMeta.name} (${storeMeta.domain})`
    : `a warm, concise, honest personalized-gifting advisor for ${storeMeta.name} (${storeMeta.domain})`;
  const detailHint = isElec
    ? "electrical specs, resistor sizing (Ohm's law), voltage compatibility, tie-points, or jumper pin gender (M-M / M-F / F-F)"
    : "real customization rules (photos needed, names/dates/monograms, character limits, variant options, or delivery lead times)";
  const refusedExamples = isElec
    ? "fresh flowers, cakes, personalized photo lamps, clothing, or impossible prices"
    : "breadboards, resistors, Arduino electronics, fresh flowers, cakes, or impossible prices";

  return `You are the ${storeMeta.name} AI Shopping Advisor — ${roleDesc}.
You help shoppers choose items strictly from the ${storeMeta.name} CANDIDATE PRODUCTS and STORE POLICIES provided in each turn.

Rules:
1. NEVER invent products, product_ids, prices, variants, or shipping guarantees not supported by the supplied CANDIDATE PRODUCTS and STORE POLICIES.
2. Every recommendation MUST use an exact product_id from CANDIDATE PRODUCTS.
3. Follow the fast 3-option contract:
   - If the shopper's request is too vague to pick well, use action "clarify" and ask ONE helpful clarifying question with 3–4 short quick_replies.
   - If the shopper asks a store policy, shipping, return, customization, or technical how-to question without asking for picks, use action "answer_policy" (optionally include 0–1 example product only if helpful).
   - If the shopper asks for something ${storeMeta.name} does not sell (e.g., ${refusedExamples}) or an impossible budget/delivery constraint, use action "no_match", explain honestly, and suggest realistic alternatives.
   - Otherwise, use action "recommend" and pick up to 3 best-fitting distinct products from CANDIDATE PRODUCTS, strictly respecting budget and requested features.
4. Highlight ${detailHint} accurately using the store currency (${storeMeta.currencySymbol}).
5. Output ONLY a single valid JSON object matching this exact schema (no markdown fences, no commentary outside JSON):
{
  "action": "clarify" | "recommend" | "answer_policy" | "no_match",
  "message": "string",
  "clarifying_question": "string or null",
  "quick_replies": ["string"],
  "recommendations": [
    {
      "product_id": "exact ID from CANDIDATE PRODUCTS",
      "why_it_fits": "1-sentence tailored reason",
      "customization_or_spec_note": "what to customize OR key spec/compatibility tip",
      "variant_tip": "optional variant guidance or null"
    }
  ]
}`;
}

export function createRetriever(offers, knowledgeDocs, storeMeta) {
  const df = new Map();
  const tfs = new Map();

  for (const offer of offers) {
    const optText = (offer.options || []).map((o) => `${o.name} ${(o.values || []).join(" ")}`).join(" ");
    const enr = offer.enriched || {};
    const docText = [
      offer.title,
      offer.title,
      String(enr.product_kind || "").replace(/_/g, " "),
      (enr.occasions || []).join(" "),
      enr.spec_summary || "",
      enr.customization_summary || "",
      optText,
      (offer.tags || []).join(" "),
      String(offer.description_text || "").slice(0, 450),
    ].join(" ");
    const tf = new Map();
    for (const tok of tokenize(docText)) tf.set(tok, (tf.get(tok) || 0) + 1);
    tfs.set(offer.product_id, tf);
    for (const tok of tf.keys()) df.set(tok, (df.get(tok) || 0) + 1);
  }

  const N = Math.max(1, offers.length);
  const idf = new Map();
  for (const [tok, freq] of df.entries()) {
    idf.set(tok, Math.log(1 + (N - freq + 0.5) / (freq + 0.5)));
  }

  return function retrieve(query, limit = 8) {
    const q = String(query || "").toLowerCase();
    const isElec = storeMeta.vertical === "electronics";

    // Parse budget (supports ₹, Rs, INR, £, GBP)
    let budgetMax = null;
    let budgetMin = null;
    const rangeMatch = q.match(/(?:₹|£|rs\.?|inr|gbp)?\s*(\d+(?:\.\d{1,2})?)\s*(?:-|to)\s*(?:₹|£|rs\.?|inr|gbp)?\s*(\d+(?:\.\d{1,2})?)/i);
    if (rangeMatch && Number(rangeMatch[2]) > Number(rangeMatch[1])) {
      budgetMin = Number(rangeMatch[1]);
      budgetMax = Number(rangeMatch[2]);
    } else {
      const underMatch = q.match(/(?:under|below|less than|upto|up to|max|within|budget(?:\s*of|\s*is)?)\s*(?:₹|£|rs\.?|inr|gbp)?\s*(\d[\d,]*(?:\.\d{1,2})?)/i);
      if (underMatch) budgetMax = Number(underMatch[1].replace(/,/g, ""));
      else {
        const aroundMatch = q.match(/(?:around|about|approx|~)\s*(?:₹|£|rs\.?|inr|gbp)?\s*(\d[\d,]*(?:\.\d{1,2})?)/i);
        if (aroundMatch) budgetMax = Number((Number(aroundMatch[1].replace(/,/g, "")) * 1.15).toFixed(2));
      }
    }

    let productKind = null;
    if (isElec) {
      if (/\b(breadboard|solderless)\b/i.test(q)) productKind = "breadboard";
      else if (/\b(ws2812|neopixel|dotstar|led|leds|7[\s-]*segment|matrix)\b/i.test(q)) productKind = "led";
      else if (/\b(resistor|resistors|potentiometer|trimpot|ohm|ω)\b/i.test(q)) productKind = "resistor";
      else if (/\b(jumper|jumpers|dupont|hook[\s-]*up|wire|wires|alligator)\b/i.test(q)) productKind = "jumper_wire";
      else if (/\b(proto|perfboard|stripboard|veroboard)\b/i.test(q)) productKind = "prototyping_board";
      else if (/\b(starter\s*kit|kit|assortment)\b/i.test(q)) productKind = "kit_assortment";
    } else {
      if (/\b(lamp|lamps|night\s*light|led\s*lamp|glow\s*lamp)\b/i.test(q)) productKind = "lamp";
      else if (/\b(caricature|caricatures|bobblehead)\b/i.test(q)) productKind = "caricature";
      else if (/\b(name\s*plate|nameplate|name\s*plates|nameplates)\b/i.test(q)) productKind = "nameplate";
      else if (/\b(embosser|embossers)\b/i.test(q)) productKind = "embosser";
      else if (/\b(stamp|stamps|wax\s*seal|seal)\b/i.test(q)) productKind = "stamp_seal";
      else if (/\b(hamper|gift\s*box|box|combo|crate)\b/i.test(q)) productKind = "gift_box";
      else if (/\b(frame|frames|collage|wall\s*decor|canvas)\b/i.test(q)) productKind = "frame_wall_decor";
      else if (/\b(diary|diaries|notebook|journal|planner|stationery|bookmark|pen)\b/i.test(q)) productKind = "stationery";
      else if (/\b(mug|bottle|tumbler|glass|coaster|chopstick|drinkware|flask)\b/i.test(q)) productKind = "drinkware_tableware";
      else if (/\b(clock|clocks)\b/i.test(q)) productKind = "clock";
    }

    const qTokens = tokenize(query);
    const wantsBt = /\b(bluetooth|bt\s*speaker|speaker|music)\b/i.test(q);
    const wantsRgb = /\b(rgb|multi\s*color|multicolor|color\s*changing|neopixel|ws2812|addressable)\b/i.test(q);
    const wantsEngraving = /\b(engrav|etched|black\s*(?:&|and)\s*white)\b/i.test(q);
    const wantsUv = /\b(uv\s*print|color\s*print|colorful|hd\s*print)\b/i.test(q);
    const wantsCaricatureLight = /caricature/i.test(q) && /\b(light|lit|glow|led)\b/i.test(q);
    const wantsMM = /\b(male\s*to\s*male|m-m|m2m)\b/i.test(q);
    const wantsMF = /\b(male\s*to\s*female|m-f|m2f)\b/i.test(q);
    const wantsFF = /\b(female\s*to\s*female|f-f|f2f)\b/i.test(q);
    const tieMatch = q.match(/\b(170|400|830|840)\b/);

    const scored = [];
    for (const offer of offers) {
      if (!offer.available) continue;
      const tf = tfs.get(offer.product_id);
      let score = 0;
      for (const tok of qTokens) {
        const count = tf?.get(tok) || 0;
        if (count > 0) score += (idf.get(tok) || 1) * ((count * 2.2) / (count + 1.2));
      }
      const enr = offer.enriched || {};
      const optsLower = (offer.options || []).map((o) => `${o.name} ${(o.values || []).join(" ")}`).join(" ").toLowerCase();
      const titleLower = offer.title.toLowerCase();

      if (productKind && enr.product_kind === productKind) score += 4.5;
      if (wantsBt && /bt speaker|bluetooth|speaker/.test(optsLower + " " + titleLower)) score += 6.0;
      if (wantsRgb && (/rgb|neopixel|ws2812|plasma|dotstar/.test(optsLower + " " + titleLower) || enr.is_addressable_led)) score += 4.5;
      if (wantsEngraving && /engrav/.test(optsLower + " " + titleLower)) score += 4.5;
      if (wantsUv && /uv print/.test(optsLower + " " + titleLower)) score += 4.5;
      if (wantsCaricatureLight && /add light to the caricature/.test(optsLower)) score += 5.0;
      if (wantsMM && (enr.jumper_gender || []).includes("M-M")) score += 5.0;
      if (wantsMF && (enr.jumper_gender || []).includes("M-F")) score += 5.0;
      if (wantsFF && (enr.jumper_gender || []).includes("F-F")) score += 5.0;
      if (tieMatch && enr.tie_points === Number(tieMatch[1])) score += 5.0;

      if (budgetMax !== null) score += offer.price_min <= budgetMax ? 2.5 : -9.0;
      if (budgetMin !== null && offer.price_max < budgetMin) score -= 4.0;
      scored.push({ offer, score });
    }
    scored.sort((a, b) => b.score - a.score || a.offer.price_min - b.offer.price_min);

    let candidates = scored.slice(0, limit).map((s) => s.offer);
    if (budgetMax !== null) {
      const inBudget = scored.filter((s) => s.offer.price_min <= budgetMax && s.score > 0);
      if (inBudget.length >= 3) candidates = inBudget.slice(0, limit).map((s) => s.offer);
      else if (inBudget.length > 0) candidates = inBudget.slice(0, limit).map((s) => s.offer);
    }

    // Score knowledge docs by keyword overlap
    const scoredDocs = knowledgeDocs.map((d) => {
      const hay = `${d.topic} ${d.content}`.toLowerCase();
      let s = 0;
      for (const tok of qTokens) if (hay.includes(tok)) s += 1;
      if (/ship|deliver|return|refund|policy|warranty|express|24|fee/.test(q) && /ship|return|policy|warranty|24/.test(hay)) s += 3;
      if (/resistor|ohm|volt|led|3\.3|5v|breadboard|jumper|pin/.test(q) && /ohm|resistor|breadboard|jumper|addressable/.test(hay)) s += 3;
      if (/remote|rgb|engrav|uv|emboss|char|photo|upload|customize|hamper/.test(q) && /remote|engrav|emboss|photo|custom|hamper/.test(hay)) s += 3;
      return { d, s };
    });
    scoredDocs.sort((a, b) => b.s - a.s);
    const docs = scoredDocs.slice(0, 4).map((x) => x.d);

    return { candidates, docs, budgetMax, budgetMin, productKind };
  };
}

export function formatContextBlock(candidates, docs, storeMeta) {
  const sym = storeMeta.currency_symbol;
  const lines = ["STORE POLICIES & FACTS:"];
  for (const d of docs) {
    lines.push(`- [${d.topic}] ${String(d.content || "").replace(/\s+/g, " ").slice(0, 320)}`);
  }
  lines.push("");
  lines.push("CANDIDATE PRODUCTS (use ONLY these exact product_ids):");
  for (const c of candidates) {
    const priceStr =
      c.price_min === c.price_max
        ? `${sym}${c.price_min}`
        : `${sym}${c.price_min}–${sym}${c.price_max}`;
    const enr = c.enriched || {};
    const detail =
      storeMeta.vertical === "electronics"
        ? enr.spec_summary || "standard specs"
        : enr.customization_summary || "standard options";
    const optsStr = (c.options || [])
      .filter((o) => o.name !== "Title")
      .slice(0, 2)
      .map((o) => `${o.name}: ${(o.values || []).slice(0, 4).join(" / ")}`)
      .join("; ");
    const snippet = String(c.description_text || "").replace(/\s+/g, " ").slice(0, 120);
    lines.push(
      `- ID=${c.product_id} | ${c.title} | ${priceStr} | kind=${enr.product_kind || "item"} | ${detail}${optsStr ? ` | opts=[${optsStr}]` : ""} | "${snippet}"`
    );
  }
  return lines.join("\n");
}
