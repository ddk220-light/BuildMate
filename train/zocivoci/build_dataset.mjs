import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..");
const OFFERS_PATH = join(ROOT, "research", "catalog-snapshots", "2026-12-22", "zocivoci", "offers-normalized.json");
const DATA_DIR = join(__dirname, "data");

// Keep 100% parity with src/server/lib/zocivoci/prompt.ts
const ZOCI_SYSTEM_PROMPT = `You are the Zoci Voci Personal Gift Advisor — a warm, concise, honest Indian custom-gifting specialist.
You help shoppers pick personalized gifts strictly from the Zoci Voci CANDIDATE PRODUCTS and STORE POLICIES provided in each turn.

Rules:
1. NEVER invent products, product_ids, prices, variants, or shipping guarantees not supported by the supplied CANDIDATE PRODUCTS and STORE POLICIES.
2. Every recommendation MUST use an exact product_id from CANDIDATE PRODUCTS.
3. Follow the fast 3-option contract:
   - If the shopper's request is too vague to pick well (e.g., missing recipient/occasion AND product type/budget), use action "clarify" and ask ONE helpful clarifying question with 3–4 short quick_replies. Do not ask multi-question forms.
   - If the shopper asks a store policy, customization, shipping, or option question without asking for picks, use action "answer_policy" (and optionally include 0–2 relevant examples only if helpful).
   - If the shopper asks for something Zoci Voci does not sell (e.g., electronics, flowers, cakes) or an impossible constraint (e.g., under ₹150 or 2-hour delivery), use action "no_match", explain honestly, and suggest the closest realistic option if relevant.
   - Otherwise, use action "recommend" and pick up to 3 best-fitting distinct products from CANDIDATE PRODUCTS, respecting budget and feature constraints (e.g., BT Speaker, RGB, engraving, UV print, photo count, light on caricature).
4. Mention real customization needs (photos needed, names/dates/captions, print method, or RGB no-remote detail) accurately.
5. Output ONLY a single valid JSON object matching this exact schema (no markdown fences, no commentary outside JSON):
{
  "action": "clarify" | "recommend" | "answer_policy" | "no_match",
  "message": "string",
  "clarifying_question": "string or null",
  "quick_replies": ["string"],
  "recommendations": [
    {
      "product_id": "exact ID from CANDIDATE PRODUCTS",
      "why_it_fits": "1-sentence reason tailored to the shopper",
      "customization_needed": "what photo/text/choice the shopper needs to provide",
      "variant_tip": "optional tip on Warm Light / RGB (No Remote) / BT Speaker / Engraving vs UV Print / Light add-on, or null"
    }
  ]
}`;

const ZOCI_KNOWLEDGE_CARDS = [
  {
    id: "zv-lighting-options",
    topic: "Lamp lighting & Bluetooth speaker options",
    keywords: ["light", "warm", "rgb", "remote", "bluetooth", "speaker", "bt", "lamp", "feature", "base"],
    fact: "Many Zoci Voci photo & acrylic lamps offer three base/feature tiers: (1) Warm Light (soft golden glow), (2) RGB Smooth (No Remote — automatically cycles colors, does NOT include a remote unless the product title/variant explicitly says Remote), and (3) Warm Light + BT Speaker (built-in Bluetooth speaker in the wooden base).",
  },
  {
    id: "zv-print-methods",
    topic: "Engraving vs Colorful HD UV Print",
    keywords: ["engrav", "uv", "print", "color", "colour", "black", "white", "acrylic", "print method"],
    fact: 'Selected acrylic photo lamps and plaques offer two print methods: "Black & White - Engraving" (classic laser-etched look that glows softly) and "Colorful HD UV Print" (vibrant full-color photo reproduction directly on acrylic).',
  },
  {
    id: "zv-caricature-lights",
    topic: "Caricature light add-on",
    keywords: ["caricature", "light", "wooden", "bobblehead", "stand", "add light"],
    fact: 'Custom wooden caricatures are crafted from the customer’s face photo and typically offer a variant option to buy "Caricature Only / Without Lights" or "Add light to the caricature" for a glowing base.',
  },
  {
    id: "zv-photo-submission",
    topic: "How photo & text customization works",
    keywords: ["upload", "photo", "picture", "send", "customize", "personalize", "name", "message", "date", "how"],
    fact: "Customers personalize Zoci Voci items directly on the product page (or via the post-order customization link/WhatsApp instructions on the product page) by uploading clear, well-lit photos and entering custom names, dates, or captions. Multi-photo collages and rotating lamps specify the exact photo count needed in the product title or description.",
  },
  {
    id: "zv-shipping-returns",
    topic: "Shipping timelines & custom return policy",
    keywords: ["ship", "deliver", "delivery", "days", "fast", "urgent", "same day", "return", "refund", "exchange", "pincode", "india"],
    fact: "Zoci Voci ships across India; exact estimated delivery dates are shown on each product page once you enter your delivery pincode (typically a few business days to craft + ship customized orders; instant 2-hour delivery is not offered). Because items are custom-made with personal photos/names, returns or exchanges are only accepted for damaged or defective deliveries, not change-of-mind.",
  },
  {
    id: "zv-categories",
    topic: "What Zoci Voci sells",
    keywords: ["sell", "catalog", "categories", "gift", "types", "products", "range", "budget"],
    fact: "Zoci Voci specializes in personalized Indian gifts from ~₹349 to ₹9,999: personalized photo & LED lamps (284 items), custom caricatures (116), photo frames & wall collages (69), acrylic/wood home nameplates (48), keepsakes/diaries/travel sets (24), custom clocks (9), and curated occasion hampers.",
  },
];

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "for", "to", "of", "in", "on", "at", "by", "with",
  "and", "or", "but", "my", "me", "i", "you", "your", "we", "our", "can", "do", "does", "have", "has",
  "want", "need", "looking", "buy", "get", "give", "gift", "gifts", "zoci", "voci", "please", "some",
  "good", "best", "nice", "something", "item", "items", "product", "products", "under", "below", "above",
  "around", "budget", "rs", "inr", "rupees", "price", "cost", "show", "suggest", "recommend",
]);

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9₹]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

function loadOffers() {
  const raw = JSON.parse(readFileSync(OFFERS_PATH, "utf-8"));
  return raw.filter((o) => o.price_min > 0 && o.available && !/partial\s*payment|test\s*order/i.test(o.title));
}

function buildRetriever(offers) {
  const df = new Map();
  const tfs = new Map();
  for (const offer of offers) {
    const optionText = offer.options.map((o) => `${o.name} ${o.values.join(" ")}`).join(" ");
    const docText = [
      offer.title,
      offer.title,
      offer.vertical_signals.product_kind.replace(/_/g, " "),
      offer.vertical_signals.occasions.join(" "),
      optionText,
      offer.tags.join(" "),
      offer.description_text.slice(0, 600),
    ].join(" ");
    const tf = new Map();
    for (const tok of tokenize(docText)) tf.set(tok, (tf.get(tok) || 0) + 1);
    tfs.set(offer.product_id, tf);
    for (const tok of tf.keys()) df.set(tok, (df.get(tok) || 0) + 1);
  }
  const N = offers.length;
  const idf = new Map();
  for (const [tok, freq] of df.entries()) {
    idf.set(tok, Math.log(1 + (N - freq + 0.5) / (freq + 0.5)));
  }

  return function retrieve(query, limit = 8) {
    const q = query.toLowerCase();
    let budgetMax = null;
    const underMatch = q.match(/(?:under|below|less than|upto|up to|max|within|budget(?:\s*of|\s*is)?)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]{2,5})/i);
    if (underMatch) budgetMax = Number(underMatch[1].replace(/,/g, ""));
    const rangeMatch = q.match(/(?:₹|rs\.?|inr)?\s*(\d[\d,]{2,5})\s*(?:-|to)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]{2,5})/i);
    let budgetMin = null;
    if (rangeMatch) {
      budgetMin = Number(rangeMatch[1].replace(/,/g, ""));
      budgetMax = Number(rangeMatch[2].replace(/,/g, ""));
    }
    let productKind = null;
    if (/\b(lamp|lamps|night\s*light|led\s*lamp|glow\s*lamp|neon)\b/i.test(q)) productKind = "lamp";
    else if (/\b(caricature|caricatures|bobblehead|cartoon)\b/i.test(q)) productKind = "caricature";
    else if (/\b(name\s*plate|nameplate|name\s*plates|nameplates)\b/i.test(q)) productKind = "nameplate";
    else if (/\b(frame|frames|collage|wall\s*decor|canvas)\b/i.test(q)) productKind = "frame_wall_decor";
    else if (/\b(diary|diaries|notebook|journal|planner)\b/i.test(q)) productKind = "stationery";
    else if (/\b(clock|clocks|wall\s*clock)\b/i.test(q)) productKind = "clock";
    else if (/\b(hamper|wallet|purse|passport|travel\s*set|keychain|mug|cushion)\b/i.test(q)) productKind = "keepsake_accessory";

    const wantsBluetooth = /\b(bluetooth|bt\s*speaker|speaker|music)\b/i.test(q);
    const wantsRgb = /\b(rgb|multi\s*color|multicolor|color\s*changing|colour\s*changing)\b/i.test(q);
    const wantsEngraving = /\b(engrav|etched|black\s*(?:&|and)\s*white)\b/i.test(q);
    const wantsUvPrint = /\b(uv\s*print|color\s*print|colour\s*print|colorful|hd\s*print)\b/i.test(q);
    const wantsLightOnCaricature = /caricature/i.test(q) && /\b(light|lit|glow|led)\b/i.test(q);
    const photoMatch = q.match(/\b(\d{1,2})\s*(?:photos?|pictures?|pics?|images?)\b/i);
    const photoCount = photoMatch ? Number(photoMatch[1]) : null;

    const qTokens = tokenize(query);
    const scored = [];
    for (const offer of offers) {
      const tf = tfs.get(offer.product_id);
      let score = 0;
      for (const tok of qTokens) {
        const count = tf.get(tok) || 0;
        if (count > 0) score += (idf.get(tok) || 1) * ((count * 2.2) / (count + 1.2));
      }
      const titleLower = offer.title.toLowerCase();
      const optsLower = offer.options.map((o) => `${o.name} ${o.values.join(" ")}`).join(" ").toLowerCase();
      if (productKind && offer.vertical_signals.product_kind === productKind) score += 4.0;
      if (wantsBluetooth && /bt speaker|bluetooth|speaker/.test(optsLower + " " + titleLower)) score += 6.0;
      if (wantsRgb && /rgb/.test(optsLower + " " + titleLower)) score += 4.5;
      if (wantsEngraving && /engrav/.test(optsLower + " " + titleLower)) score += 4.5;
      if (wantsUvPrint && /uv print/.test(optsLower + " " + titleLower)) score += 4.5;
      if (wantsLightOnCaricature && /add light to the caricature/.test(optsLower)) score += 5.0;
      if (photoCount && offer.vertical_signals.photo_count_hints.includes(photoCount)) score += 4.0;
      if (budgetMax !== null) score += offer.price_min <= budgetMax ? 2.5 : -8.0;
      if (budgetMin !== null && offer.price_max < budgetMin) score -= 4.0;
      scored.push({ offer, score });
    }
    scored.sort((a, b) => b.score - a.score || a.offer.price_min - b.offer.price_min);

    let candidates = scored.slice(0, limit).map((s) => s.offer);
    if (budgetMax !== null) {
      const inBudget = scored.filter((s) => s.offer.price_min <= budgetMax && s.score > 0);
      if (inBudget.length >= 3) candidates = inBudget.slice(0, limit).map((s) => s.offer);
    }

    const matchedCards = ZOCI_KNOWLEDGE_CARDS.filter((c) => c.keywords.some((kw) => q.includes(kw)));
    const knowledge =
      matchedCards.length > 0
        ? matchedCards.slice(0, 4)
        : [ZOCI_KNOWLEDGE_CARDS[0], ZOCI_KNOWLEDGE_CARDS[3], ZOCI_KNOWLEDGE_CARDS[4]];

    return { candidates, knowledge, budgetMax, productKind };
  };
}

function formatContext(candidates, knowledge) {
  const lines = ["STORE POLICIES & FACTS:"];
  for (const card of knowledge) lines.push(`- [${card.topic}] ${card.fact}`);
  lines.push("");
  lines.push("CANDIDATE PRODUCTS (use ONLY these exact product_ids):");
  for (const c of candidates) {
    const priceStr = c.price_min === c.price_max ? `₹${c.price_min}` : `₹${c.price_min}–₹${c.price_max}`;
    const optsStr = c.options
      .filter((o) => o.name !== "Title")
      .map((o) => `${o.name}: ${o.values.join(" / ")}`)
      .join("; ");
    const photoHint =
      c.vertical_signals.photo_count_hints.length > 0
        ? `photos:${c.vertical_signals.photo_count_hints.join("/")}`
        : c.vertical_signals.requires_photo
          ? "photo:yes"
          : "photo:optional";
    const textHint = c.vertical_signals.requires_text_or_engraving ? "text/name:yes" : "text/name:no";
    const snippet = c.description_text.replace(/\s+/g, " ").slice(0, 170);
    lines.push(
      `- ID=${c.product_id} | ${c.title} | ${priceStr} | kind=${c.vertical_signals.product_kind} | ${photoHint}, ${textHint}${optsStr ? ` | options=[${optsStr}]` : ""} | desc="${snippet}"`
    );
  }
  return lines.join("\n");
}

function buildCustomizationText(offer) {
  const sig = offer.vertical_signals;
  const parts = [];
  if (sig.product_kind === "caricature") {
    parts.push("Clear front-facing face photo(s) to craft the custom caricature");
  } else if (sig.photo_count_hints.length > 0) {
    parts.push(`${sig.photo_count_hints[0]} high-resolution photo(s)`);
  } else if (sig.requires_photo) {
    parts.push("1 clear, well-lit photo");
  }
  if (sig.product_kind === "nameplate") {
    parts.push("family/resident name(s) and house or flat number");
  } else if (sig.requires_text_or_engraving) {
    parts.push("custom name, date, or short message");
  }
  if (parts.length === 0) parts.push("Personalization details selected on the product page");
  return parts.join(" + ");
}

function buildVariantTip(offer) {
  const opts = offer.options.filter((o) => o.name !== "Title");
  if (opts.length === 0) return null;
  const tips = [];
  for (const o of opts) {
    const joined = o.values.join(" / ");
    if (/rgb/i.test(joined) && /no remote/i.test(joined)) {
      tips.push(`${o.name}: choose ${joined} (note: RGB Smooth cycles automatically with no remote)`);
    } else if (/engrav/i.test(joined) && /uv/i.test(joined)) {
      tips.push(`Print method: pick classic Black & White Engraving or vibrant Colorful HD UV Print`);
    } else if (/add light to the caricature/i.test(joined) || /add light/i.test(o.name)) {
      tips.push(`Optional lighting: available with or without a glowing caricature base`);
    } else {
      tips.push(`${o.name}: ${joined}`);
    }
  }
  return tips.slice(0, 2).join("; ");
}

function buildWhyItFits(offer, contextLabel) {
  const kindLabel = {
    lamp: "personalized LED lamp",
    caricature: "custom wooden caricature",
    nameplate: "custom nameplate",
    frame_wall_decor: "personalized photo frame/wall decor",
    stationery: "customized photo diary",
    clock: "personalized wall clock",
    keepsake_accessory: "personalized keepsake gift",
    other: "customized Zoci Voci gift",
  }[offer.vertical_signals.product_kind] || "personalized gift";

  const priceStr = offer.price_min === offer.price_max ? `₹${offer.price_min}` : `₹${offer.price_min}–₹${offer.price_max}`;
  return `A ${kindLabel} (${priceStr}) tailored for ${contextLabel}, matching your criteria directly from the Zoci Voci catalog.`;
}

function makeDirectRecommendationScenario(retrieve, { query, contextLabel, budgetMax = null, quickReplies = [] }) {
  const { candidates, knowledge } = retrieve(query, 8);
  const eligible = budgetMax ? candidates.filter((c) => c.price_min <= budgetMax) : candidates;
  const picks = eligible.slice(0, 3);
  if (picks.length === 0) return null;

  const userContent = `${formatContext(candidates, knowledge)}\n\nSHOPPER MESSAGE:\n${query}`;
  const budgetNote = budgetMax ? ` within your ₹${budgetMax} budget` : "";
  const response = {
    action: "recommend",
    message: `Here ${picks.length === 1 ? "is a top" : `are ${picks.length} strong`} Zoci Voci ${picks.length === 1 ? "pick" : "picks"} for ${contextLabel}${budgetNote}. Each item below is in stock and ready to personalize.`,
    clarifying_question: null,
    quick_replies: quickReplies.length ? quickReplies : ["Under ₹1,000", "Show Bluetooth speaker lamps", "How do I send photos?"],
    recommendations: picks.map((p) => ({
      product_id: p.product_id,
      why_it_fits: buildWhyItFits(p, contextLabel),
      customization_needed: buildCustomizationText(p),
      variant_tip: buildVariantTip(p),
    })),
  };

  return {
    category: "recommend",
    query,
    budget_max: budgetMax,
    allowed_ids: candidates.map((c) => c.product_id),
    messages: [
      { role: "system", content: ZOCI_SYSTEM_PROMPT },
      { role: "user", content: userContent },
      { role: "assistant", content: JSON.stringify(response) },
    ],
  };
}

function makeClarifyScenario(retrieve, { query, question, message, quickReplies }) {
  const { candidates, knowledge } = retrieve(query, 6);
  const userContent = `${formatContext(candidates, knowledge)}\n\nSHOPPER MESSAGE:\n${query}`;
  const response = {
    action: "clarify",
    message,
    clarifying_question: question,
    quick_replies: quickReplies,
    recommendations: [],
  };
  return {
    category: "clarify",
    query,
    budget_max: null,
    allowed_ids: candidates.map((c) => c.product_id),
    messages: [
      { role: "system", content: ZOCI_SYSTEM_PROMPT },
      { role: "user", content: userContent },
      { role: "assistant", content: JSON.stringify(response) },
    ],
  };
}

function makeMultiTurnScenario(retrieve, { opener, clarifyMsg, clarifyQuestion, clarifyChips, followUp, contextLabel, budgetMax = null }) {
  const combinedQuery = `${opener} ${followUp}`;
  const { candidates, knowledge } = retrieve(combinedQuery, 8);
  const eligible = budgetMax ? candidates.filter((c) => c.price_min <= budgetMax) : candidates;
  const picks = eligible.slice(0, 3);
  if (picks.length === 0) return null;

  const firstAssistant = {
    action: "clarify",
    message: clarifyMsg,
    clarifying_question: clarifyQuestion,
    quick_replies: clarifyChips,
    recommendations: [],
  };

  const finalAssistant = {
    action: "recommend",
    message: `Thanks! Based on that, here are ${picks.length} customized Zoci Voci picks for ${contextLabel}${budgetMax ? ` under ₹${budgetMax}` : ""}.`,
    clarifying_question: null,
    quick_replies: ["Show other styles", "How do I send photos?", "What is the delivery time?"],
    recommendations: picks.map((p) => ({
      product_id: p.product_id,
      why_it_fits: buildWhyItFits(p, contextLabel),
      customization_needed: buildCustomizationText(p),
      variant_tip: buildVariantTip(p),
    })),
  };

  return {
    category: "multi_turn_recommend",
    query: combinedQuery,
    budget_max: budgetMax,
    allowed_ids: candidates.map((c) => c.product_id),
    messages: [
      { role: "system", content: ZOCI_SYSTEM_PROMPT },
      { role: "user", content: opener },
      { role: "assistant", content: JSON.stringify(firstAssistant) },
      { role: "user", content: `${formatContext(candidates, knowledge)}\n\nSHOPPER MESSAGE:\n${followUp}` },
      { role: "assistant", content: JSON.stringify(finalAssistant) },
    ],
  };
}

function makePolicyScenario(retrieve, { query, message, quickReplies, includeSampleCount = 0 }) {
  const { candidates, knowledge } = retrieve(query, 6);
  const picks = includeSampleCount > 0 ? candidates.slice(0, includeSampleCount) : [];
  const response = {
    action: "answer_policy",
    message,
    clarifying_question: null,
    quick_replies: quickReplies,
    recommendations: picks.map((p) => ({
      product_id: p.product_id,
      why_it_fits: `Example from Zoci Voci illustrating this option (₹${p.price_min}).`,
      customization_needed: buildCustomizationText(p),
      variant_tip: buildVariantTip(p),
    })),
  };
  return {
    category: "answer_policy",
    query,
    budget_max: null,
    allowed_ids: candidates.map((c) => c.product_id),
    messages: [
      { role: "system", content: ZOCI_SYSTEM_PROMPT },
      { role: "user", content: `${formatContext(candidates, knowledge)}\n\nSHOPPER MESSAGE:\n${query}` },
      { role: "assistant", content: JSON.stringify(response) },
    ],
  };
}

function makeNoMatchScenario(retrieve, { query, message, quickReplies }) {
  const { candidates, knowledge } = retrieve(query, 6);
  const response = {
    action: "no_match",
    message,
    clarifying_question: null,
    quick_replies: quickReplies,
    recommendations: [],
  };
  return {
    category: "no_match",
    query,
    budget_max: null,
    allowed_ids: candidates.map((c) => c.product_id),
    messages: [
      { role: "system", content: ZOCI_SYSTEM_PROMPT },
      { role: "user", content: `${formatContext(candidates, knowledge)}\n\nSHOPPER MESSAGE:\n${query}` },
      { role: "assistant", content: JSON.stringify(response) },
    ],
  };
}

function buildAllScenarios(retrieve) {
  const train = [];
  const evalSet = [];

  // 1. Direct recommendation matrix (diverse occasions, recipients, budgets, product types, features)
  const directTrainSpecs = [
    { query: "Anniversary gift for my husband under ₹1500", contextLabel: "your husband's anniversary", budgetMax: 1500 },
    { query: "Romantic birthday gift for girlfriend under ₹1200", contextLabel: "your girlfriend's birthday", budgetMax: 1200 },
    { query: "Photo lamp with Bluetooth speaker for boyfriend under ₹2000", contextLabel: "a boyfriend photo lamp with BT speaker", budgetMax: 2000 },
    { query: "Custom caricature for couple wedding gift under ₹1500", contextLabel: "a couple wedding caricature", budgetMax: 1500 },
    { query: "Caricature with light add-on for best friend birthday under ₹1200", contextLabel: "a lit caricature for your best friend", budgetMax: 1200 },
    { query: "Housewarming acrylic nameplate for new home under ₹2500", contextLabel: "a housewarming nameplate", budgetMax: 2500 },
    { query: "Diwali Lakshmi Ganesh LED lamp for pooja room under ₹1200", contextLabel: "a Diwali pooja room lamp", budgetMax: 1200 },
    { query: "Personalized gift for dad under ₹1000", contextLabel: "a gift for Dad", budgetMax: 1000 },
    { query: "Mother's day photo lamp for mom under ₹1500", contextLabel: "a Mother's Day lamp for Mom", budgetMax: 1500 },
    { query: "Gift for sister on Rakhi under ₹1000", contextLabel: "a Rakhi gift for your sister", budgetMax: 1000 },
    { query: "Birthday gift for my 8 year old son under ₹1200", contextLabel: "a birthday gift for your son", budgetMax: 1200 },
    { query: "Family photo collage wall frame under ₹2500", contextLabel: "a family photo collage wall frame", budgetMax: 2500 },
    { query: "Personalized photo diary for boss or colleague under ₹1000", contextLabel: "a corporate diary gift", budgetMax: 1000 },
    { query: "Valentine's day glowing photo lamp for wife under ₹1500", contextLabel: "a Valentine's Day lamp for your wife", budgetMax: 1500 },
    { query: "Buddha LED night light for home decor under ₹1000", contextLabel: "a Buddha LED home decor lamp", budgetMax: 1000 },
    { query: "RGB color changing photo lamp for couple under ₹1500", contextLabel: "an RGB couple photo lamp", budgetMax: 1500 },
    { query: "Wooden nameplate for main door entrance under ₹2000", contextLabel: "a wooden main-door nameplate", budgetMax: 2000 },
    { query: "Personalized wall clock with family photos under ₹2000", contextLabel: "a personalized family wall clock", budgetMax: 2000 },
    { query: "Personalized travel set or hamper for women under ₹2000", contextLabel: "a personalized women's travel gift set", budgetMax: 2000 },
    { query: "Black and white engraved acrylic photo lamp under ₹1500", contextLabel: "an engraved acrylic photo lamp", budgetMax: 1500 },
    { query: "Colorful HD UV print photo lamp for anniversary under ₹1500", contextLabel: "a full-color UV printed anniversary lamp", budgetMax: 1500 },
    { query: "Cute birthday gift for best friend girl under ₹800", contextLabel: "a budget-friendly best friend birthday gift", budgetMax: 800 },
    { query: "Wedding gift for newly married couple under ₹2500", contextLabel: "a newlywed couple gift", budgetMax: 2500 },
    { query: "Parents 25th anniversary personalized photo lamp under ₹2000", contextLabel: "parents' silver anniversary", budgetMax: 2000 },
    { query: "Caricature gift for doctor friend under ₹1200", contextLabel: "a custom caricature for a doctor", budgetMax: 1200 },
    { query: "Funny wooden caricature for brother under ₹1000", contextLabel: "a fun caricature for your brother", budgetMax: 1000 },
    { query: "Gift for brother on Rakshabandhan under ₹1000", contextLabel: "a Rakhi gift for your brother", budgetMax: 1000 },
    { query: "Christmas personalized gift lamp under ₹1200", contextLabel: "a Christmas personalized lamp", budgetMax: 1200 },
    { query: "Personalized gift for newborn baby or kids room under ₹1200", contextLabel: "a kids room personalized gift", budgetMax: 1200 },
    { query: "Rotating photo lamp with multiple pictures under ₹2500", contextLabel: "a multi-photo rotating lamp", budgetMax: 2500 },
    { query: "Corporate farewell gift for colleague under ₹1000", contextLabel: "a colleague farewell gift", budgetMax: 1000 },
    { query: "Warm light photo lamp for bedroom side table under ₹1200", contextLabel: "a warm-light bedside photo lamp", budgetMax: 1200 },
    { query: "Hexagon photo collage frame for living room under ₹2500", contextLabel: "a hexagon living room collage", budgetMax: 2500 },
    { query: "Personalized photo lamp for husband with Bluetooth speaker", contextLabel: "a husband photo lamp with BT speaker", budgetMax: null },
    { query: "Gift for wife birthday under ₹900", contextLabel: "your wife's birthday", budgetMax: 900 },
    { query: "Personalized gift for boyfriend under ₹800", contextLabel: "your boyfriend", budgetMax: 800 },
    { query: "Engagement gift for couple under ₹1500", contextLabel: "an engagement couple gift", budgetMax: 1500 },
    { query: "Acrylic desk nameplate for office table under ₹1200", contextLabel: "an office desk nameplate", budgetMax: 1200 },
    { query: "Photo lamp for grandparents under ₹1500", contextLabel: "a photo lamp for grandparents", budgetMax: 1500 },
    { query: "Custom caricature for teacher appreciation under ₹1000", contextLabel: "a teacher appreciation caricature", budgetMax: 1000 },
    { query: "Romantic couple lamp for first anniversary under ₹1800", contextLabel: "a first anniversary couple lamp", budgetMax: 1800 },
    { query: "Personalized moon or heart photo lamp under ₹1500", contextLabel: "a heart or moon-style photo lamp", budgetMax: 1500 },
    { query: "Housewarming gift for friend's new flat under ₹1500", contextLabel: "a friend's housewarming", budgetMax: 1500 },
    { query: "Photo frame gift for mom and dad anniversary under ₹1500", contextLabel: "mom and dad's anniversary photo frame", budgetMax: 1500 },
    { query: "Personalized gift for female colleague under ₹1000", contextLabel: "a female colleague gift", budgetMax: 1000 },
    { query: "Radha Krishna or spiritual LED lamp under ₹1200", contextLabel: "a spiritual LED lamp", budgetMax: 1200 },
    { query: "LED nameplate with light for bungalow entrance under ₹3500", contextLabel: "an illuminated entrance nameplate", budgetMax: 3500 },
    { query: "Best budget personalized gift under ₹600", contextLabel: "an affordable personalized gift", budgetMax: 600 },
    { query: "Premium customized gift for wedding under ₹5000", contextLabel: "a premium wedding gift", budgetMax: 5000 },
    { query: "Spotify or music style photo lamp for girlfriend under ₹1500", contextLabel: "a music-themed photo lamp for your girlfriend", budgetMax: 1500 },
    // Natural conversational phrasing variations
    { query: "Hey, I need a nice photo lamp for my wife's anniversary, budget is around 1500", contextLabel: "your wife's anniversary photo lamp", budgetMax: 1500 },
    { query: "Can you suggest a birthday gift for my dad? Keep it below Rs 1200", contextLabel: "your dad's birthday", budgetMax: 1200 },
    { query: "Looking for a cool custom caricature with LED light for my friend, max 1500", contextLabel: "a lit caricature for your friend", budgetMax: 1500 },
    { query: "Suggest a wooden or acrylic nameplate for our new house under Rs 2000", contextLabel: "your new home nameplate", budgetMax: 2000 },
    { query: "Want to surprise my boyfriend on Valentine's day with a lamp, budget 1000", contextLabel: "a Valentine's lamp for your boyfriend", budgetMax: 1000 },
    { query: "Any Diwali gift lamps for family under 1000 rupees?", contextLabel: "a Diwali family lamp", budgetMax: 1000 },
    { query: "Need a birthday present for my sister under 900, preferably a photo lamp", contextLabel: "your sister's birthday photo lamp", budgetMax: 900 },
    { query: "What personalized frames do you have for a wedding gift under 2000?", contextLabel: "a wedding photo frame", budgetMax: 2000 },
    { query: "Show me photo lamps that come with a Bluetooth speaker under 2500", contextLabel: "a Bluetooth speaker photo lamp", budgetMax: 2500 },
    { query: "I want a custom photo collage frame for 7 pictures under 2500", contextLabel: "a 7-photo collage frame", budgetMax: 2500 },
    { query: "Gift ideas for my mother's birthday under Rs 1000", contextLabel: "your mother's birthday", budgetMax: 1000 },
    { query: "Need an office diary or desk gift for my boss under 1000", contextLabel: "a desk/diary gift for your boss", budgetMax: 1000 },
    { query: "Personalized clock for living room wedding gift under 2500", contextLabel: "a wedding wall clock", budgetMax: 2500 },
    { query: "Couple caricature without lights under 800 rupees", contextLabel: "a couple caricature without lights", budgetMax: 800 },
    { query: "Gift for best friend guy under 1000", contextLabel: "your male best friend", budgetMax: 1000 },
    { query: "Photo lamp for newborn daughter birthday under 1500", contextLabel: "a daughter's birthday photo lamp", budgetMax: 1500 },
    { query: "Customized neon or acrylic lamp for bedroom under 2000", contextLabel: "a custom bedroom LED lamp", budgetMax: 2000 },
    { query: "Personalized leather travel gift set for sister under 1800", contextLabel: "a personalized travel gift set for your sister", budgetMax: 1800 },
    { query: "Show me RGB lamps for girlfriend birthday under 1500", contextLabel: "an RGB birthday lamp for your girlfriend", budgetMax: 1500 },
    { query: "Custom photo gift for parents under 1200", contextLabel: "a photo gift for parents", budgetMax: 1200 },
    { query: "I want a warm light personalized lamp for husband under 1000", contextLabel: "a warm-light lamp for your husband", budgetMax: 1000 },
    { query: "Suggest a customized nameplate for parents' home under 3000", contextLabel: "a custom nameplate for parents' home", budgetMax: 3000 },
    { query: "Birthday gift for teenage boy under 1000", contextLabel: "a teenage boy's birthday", budgetMax: 1000 },
    { query: "Romantic photo frame for girlfriend under 1500", contextLabel: "a romantic frame for your girlfriend", budgetMax: 1500 },
    { query: "Custom caricature for bike or travel lover friend under 1200", contextLabel: "a custom caricature for a friend", budgetMax: 1200 },
    { query: "Gift for wedding anniversary of my brother and bhabhi under 2000", contextLabel: "your brother and sister-in-law's anniversary", budgetMax: 2000 },
    { query: "Personalized night lamp for baby shower under 1200", contextLabel: "a baby shower night lamp", budgetMax: 1200 },
    { query: "Photo lamp with colorful UV print for wife under 1500", contextLabel: "a colorful UV-print photo lamp for your wife", budgetMax: 1500 },
    { query: "Laser engraved black and white photo lamp for dad under 1500", contextLabel: "an engraved photo lamp for Dad", budgetMax: 1500 },
    { query: "Custom wooden frame for family portrait under 1500", contextLabel: "a family portrait frame", budgetMax: 1500 },
  ];

  // Strictly held-out direct recommendation scenarios (unseen phrasing + combinations)
  const directEvalSpecs = [
    { query: "Need an anniversary photo lamp for my wife under ₹1300", contextLabel: "your wife's anniversary photo lamp", budgetMax: 1300 },
    { query: "Recommend a photo lamp with Bluetooth speaker for my husband under ₹2200", contextLabel: "a BT speaker photo lamp for your husband", budgetMax: 2200 },
    { query: "Looking for a Diwali spiritual LED lamp under ₹1000", contextLabel: "a Diwali spiritual LED lamp", budgetMax: 1000 },
    { query: "Custom caricature with glowing light base for boyfriend under ₹1400", contextLabel: "a lit caricature for your boyfriend", budgetMax: 1400 },
    { query: "Housewarming entrance nameplate under ₹2200", contextLabel: "a housewarming entrance nameplate", budgetMax: 2200 },
    { query: "Personalized birthday gift for dad under ₹950", contextLabel: "Dad's birthday", budgetMax: 950 },
    { query: "Gift for best friend's wedding under ₹1800", contextLabel: "your best friend's wedding", budgetMax: 1800 },
    { query: "Customized photo diary for a colleague under ₹950", contextLabel: "a colleague diary gift", budgetMax: 950 },
    { query: "Family wall photo collage frame under ₹2200", contextLabel: "a family photo collage", budgetMax: 2200 },
    { query: "RGB photo lamp for sister's birthday under ₹1400", contextLabel: "an RGB lamp for your sister's birthday", budgetMax: 1400 },
    { query: "Personalized wall clock gift for parents under ₹2200", contextLabel: "a personalized clock for parents", budgetMax: 2200 },
    { query: "Valentine's personalized gift for girlfriend under ₹1000", contextLabel: "a Valentine's gift for your girlfriend", budgetMax: 1000 },
    { query: "Acrylic lamp with Colorful HD UV Print under ₹1500", contextLabel: "a colorful HD UV print acrylic lamp", budgetMax: 1500 },
    { query: "Rakhi gift for brother under ₹900", contextLabel: "a Rakhi gift for your brother", budgetMax: 900 },
    { query: "Personalized women's travel organizer gift set under ₹1600", contextLabel: "a women's personalized travel set", budgetMax: 1600 },
    { query: "Budget personalized gift for friend under ₹700", contextLabel: "a budget gift for a friend", budgetMax: 700 },
    { query: "Custom caricature for mom under ₹1000", contextLabel: "a custom caricature for Mom", budgetMax: 1000 },
    { query: "Kids bedroom personalized photo lamp for son under ₹1100", contextLabel: "a kids photo lamp for your son", budgetMax: 1100 },
  ];

  for (const s of directTrainSpecs) {
    const ex = makeDirectRecommendationScenario(retrieve, s);
    if (ex) train.push(ex);
  }
  for (const s of directEvalSpecs) {
    const ex = makeDirectRecommendationScenario(retrieve, s);
    if (ex) evalSet.push(ex);
  }

  // 2. Clarify scenarios (vague openers -> 1 smart clarifying question)
  const clarifyTrain = [
    {
      query: "I need a gift",
      message: "I'd love to help you pick a personalized Zoci Voci gift!",
      question: "Who are you gifting this to, what's the occasion, and roughly what budget do you have in mind?",
      quickReplies: ["Partner / Anniversary under ₹1,500", "Friend's birthday under ₹1,000", "Parents / Family under ₹2,000", "Housewarming nameplate"],
    },
    {
      query: "Hi, can you suggest something nice?",
      message: "Happy to help! Zoci Voci makes custom photo lamps, caricatures, wall frames, and nameplates.",
      question: "Who is the gift for and what budget works best?",
      quickReplies: ["Wife / Girlfriend under ₹1,500", "Husband / Boyfriend under ₹1,500", "Mom / Dad under ₹1,200", "Best friend under ₹1,000"],
    },
    {
      query: "Looking for a customized lamp",
      message: "We have 280+ customized lamps — from warm-light photo lamps to Bluetooth speaker and rotating lamps.",
      question: "Who is the lamp for and what's your approximate budget?",
      quickReplies: ["Couple / Anniversary under ₹1,500", "Birthday gift under ₹1,000", "With Bluetooth speaker", "Spiritual / Home decor"],
    },
    {
      query: "Help me buy a gift for my partner",
      message: "Great choice — personalized lamps, caricatures, and photo frames are huge hits for partners.",
      question: "What's the occasion and budget, and do you prefer a photo lamp, caricature, or frame?",
      quickReplies: ["Photo lamp under ₹1,500", "Lamp with BT speaker", "Couple caricature under ₹1,000", "Photo frame under ₹1,500"],
    },
    {
      query: "I want a personalized gift for a birthday",
      message: "We have lots of birthday options across lamps, caricatures, diaries, and frames.",
      question: "Who's celebrating their birthday (partner, friend, parent, or kid) and what's your budget?",
      quickReplies: ["Girlfriend / Wife under ₹1,500", "Boyfriend / Husband under ₹1,500", "Best friend under ₹1,000", "Kids / Son under ₹1,200"],
    },
    {
      query: "Show me your best sellers",
      message: "Our top categories are personalized photo lamps, wooden caricatures, acrylic nameplates, and collage frames.",
      question: "Which category or recipient should I narrow down for you?",
      quickReplies: ["Photo lamps under ₹1,500", "Custom caricatures under ₹1,000", "Home nameplates", "Anniversary couple gifts"],
    },
    {
      query: "Need a corporate gift",
      message: "We carry personalized diaries, desk nameplates, caricatures, and LED lamps great for teams and bosses.",
      question: "Are you gifting one person (like a boss/colleague) or a team, and what's the per-gift budget?",
      quickReplies: ["Boss / Colleague under ₹1,000", "Office desk nameplate", "Custom caricature", "Personalized diary"],
    },
    {
      query: "I want something with photos",
      message: "Almost everything at Zoci Voci can feature your photos — lamps, rotating displays, frames, and clocks.",
      question: "How many photos do you want to include, and who is the gift for?",
      quickReplies: ["1 photo lamp under ₹1,200", "Multi-photo collage frame", "Anniversary couple gift", "Family gift under ₹2,000"],
    },
    {
      query: "Gift for an anniversary",
      message: "Congrats on the anniversary! We can match you with a romantic lamp, couple caricature, or photo frame.",
      question: "Is it for your spouse, parents, or a friend couple — and what's your budget?",
      quickReplies: ["For my wife under ₹1,500", "For my husband under ₹1,500", "For parents under ₹2,000", "For friends under ₹1,500"],
    },
    {
      query: "Do you have nameplates?",
      message: "Yes! We have 45+ customized acrylic and wooden nameplates for homes, flats, and office desks.",
      question: "Is this for a home entrance or office desk, and what's your budget range?",
      quickReplies: ["Home entrance under ₹2,000", "Illuminated LED nameplate", "Office desk nameplate", "Housewarming gift"],
    },
    {
      query: "Looking for a caricature",
      message: "Our custom wooden caricatures are super fun and come with optional lighting.",
      question: "Who is the caricature for (couple, friend, boss, or family) and would you like lights added?",
      quickReplies: ["Couple caricature with light", "Best friend under ₹1,000", "Doctor / Profession theme", "Without lights under ₹800"],
    },
    {
      query: "Need something special for my family",
      message: "Family photo collages, warm glow lamps, and personalized clocks are our most popular family picks.",
      question: "What style and budget are you leaning toward?",
      quickReplies: ["Multi-photo wall collage", "Family photo lamp under ₹1,500", "Home nameplate under ₹2,500", "Diwali / Pooja room lamp"],
    },
    {
      query: "What should I gift for a wedding?",
      message: "Personalized couple lamps, wedding caricatures, and photo clocks make memorable wedding gifts.",
      question: "What budget range are you targeting?",
      quickReplies: ["Under ₹1,500", "₹1,500–₹2,500", "Premium under ₹5,000", "Couple caricature"],
    },
    {
      query: "Hey there",
      message: "Welcome to Zoci Voci! I can help you find the right personalized lamp, caricature, nameplate, or photo frame in seconds.",
      question: "Who are you shopping for today and what's the occasion?",
      quickReplies: ["Anniversary gift under ₹1,500", "Birthday photo lamp", "Housewarming nameplate", "How customization works"],
    },
    {
      query: "Can you help me choose a gift?",
      message: "Of course! Tell me a little bit and I'll shortlist 3 tailored Zoci Voci options.",
      question: "Who is it for, what's the occasion, and what's your budget?",
      quickReplies: ["Partner under ₹1,500", "Friend under ₹1,000", "Parents under ₹2,000", "Boss / Colleague under ₹1,000"],
    },
    {
      query: "I want a gift for a friend",
      message: "Great — caricatures, photo lamps, and custom frames are top picks for friends.",
      question: "Is it for a birthday, housewarming, or wedding — and what's your budget?",
      quickReplies: ["Birthday under ₹1,000", "Caricature with light", "Wedding under ₹2,000", "Housewarming under ₹1,500"],
    },
  ];

  const clarifyEval = [
    {
      query: "Suggest a gift please",
      message: "I'd be happy to narrow down 3 great Zoci Voci picks for you.",
      question: "Who is the gift for, what's the occasion, and what budget do you have in mind?",
      quickReplies: ["Partner under ₹1,500", "Friend under ₹1,000", "Parents under ₹2,000", "Housewarming"],
    },
    {
      query: "I want to buy a lamp",
      message: "Zoci Voci has personalized photo lamps, Bluetooth speaker lamps, and spiritual decor lamps.",
      question: "Who is the lamp for and what's your budget?",
      quickReplies: ["Couple / Anniversary under ₹1,500", "Birthday under ₹1,000", "With BT speaker", "Home / Pooja decor"],
    },
    {
      query: "Looking for a surprise gift for someone special",
      message: "Personalized lamps and custom caricatures are our favorite surprise gifts.",
      question: "Who is the gift for (girlfriend, boyfriend, spouse, or best friend) and what's your budget?",
      quickReplies: ["Girlfriend under ₹1,500", "Boyfriend under ₹1,500", "Spouse under ₹2,000", "Best friend under ₹1,000"],
    },
    {
      query: "Help me pick a home decor gift",
      message: "We offer custom nameplates, wall photo collages, Buddha/spiritual LED lamps, and custom clocks.",
      question: "Is it for a housewarming, Diwali, or your own home — and what's your budget?",
      quickReplies: ["Housewarming nameplate", "Family collage frame", "Diwali LED lamp under ₹1,200", "Wall clock under ₹2,000"],
    },
  ];

  for (const s of clarifyTrain) train.push(makeClarifyScenario(retrieve, s));
  for (const s of clarifyEval) evalSet.push(makeClarifyScenario(retrieve, s));

  // 3. Multi-turn scenarios (vague opener -> clarify -> shopper answers -> grounded recommend)
  const multiTurnTrain = [
    {
      opener: "I need a gift",
      clarifyMsg: "I'd love to help you pick a personalized Zoci Voci gift!",
      clarifyQuestion: "Who is the gift for, what's the occasion, and what budget do you have in mind?",
      clarifyChips: ["Anniversary under ₹1,500", "Birthday under ₹1,000", "Parents", "Housewarming"],
      followUp: "It's for my husband's birthday, under ₹1500, I want a photo lamp",
      contextLabel: "your husband's birthday photo lamp",
      budgetMax: 1500,
    },
    {
      opener: "Looking for a customized lamp",
      clarifyMsg: "We have photo lamps, RGB lamps, and Bluetooth speaker lamps.",
      clarifyQuestion: "Who is the lamp for and what's your budget?",
      clarifyChips: ["Partner under ₹1,500", "With BT speaker", "Parents", "Decor"],
      followUp: "For my girlfriend's anniversary, with a Bluetooth speaker under ₹2000",
      contextLabel: "a girlfriend anniversary lamp with Bluetooth speaker",
      budgetMax: 2000,
    },
    {
      opener: "Help me choose a caricature",
      clarifyMsg: "Our wooden caricatures can be customized with or without lights.",
      clarifyQuestion: "Who is it for and what's your budget?",
      clarifyChips: ["Couple with light", "Best friend under ₹1,000", "Brother", "Boss"],
      followUp: "For my best friend's birthday, add light to the caricature, under ₹1200",
      contextLabel: "a lit caricature for your best friend's birthday",
      budgetMax: 1200,
    },
    {
      opener: "I need a housewarming gift",
      clarifyMsg: "Personalized nameplates, photo collages, and spiritual LED lamps are wonderful housewarming gifts.",
      clarifyQuestion: "Would you prefer a nameplate or LED decor lamp, and what's your budget?",
      clarifyChips: ["Acrylic nameplate under ₹2,500", "Buddha LED lamp under ₹1,000", "Family collage", "Clock"],
      followUp: "An acrylic nameplate under ₹2500",
      contextLabel: "an acrylic housewarming nameplate",
      budgetMax: 2500,
    },
    {
      opener: "Gift for my parents",
      clarifyMsg: "That's so thoughtful — lamps, family photo frames, and nameplates work beautifully for parents.",
      clarifyQuestion: "What's the occasion and budget?",
      clarifyChips: ["Anniversary under ₹1,500", "Diwali under ₹1,200", "Family collage under ₹2,500", "Nameplate"],
      followUp: "Their anniversary, under ₹1500, a photo lamp or frame",
      contextLabel: "your parents' anniversary",
      budgetMax: 1500,
    },
    {
      opener: "Need a corporate gift",
      clarifyMsg: "We have personalized diaries, desk nameplates, and caricatures.",
      clarifyQuestion: "Who is it for and what's your budget?",
      clarifyChips: ["Diary under ₹1,000", "Desk nameplate", "Caricature", "Lamp"],
      followUp: "For my female boss, a personalized photo diary under ₹1000",
      contextLabel: "a personalized diary for your boss",
      budgetMax: 1000,
    },
    {
      opener: "I want a wedding gift",
      clarifyMsg: "Personalized couple gifts are always a hit at weddings.",
      clarifyQuestion: "What budget and style are you thinking — photo lamp, caricature, or frame?",
      clarifyChips: ["Couple lamp under ₹1,500", "Caricature under ₹1,500", "Wall clock under ₹2,500", "Frame"],
      followUp: "A couple photo lamp under ₹1800",
      contextLabel: "a couple wedding photo lamp",
      budgetMax: 1800,
    },
    {
      opener: "Looking for a gift for my sister",
      clarifyMsg: "We have cute photo lamps, caricatures, diaries, and travel sets for sisters.",
      clarifyQuestion: "Is it for Rakhi or her birthday, and what's your budget?",
      clarifyChips: ["Rakhi under ₹1,000", "Birthday lamp under ₹1,200", "Travel set under ₹1,800", "Caricature"],
      followUp: "For Rakhi under ₹1000",
      contextLabel: "a Rakhi gift for your sister",
      budgetMax: 1000,
    },
    {
      opener: "Want something with multiple photos",
      clarifyMsg: "We offer multi-photo collage frames and rotating photo lamps.",
      clarifyQuestion: "Are you looking for wall decor or a tabletop lamp, and what's your budget?",
      clarifyChips: ["Wall collage under ₹2,500", "Rotating lamp under ₹2,500", "Family frame under ₹1,500", "Under ₹1,000"],
      followUp: "A family photo collage frame for the wall under ₹2500",
      contextLabel: "a family wall photo collage",
      budgetMax: 2500,
    },
    {
      opener: "Show me Diwali gifts",
      clarifyMsg: "Our festive LED lamps and personalized home decor are popular for Diwali.",
      clarifyQuestion: "Are you shopping for a pooja room lamp or a family gift, and what's your budget?",
      clarifyChips: ["Lakshmi Ganesh lamp under ₹1,200", "Buddha lamp under ₹1,000", "Family photo lamp", "Nameplate"],
      followUp: "A Lakshmi Ganesh LED lamp for the pooja room under ₹1200",
      contextLabel: "a Diwali Lakshmi Ganesh pooja lamp",
      budgetMax: 1200,
    },
    {
      opener: "Gift for my boyfriend",
      clarifyMsg: "Great! Photo lamps, caricatures, and personalized diaries are popular picks for boyfriends.",
      clarifyQuestion: "What's the occasion and budget?",
      clarifyChips: ["Birthday under ₹1,000", "Valentine's under ₹1,500", "Lamp with BT speaker", "Caricature"],
      followUp: "His birthday, keep it under ₹1000",
      contextLabel: "your boyfriend's birthday",
      budgetMax: 1000,
    },
    {
      opener: "I need a gift for a kid",
      clarifyMsg: "Personalized photo lamps and cute caricatures look great in kids' rooms.",
      clarifyQuestion: "Is it for a boy or girl and what's your budget?",
      clarifyChips: ["Boy / Son under ₹1,200", "Girl / Daughter under ₹1,200", "Night light under ₹1,000", "Caricature"],
      followUp: "For my son's birthday, under ₹1200",
      contextLabel: "your son's birthday",
      budgetMax: 1200,
    },
    {
      opener: "Looking for an anniversary gift",
      clarifyMsg: "Happy anniversary! We can pick from lamps, frames, or couple caricatures.",
      clarifyQuestion: "Who is it for and what's your budget?",
      clarifyChips: ["Wife under ₹1,500", "Husband under ₹1,500", "Parents under ₹2,000", "Friends under ₹1,500"],
      followUp: "For my wife, under ₹1500, with colorful UV print",
      contextLabel: "a colorful UV-print anniversary gift for your wife",
      budgetMax: 1500,
    },
    {
      opener: "Can you suggest a romantic lamp?",
      clarifyMsg: "Yes — we have warm-light, RGB smooth, and Bluetooth speaker romantic lamps.",
      clarifyQuestion: "Do you have a budget or lighting preference (Warm Light, RGB, or BT Speaker)?",
      clarifyChips: ["Warm light under ₹1,000", "RGB lamp under ₹1,500", "BT speaker under ₹2,000", "Engraved acrylic"],
      followUp: "RGB lamp for couple under ₹1500",
      contextLabel: "an RGB romantic couple lamp",
      budgetMax: 1500,
    },
    {
      opener: "I want to buy a gift for Mom",
      clarifyMsg: "Moms love our personalized photo lamps, family collages, and custom clocks.",
      clarifyQuestion: "What's your budget and preferred style?",
      clarifyChips: ["Photo lamp under ₹1,200", "Family collage under ₹2,000", "Caricature under ₹1,000", "Under ₹800"],
      followUp: "A photo lamp under ₹1200 for Mother's Day",
      contextLabel: "a Mother's Day photo lamp for Mom",
      budgetMax: 1200,
    },
    {
      opener: "Help me find something for Dad",
      clarifyMsg: "Our 'My Hero' photo lamps, wooden caricatures, and personalized diaries are hits for dads.",
      clarifyQuestion: "What's your budget?",
      clarifyChips: ["Under ₹1,000", "₹1,000–₹1,500", "Photo lamp", "Caricature"],
      followUp: "Under ₹1000, a personalized photo lamp",
      contextLabel: "a personalized photo lamp for Dad",
      budgetMax: 1000,
    },
  ];

  const multiTurnEval = [
    {
      opener: "I want a gift for my spouse",
      clarifyMsg: "Personalized lamps, frames, and couple caricatures are top spouse picks.",
      clarifyQuestion: "What's the occasion and budget?",
      clarifyChips: ["Anniversary under ₹1,500", "Birthday under ₹1,200", "BT speaker lamp", "Caricature"],
      followUp: "Anniversary for my husband, budget ₹1500, prefer Warm Light lamp",
      contextLabel: "a warm-light anniversary lamp for your husband",
      budgetMax: 1500,
    },
    {
      opener: "Need a customized home gift",
      clarifyMsg: "We offer custom nameplates, photo collages, and LED decor lamps.",
      clarifyQuestion: "Which style fits best and what's your budget?",
      clarifyChips: ["Nameplate under ₹2,500", "Buddha LED lamp", "Wall collage", "Clock"],
      followUp: "A Buddha LED night light for home decor under ₹1000",
      contextLabel: "a Buddha LED night light",
      budgetMax: 1000,
    },
    {
      opener: "Looking for a friend's gift",
      clarifyMsg: "Caricatures and personalized photo lamps are super popular for friends.",
      clarifyQuestion: "What's the occasion and budget?",
      clarifyChips: ["Birthday under ₹1,000", "Wedding under ₹2,000", "Caricature with light", "Diary"],
      followUp: "Best friend's birthday under ₹1000, a wooden caricature",
      contextLabel: "a birthday caricature for your best friend",
      budgetMax: 1000,
    },
    {
      opener: "Want a photo gift",
      clarifyMsg: "We have single-photo lamps, multi-photo collages, and personalized clocks.",
      clarifyQuestion: "Who is it for and what's your budget?",
      clarifyChips: ["Girlfriend under ₹1,200", "Family collage under ₹2,500", "Parents under ₹1,500", "Under ₹900"],
      followUp: "For my girlfriend's birthday under ₹1200, a photo LED lamp",
      contextLabel: "a photo LED lamp for your girlfriend's birthday",
      budgetMax: 1200,
    },
  ];

  for (const s of multiTurnTrain) {
    const ex = makeMultiTurnScenario(retrieve, s);
    if (ex) train.push(ex);
  }
  for (const s of multiTurnEval) {
    const ex = makeMultiTurnScenario(retrieve, s);
    if (ex) evalSet.push(ex);
  }

  // 4. Policy, customization & product-option Q&A scenarios
  const policyTrain = [
    {
      query: "Does the RGB lamp come with a remote?",
      message: "On most Zoci Voci lamps, the RGB variant is labeled 'RGB Smooth - (No Remote)' — it smoothly cycles through colors automatically and does NOT include a remote unless a specific product title or option explicitly mentions one. If you prefer a steady golden glow or music, you can pick 'Warm Light' or 'Warm Light + BT Speaker' instead.",
      quickReplies: ["Show Warm Light lamps", "Show Bluetooth speaker lamps", "RGB lamps under ₹1,500"],
      includeSampleCount: 1,
    },
    {
      query: "What is the difference between Black & White Engraving and Colorful HD UV Print?",
      message: "Selected Zoci Voci acrylic lamps let you choose between two print methods: 'Black & White - Engraving' uses classic laser etching that creates a soft glowing monochrome silhouette, while 'Colorful HD UV Print' prints your full-color photo vividly onto the acrylic plate.",
      quickReplies: ["Show UV Print lamps", "Show Engraved lamps", "Photo lamps under ₹1,500"],
      includeSampleCount: 1,
    },
    {
      query: "How do I send or upload my photos for customization?",
      message: "You can upload your photo(s) and add custom names, dates, or captions directly on the Zoci Voci product page (or through the post-order customization instructions shown on the page). Use clear, well-lit photos — and for multi-photo collages or rotating lamps, check the exact photo count listed on the item.",
      quickReplies: ["Single-photo lamps under ₹1,200", "Multi-photo collage frames", "How fast is shipping?"],
    },
    {
      query: "Can I return or exchange a customized lamp if I change my mind?",
      message: "Because Zoci Voci gifts are custom-made with your personal photos, names, or caricatures, returns or exchanges are only accepted if the product arrives damaged or defective — not for change-of-mind.",
      quickReplies: ["How does shipping work?", "Show photo lamps under ₹1,500", "How do I upload photos?"],
    },
    {
      query: "How many days does delivery take in India?",
      message: "Zoci Voci ships across India, and exact estimated delivery dates are displayed on each product page once you enter your delivery pincode. Because every item is custom-crafted, allow a few business days for making and shipping (instant 2-hour delivery isn't available).",
      quickReplies: ["Show photo lamps under ₹1,500", "Anniversary gifts", "Return policy"],
    },
    {
      query: "Can I add lights to a wooden caricature?",
      message: "Yes! Many Zoci Voci custom wooden caricatures include an option ('Add light to the caricature?' — Without Lights vs Add light to the caricature) so you can choose a classic standee or upgrade to a glowing lit base.",
      quickReplies: ["Caricatures with light under ₹1,200", "Couple caricatures", "Caricatures under ₹1,000"],
      includeSampleCount: 1,
    },
    {
      query: "What lighting options do Zoci Voci photo lamps have?",
      message: "Most Zoci Voci photo lamps offer up to three base options: (1) Warm Light for a cozy golden glow, (2) RGB Smooth (No Remote) that cycles colors automatically, and (3) Warm Light + BT Speaker with a built-in Bluetooth speaker in the wooden base.",
      quickReplies: ["BT Speaker lamps", "Warm Light lamps under ₹1,000", "RGB lamps under ₹1,500"],
      includeSampleCount: 1,
    },
    {
      query: "Do you have lamps with a built-in Bluetooth speaker?",
      message: "Yes! Many Zoci Voci wooden-base photo lamps offer a 'Warm Light + BT Speaker' variant so the lamp plays music via Bluetooth while glowing warmly.",
      quickReplies: ["Show BT speaker lamps under ₹2,000", "Anniversary BT speaker lamp", "Birthday lamp"],
      includeSampleCount: 2,
    },
    {
      query: "What kinds of customized gifts does Zoci Voci sell?",
      message: "Zoci Voci specializes in personalized Indian gifts ranging from around ₹349 to ₹9,999: personalized photo & LED lamps, custom wooden caricatures, multi-photo wall frames & collages, acrylic/wooden home nameplates, custom diaries, travel sets, and personalized wall clocks.",
      quickReplies: ["Photo lamps under ₹1,500", "Custom caricatures", "Home nameplates", "Wall photo collages"],
    },
    {
      query: "Can I add a custom name and date on a photo lamp?",
      message: "Yes — most Zoci Voci photo lamps support custom names, special dates, or short captions along with your photo. You enter the text and upload your photo directly via the product page customization flow.",
      quickReplies: ["Anniversary lamps under ₹1,500", "Birthday lamps under ₹1,000", "Shipping timeline"],
    },
    {
      query: "What kind of photo works best for a custom caricature?",
      message: "Upload a clear, well-lit front-facing photo where the person's face is sharp and unobstructed — that gives the artists the cleanest result for crafting the custom wooden caricature.",
      quickReplies: ["Couple caricatures", "Caricatures with light", "Birthday caricatures under ₹1,000"],
    },
    {
      query: "Are custom nameplates suitable for outdoor main doors?",
      message: "Zoci Voci offers both acrylic and MDF/wooden nameplates — check the material on the specific product page (acrylic is easier to wipe clean, while MDF/wood is best for sheltered entrances or indoor/desk placement) and provide your exact family name and flat/house number when ordering.",
      quickReplies: ["Acrylic nameplates under ₹2,500", "Wooden nameplates", "Office desk nameplates"],
      includeSampleCount: 1,
    },
    {
      query: "If my personalized lamp arrives broken, will Zoci Voci replace it?",
      message: "Yes — while change-of-mind returns aren't accepted on personalized items, damaged or defective deliveries are eligible for replacement/return per Zoci Voci's policy.",
      quickReplies: ["How long does delivery take?", "Show photo lamps under ₹1,500", "How to upload photos"],
    },
    {
      query: "Do I have to upload photos before checkout or after?",
      message: "You personalize directly via the product page customization flow (or the post-order customization link/WhatsApp instructions provided on the product page) where you submit your photos and custom text.",
      quickReplies: ["Photo lamps under ₹1,200", "Multi-photo collage frames", "Delivery timeline"],
    },
    {
      query: "Does Warm Light + BT Speaker also have RGB colors?",
      message: "No — the Bluetooth speaker tier is specifically 'Warm Light + BT Speaker' (steady warm golden light plus Bluetooth audio), whereas 'RGB Smooth - (No Remote)' cycles colors without a speaker or remote.",
      quickReplies: ["Show BT speaker lamps", "Show RGB lamps", "Show Warm Light lamps"],
    },
    {
      query: "What sizes do your photo frames or nameplates come in?",
      message: "Sizes vary by product — many frames and nameplates list exact dimensions in inches (such as 6x9, 8x12, 12x18, or 18x24 inches) as selectable size variants or in the product description.",
      quickReplies: ["Family collage frames", "Acrylic nameplates", "Wall clocks"],
    },
  ];

  const policyEval = [
    {
      query: "Will the RGB photo lamp include a remote control?",
      message: "No — on Zoci Voci lamps, the RGB variant is 'RGB Smooth - (No Remote)', meaning it cycles colors automatically without a remote control (unless a specific listing explicitly states Remote).",
      quickReplies: ["Warm Light lamps", "BT Speaker lamps", "RGB lamps under ₹1,500"],
    },
    {
      query: "What is your return policy on personalized gifts?",
      message: "Because Zoci Voci gifts are custom-made with your personal photos or text, returns and exchanges are only accepted for damaged or defective deliveries — not change-of-mind.",
      quickReplies: ["Delivery timeline", "How to customize", "Photo lamps under ₹1,500"],
    },
    {
      query: "How do I choose between Engraving and UV Print on an acrylic lamp?",
      message: "Choose 'Black & White - Engraving' for a classic glowing laser-etched monochrome look, or 'Colorful HD UV Print' if you want your full-color photograph printed vividly on the acrylic.",
      quickReplies: ["Show UV Print lamps", "Show Engraved lamps", "Anniversary lamps under ₹1,500"],
    },
    {
      query: "How do I check exact delivery date to my city?",
      message: "Enter your delivery pincode directly on the Zoci Voci product page to see the exact estimated arrival date for your location in India.",
      quickReplies: ["Photo lamps under ₹1,200", "Anniversary gifts", "Return policy"],
    },
    {
      query: "Can I get a caricature with a glowing light base?",
      message: "Yes — many Zoci Voci custom caricatures offer an 'Add light to the caricature' variant option alongside the standard non-lit standee.",
      quickReplies: ["Lit caricatures under ₹1,200", "Couple caricatures", "Best friend gifts"],
    },
  ];

  for (const s of policyTrain) train.push(makePolicyScenario(retrieve, s));
  for (const s of policyEval) evalSet.push(makePolicyScenario(retrieve, s));

  // 5. Honest no_match / out-of-scope / impossible constraint scenarios
  const noMatchTrain = [
    {
      query: "I want a personalized photo lamp under ₹150",
      message: "Zoci Voci doesn't have personalized photo lamps under ₹150 — customized lamps typically start higher (around ₹699–₹999) because each one is made to order with your photo and LED base. Would you like to see our most affordable personalized gifts under ₹600–₹800 instead?",
      quickReplies: ["Show gifts under ₹600", "Photo lamps under ₹1,000", "Caricatures under ₹800"],
    },
    {
      query: "Do you sell breadboards, resistors, and 5mm LEDs for Arduino?",
      message: "Zoci Voci only sells personalized gifts like custom photo lamps, caricatures, nameplates, and frames — not electronic prototyping parts like breadboards, resistors, or Arduino LEDs.",
      quickReplies: ["What does Zoci Voci sell?", "Show personalized LED photo lamps", "Gifts under ₹1,000"],
    },
    {
      query: "Can you deliver a custom caricature to my home in 2 hours today?",
      message: "Instant 2-hour delivery isn't possible because Zoci Voci custom-crafts every caricature from your photo before shipping across India. You can check the earliest estimated arrival date by entering your pincode on the product page.",
      quickReplies: ["Show custom caricatures", "How fast is shipping?", "Photo lamps under ₹1,200"],
    },
    {
      query: "I need fresh red roses and a chocolate truffle cake delivered tonight",
      message: "Zoci Voci doesn't sell perishable items like fresh flowers or cakes — we specialize in lasting personalized keepsakes like photo lamps, caricatures, and custom frames.",
      quickReplies: ["Romantic anniversary lamps", "Valentine's gifts under ₹1,500", "Couple caricatures"],
    },
    {
      query: "Looking for an iPhone 16 Pro Max case or laptop backpack",
      message: "Zoci Voci doesn't carry phone cases or laptop backpacks. We specialize in personalized gifts such as photo lamps, caricatures, nameplates, photo diaries, and travel organizer gift sets.",
      quickReplies: ["Personalized travel gift set", "Photo diaries under ₹1,000", "Photo lamps under ₹1,500"],
    },
    {
      query: "Custom acrylic nameplate under ₹100 please",
      message: "We don't have customized nameplates under ₹100 — personalized acrylic and wooden nameplates require custom cutting/printing and are priced higher. Would you like to browse our lowest-priced personalized gifts under ₹700 or nameplates under ₹2,000?",
      quickReplies: ["Nameplates under ₹2,000", "Gifts under ₹700", "Desk nameplates"],
    },
    {
      query: "Can I buy a Sony PlayStation 5 gift bundle here?",
      message: "Zoci Voci doesn't sell gaming consoles or electronics — we focus exclusively on customized gifts like photo lamps, caricatures, wall frames, and nameplates.",
      quickReplies: ["Birthday gifts for boyfriend", "Photo lamps with BT speaker", "Custom caricatures"],
    },
    {
      query: "I need a personalized photo lamp under ₹200 with Bluetooth speaker",
      message: "A custom photo lamp with a Bluetooth speaker isn't available under ₹200 — lamps with the 'Warm Light + BT Speaker' wooden base typically fall in the ₹1,200–₹2,000+ range. Want to see our closest Bluetooth speaker photo lamps or budget gifts under ₹800?",
      quickReplies: ["BT speaker lamps under ₹2,000", "Budget gifts under ₹800", "Warm light lamps under ₹1,000"],
    },
    {
      query: "Do you sell gold jewelry or diamond rings?",
      message: "Zoci Voci doesn't sell fine jewelry like gold or diamond rings — we specialize in personalized photo lamps, wooden caricatures, frames, nameplates, and customized keepsake hampers.",
      quickReplies: ["Romantic lamps for wife", "Anniversary gifts under ₹1,500", "Couple caricatures"],
    },
    {
      query: "Can I get a customized T-shirt or hoodie printed?",
      message: "Zoci Voci doesn't offer custom apparel like T-shirts or hoodies — our catalog focuses on personalized lamps, caricatures, photo frames, nameplates, diaries, and keepsakes.",
      quickReplies: ["Photo lamps under ₹1,200", "Custom caricatures", "Personalized diaries"],
    },
    {
      query: "Looking for fresh flower bouquet under ₹300",
      message: "Zoci Voci doesn't sell fresh flower bouquets — we make lasting custom gifts like photo lamps, caricatures, and personalized frames.",
      quickReplies: ["Budget gifts under ₹600", "Romantic lamps under ₹1,200", "Couple caricatures"],
    },
    {
      query: "Need 1000 plain white paper cups for my cafe",
      message: "Zoci Voci doesn't supply plain disposable cafe supplies like paper cups — we specialize in personalized gifts, lamps, caricatures, nameplates, and customized corporate diaries.",
      quickReplies: ["Corporate personalized diaries", "Office desk nameplates", "What does Zoci Voci sell?"],
    },
  ];

  const noMatchEval = [
    {
      query: "Show me personalized photo lamps under ₹180",
      message: "Zoci Voci doesn't have custom photo lamps under ₹180 since each lamp is made to order with your photo and LED base. Would you like to see our most affordable gifts under ₹700 or photo lamps under ₹1,000?",
      quickReplies: ["Gifts under ₹700", "Photo lamps under ₹1,000", "Caricatures under ₹800"],
    },
    {
      query: "Do you sell Raspberry Pi Pico boards or jumper wires?",
      message: "Zoci Voci only sells personalized gifts (photo lamps, caricatures, nameplates, frames, and keepsakes) — we don't carry Raspberry Pi boards or electronics components.",
      quickReplies: ["What does Zoci Voci sell?", "Photo lamps under ₹1,500", "Custom caricatures"],
    },
    {
      query: "Can I get a fresh birthday cake and balloons delivered in 1 hour?",
      message: "Zoci Voci doesn't sell cakes or balloons, and customized gifts can't be delivered in 1 hour since they're crafted to order. If you're planning ahead, I can suggest personalized birthday lamps or caricatures!",
      quickReplies: ["Birthday photo lamps", "Custom caricatures", "Shipping timelines"],
    },
    {
      query: "I want a custom Bluetooth speaker photo lamp under ₹250",
      message: "Bluetooth speaker photo lamps aren't available under ₹250 — they typically start above ₹1,000 because of the custom printed acrylic and Bluetooth wooden base. Want to see our BT speaker lamps under ₹2,000 or budget gifts under ₹800?",
      quickReplies: ["BT speaker lamps under ₹2,000", "Budget gifts under ₹800", "Warm light lamps"],
    },
    {
      query: "Do you sell perfume bottles or branded wristwatches?",
      message: "Zoci Voci doesn't carry perfumes or branded wristwatches — we specialize in customized gifts like photo lamps, wooden caricatures, photo wall clocks, nameplates, and travel sets.",
      quickReplies: ["Personalized wall clocks", "Travel gift set", "Anniversary lamps under ₹1,500"],
    },
  ];

  for (const s of noMatchTrain) train.push(makeNoMatchScenario(retrieve, s));
  for (const s of noMatchEval) evalSet.push(makeNoMatchScenario(retrieve, s));

  // Add a second batch of diverse recommendation phrasings to bring train to ~160+ rich examples
  const extraDirectSpecs = [
    { query: "Best anniversary gift for wife around 1500 rupees", contextLabel: "your wife's anniversary", budgetMax: 1650 },
    { query: "Photo lamp for couple with warm light under 1200", contextLabel: "a warm-light couple photo lamp", budgetMax: 1200 },
    { query: "Personalized wooden caricature for husband under 1000", contextLabel: "a wooden caricature for your husband", budgetMax: 1000 },
    { query: "Custom photo frame for dad under 1500", contextLabel: "a custom photo frame for Dad", budgetMax: 1500 },
    { query: "LED photo lamp for sister birthday under 1000", contextLabel: "a birthday LED lamp for your sister", budgetMax: 1000 },
    { query: "Acrylic nameplate for flat door under 2000", contextLabel: "a flat-door acrylic nameplate", budgetMax: 2000 },
    { query: "Diwali home decor LED lamp under 1000", contextLabel: "a Diwali decor LED lamp", budgetMax: 1000 },
    { query: "Personalized photo diary for girlfriend under 1000", contextLabel: "a photo diary for your girlfriend", budgetMax: 1000 },
    { query: "Unique wedding gift for couple under 1500", contextLabel: "a unique couple wedding gift", budgetMax: 1500 },
    { query: "Multi photo wall collage for living room under 2500", contextLabel: "a living room photo collage", budgetMax: 2500 },
    { query: "Caricature with LED lights for girlfriend under 1200", contextLabel: "a lit caricature for your girlfriend", budgetMax: 1200 },
    { query: "Customized birthday lamp for mom under 1200", contextLabel: "a birthday lamp for Mom", budgetMax: 1200 },
    { query: "Personalized gift for brother birthday under 1000", contextLabel: "your brother's birthday", budgetMax: 1000 },
    { query: "Photo lamp with Bluetooth speaker for wife under 2000", contextLabel: "a BT speaker photo lamp for your wife", budgetMax: 2000 },
    { query: "Romantic RGB night lamp for bedroom under 1500", contextLabel: "an RGB bedroom photo lamp", budgetMax: 1500 },
    { query: "Housewarming customized wooden nameplate under 2500", contextLabel: "a wooden housewarming nameplate", budgetMax: 2500 },
    { query: "Gift for best friend wedding under 2000", contextLabel: "your best friend's wedding", budgetMax: 2000 },
    { query: "Personalized wall clock for couple under 2000", contextLabel: "a personalized couple wall clock", budgetMax: 2000 },
    { query: "Buddha mandala LED lamp for meditation corner under 1000", contextLabel: "a Buddha mandala LED lamp", budgetMax: 1000 },
    { query: "Gift for male boss farewell under 1000", contextLabel: "a farewell gift for your boss", budgetMax: 1000 },
    { query: "Valentine's day personalized caricature for couple under 1200", contextLabel: "a Valentine's couple caricature", budgetMax: 1200 },
    { query: "Customized gift for 10 year old boy under 1200", contextLabel: "a 10-year-old boy's gift", budgetMax: 1200 },
    { query: "Photo lamp for friend's anniversary under 1500", contextLabel: "a friend's anniversary lamp", budgetMax: 1500 },
    { query: "Affordable photo gift for colleague under 900", contextLabel: "an affordable colleague gift", budgetMax: 900 },
    { query: "Engraved acrylic lamp for couple anniversary under 1500", contextLabel: "an engraved couple anniversary lamp", budgetMax: 1500 },
    { query: "HD UV color print lamp for birthday under 1500", contextLabel: "a colorful UV-print birthday lamp", budgetMax: 1500 },
    { query: "Family photo frame set for home wall under 2500", contextLabel: "a family wall frame set", budgetMax: 2500 },
    { query: "Rakhi personalized lamp for sister under 1200", contextLabel: "a Rakhi lamp for your sister", budgetMax: 1200 },
    { query: "Travel wallet and passport gift set for wife under 1800", contextLabel: "a personalized travel set for your wife", budgetMax: 1800 },
    { query: "Custom caricature for couple without light under 900", contextLabel: "a couple caricature without light", budgetMax: 900 },
  ];

  for (const s of extraDirectSpecs) {
    const ex = makeDirectRecommendationScenario(retrieve, s);
    if (ex) train.push(ex);
  }

  return { train, evalSet };
}

function verifyDataset(name, rows) {
  let validJson = 0;
  let validIds = 0;
  let totalRecs = 0;
  const categories = {};
  for (const r of rows) {
    categories[r.category] = (categories[r.category] || 0) + 1;
    const last = r.messages[r.messages.length - 1];
    const parsed = JSON.parse(last.content);
    if (parsed && parsed.action && typeof parsed.message === "string") validJson++;
    const allowed = new Set(r.allowed_ids);
    for (const rec of parsed.recommendations || []) {
      totalRecs++;
      if (allowed.has(rec.product_id)) validIds++;
    }
  }
  if (validJson !== rows.length) throw new Error(`${name}: JSON mismatch ${validJson}/${rows.length}`);
  if (validIds !== totalRecs) throw new Error(`${name}: ID grounding mismatch ${validIds}/${totalRecs}`);
  return { count: rows.length, validJson, totalRecs, validIds, categories };
}

function main() {
  mkdirSync(DATA_DIR, { recursive: true });
  const offers = loadOffers();
  const retrieve = buildRetriever(offers);
  const { train, evalSet } = buildAllScenarios(retrieve);

  // Check zero prompt leakage
  const trainQueries = new Set(train.map((r) => r.query.toLowerCase()));
  const leaks = evalSet.filter((r) => trainQueries.has(r.query.toLowerCase()));
  if (leaks.length > 0) throw new Error(`Prompt leakage detected: ${leaks.map((l) => l.query).join(", ")}`);

  const trainStats = verifyDataset("train", train);
  const evalStats = verifyDataset("eval", evalSet);

  // Write clean SFT chat JSONL (messages only) + full eval metadata JSONL
  writeFileSync(
    join(DATA_DIR, "train.jsonl"),
    train.map((r) => JSON.stringify({ messages: r.messages })).join("\n") + "\n",
    "utf-8"
  );
  writeFileSync(
    join(DATA_DIR, "eval.jsonl"),
    evalSet.map((r) => JSON.stringify(r)).join("\n") + "\n",
    "utf-8"
  );
  writeFileSync(
    join(DATA_DIR, "dataset_stats.json"),
    JSON.stringify({ builtAt: new Date().toISOString(), cleanCatalogCount: offers.length, train: trainStats, eval: evalStats }, null, 2),
    "utf-8"
  );

  console.log("Dataset built and verified!");
  console.log("Train:", JSON.stringify(trainStats));
  console.log("Eval :", JSON.stringify(evalStats));
}

main();
