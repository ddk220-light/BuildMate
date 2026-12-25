import { Hono } from "hono";
import { cors } from "hono/cors";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

interface ZociOption {
  name: string;
  values: string[];
}

interface ZociGiftSignals {
  product_kind: string;
  requires_photo: boolean;
  photo_count_hints: number[];
  requires_text_or_engraving: boolean;
  dimensions_hint: string | null;
  lead_time_hint: string | null;
  occasions: string[];
}

interface ZociOffer {
  product_id: string;
  title: string;
  url: string;
  currency: string;
  price_min: number;
  price_max: number;
  available: boolean;
  variant_count: number;
  options: ZociOption[];
  tags: string[];
  image_url: string | null;
  description_text: string;
  vertical_signals: ZociGiftSignals;
}

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

type AdvisorAction = "clarify" | "recommend" | "answer_policy" | "no_match";

interface ModelRecommendation {
  product_id: string;
  why_it_fits: string;
  customization_needed: string;
  variant_tip?: string | null;
}

interface ModelAdvisorOutput {
  action: AdvisorAction;
  message: string;
  clarifying_question?: string | null;
  quick_replies?: string[];
  recommendations?: ModelRecommendation[];
}

interface KnowledgeCard {
  id: string;
  topic: string;
  keywords: string[];
  fact: string;
}

const ZOCI_KNOWLEDGE_CARDS: KnowledgeCard[] = [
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

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "for", "to", "of", "in", "on", "at", "by", "with",
  "and", "or", "but", "my", "me", "i", "you", "your", "we", "our", "can", "do", "does", "have", "has",
  "want", "need", "looking", "buy", "get", "give", "gift", "gifts", "zoci", "voci", "please", "some",
  "good", "best", "nice", "something", "item", "items", "product", "products", "under", "below", "above",
  "around", "budget", "rs", "inr", "rupees", "price", "cost", "show", "suggest", "recommend",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9₹]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

let cachedOffers: ZociOffer[] | null = null;
let offerByIdMap: Map<string, ZociOffer> | null = null;
let idfMap: Map<string, number> | null = null;
let docTermFreqs: Map<string, Map<string, number>> | null = null;

function loadOffers(): ZociOffer[] {
  if (cachedOffers) return cachedOffers;
  const candidates = [
    resolve(process.cwd(), "data", "offers.json"),
    resolve(process.cwd(), "apps", "zocivoci-advisor", "data", "offers.json"),
  ];
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error(`Catalog file not found. Checked: ${candidates.join(", ")}`);
  const offers = JSON.parse(readFileSync(found, "utf-8")) as ZociOffer[];
  cachedOffers = offers;
  offerByIdMap = new Map(offers.map((o) => [o.product_id, o]));

  const df = new Map<string, number>();
  const tfs = new Map<string, Map<string, number>>();
  for (const offer of offers) {
    const optText = offer.options.map((o) => `${o.name} ${o.values.join(" ")}`).join(" ");
    const docText = [
      offer.title,
      offer.title,
      offer.vertical_signals.product_kind.replace(/_/g, " "),
      offer.vertical_signals.occasions.join(" "),
      optText,
      offer.tags.join(" "),
      offer.description_text.slice(0, 450),
    ].join(" ");
    const tf = new Map<string, number>();
    for (const tok of tokenize(docText)) tf.set(tok, (tf.get(tok) || 0) + 1);
    tfs.set(offer.product_id, tf);
    for (const tok of tf.keys()) df.set(tok, (df.get(tok) || 0) + 1);
  }
  const N = offers.length;
  const idf = new Map<string, number>();
  for (const [tok, freq] of df.entries()) {
    idf.set(tok, Math.log(1 + (N - freq + 0.5) / (freq + 0.5)));
  }
  idfMap = idf;
  docTermFreqs = tfs;
  return offers;
}

function retrieve(query: string, limit = 8) {
  const offers = loadOffers();
  const q = query.toLowerCase();

  let budgetMax: number | null = null;
  let budgetMin: number | null = null;
  const underMatch = q.match(/(?:under|below|less than|upto|up to|max|within|budget(?:\s*of|\s*is)?)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]{2,5})/i);
  if (underMatch) budgetMax = Number(underMatch[1].replace(/,/g, ""));
  const rangeMatch = q.match(/(?:₹|rs\.?|inr)?\s*(\d[\d,]{2,5})\s*(?:-|to)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]{2,5})/i);
  if (rangeMatch) {
    budgetMin = Number(rangeMatch[1].replace(/,/g, ""));
    budgetMax = Number(rangeMatch[2].replace(/,/g, ""));
  }
  const aroundMatch = !budgetMax && q.match(/(?:around|about|approx|~)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]{2,5})/i);
  if (aroundMatch) budgetMax = Math.round(Number(aroundMatch[1].replace(/,/g, "")) * 1.15);

  let productKind: string | null = null;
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
  const scored: Array<{ offer: ZociOffer; score: number }> = [];
  for (const offer of offers) {
    if (!offer.available) continue;
    const tf = docTermFreqs?.get(offer.product_id);
    let score = 0;
    if (tf && idfMap) {
      for (const tok of qTokens) {
        const count = tf.get(tok) || 0;
        if (count > 0) score += (idfMap.get(tok) || 1) * ((count * 2.2) / (count + 1.2));
      }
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
    const inBudget = scored.filter((s) => s.offer.price_min <= budgetMax! && s.score > 0);
    if (inBudget.length >= 3) candidates = inBudget.slice(0, limit).map((s) => s.offer);
  }

  const matchedCards = ZOCI_KNOWLEDGE_CARDS.filter((c) => c.keywords.some((kw) => q.includes(kw)));
  const knowledge =
    matchedCards.length > 0
      ? matchedCards.slice(0, 4)
      : [ZOCI_KNOWLEDGE_CARDS[0], ZOCI_KNOWLEDGE_CARDS[3], ZOCI_KNOWLEDGE_CARDS[4]];

  return { candidates, knowledge, budgetMax, productKind };
}

function formatContext(candidates: ZociOffer[], knowledge: KnowledgeCard[]): string {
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

function extractJsonObject(raw: string): ModelAdvisorOutput | null {
  if (!raw) return null;
  let cleaned = raw.trim().replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();

  // Balanced-brace scanner: extract the first complete top-level JSON object
  const start = cleaned.indexOf("{");
  if (start === -1) return null;
  let depth = 0;
  let inStr = false;
  let escaped = false;
  for (let i = start; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inStr) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        try {
          const parsed = JSON.parse(cleaned.slice(start, i + 1));
          if (
            parsed &&
            typeof parsed.message === "string" &&
            ["clarify", "recommend", "answer_policy", "no_match"].includes(parsed.action)
          ) {
            return parsed as ModelAdvisorOutput;
          }
        } catch {
          return null;
        }
        break;
      }
    }
  }
  return null;
}

async function fetchUcpEnrichment(productId: string, profileUrl: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch("https://zocivoci.com/api/ucp/mcp", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "User-Agent": "ZociVoci-GiftAdvisor/1.0",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: {
          name: "get_product",
          arguments: {
            meta: { "ucp-agent": { profile: profileUrl } },
            catalog: { id: `gid://shopify/Product/${productId}` },
          },
        },
      }),
    });
    if (!res.ok) return null;
    const rpc = (await res.json()) as any;
    const structured =
      rpc?.result?.structuredContent ||
      (rpc?.result?.content?.[0]?.text ? JSON.parse(rpc.result.content[0].text) : null);
    const prod = structured?.product;
    if (!prod) return null;
    const firstAvail = (prod.variants || []).find((v: any) => v.availability?.available) || prod.variants?.[0];
    return {
      checkoutUrl: firstAvail?.checkout_url || null,
      available: typeof firstAvail?.availability?.available === "boolean" ? firstAvail.availability.available : null,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function getLlmConfig() {
  const baseUrl = (process.env.LLM_BASE_URL || "http://127.0.0.1:11434/v1").replace(/\/+$/, "");
  const apiKey = process.env.LLM_API_KEY || "";
  const model = process.env.LLM_MODEL || "zocivoci-advisor";
  return { baseUrl, apiKey, model };
}

function resolveUcpProfile(reqOrigin: string): string {
  if (process.env.UCP_AGENT_PROFILE) return process.env.UCP_AGENT_PROFILE;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/.well-known/ucp`;
  }
  if (reqOrigin.startsWith("https://")) {
    return `${reqOrigin}/.well-known/ucp`;
  }
  return "https://gist.githack.com/ddk220-light/c2132cd71dd8f9bf63b3f5d4e48d7d70/raw/ucp-agent-profile.json";
}

const app = new Hono().basePath("/api");
app.use("*", cors());

app.get("/health", (c) => {
  const offers = loadOffers();
  const cfg = getLlmConfig();
  return c.json({
    ok: true,
    store: "Zoci Voci",
    catalog_count: offers.length,
    model: cfg.model,
    llm_configured: Boolean(process.env.LLM_BASE_URL),
    timestamp: new Date().toISOString(),
  });
});

app.get("/zocivoci/status", (c) => {
  const offers = loadOffers();
  const cfg = getLlmConfig();
  return c.json({
    store: "Zoci Voci",
    domain: "zocivoci.com",
    catalog_count: offers.length,
    default_model: cfg.model,
    llm_configured: Boolean(process.env.LLM_BASE_URL),
    hosting: cfg.baseUrl.includes("modal.run") ? "Modal Serverless L4 GPU" : "OpenAI-Compatible Endpoint",
  });
});

app.post("/zocivoci/chat", async (c) => {
  const started = Date.now();
  try {
    const body = await c.req.json<{
      messages?: ChatTurn[];
      message?: string;
      useLiveUcp?: boolean;
    }>();

    const messages: ChatTurn[] =
      Array.isArray(body.messages) && body.messages.length > 0
        ? body.messages
        : body.message
          ? [{ role: "user", content: body.message }]
          : [];

    if (messages.length === 0) {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Provide messages or message" } }, 400);
    }

    const cfg = getLlmConfig();
    const userTurns = messages.filter((m) => m.role === "user").map((m) => m.content);
    const retrievalQuery = userTurns.slice(-3).join(" ");
    const { candidates, knowledge, budgetMax, productKind } = retrieve(retrievalQuery, 8);
    const contextBlock = formatContext(candidates, knowledge);

    const chatMessages = [
      { role: "system", content: ZOCI_SYSTEM_PROMPT },
      ...messages.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
      {
        role: "user",
        content: `${contextBlock}\n\nSHOPPER MESSAGE:\n${userTurns[userTurns.length - 1] || ""}`,
      },
    ];

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (cfg.apiKey) headers["Authorization"] = `Bearer ${cfg.apiKey}`;

    const reqBody = JSON.stringify({
      model: cfg.model,
      temperature: 0.2,
      max_tokens: 650,
      stop: ["<|im_end|>", "<|im_start|>"],
      messages: chatMessages,
    });

    let llmRes: Response | null = null;
    for (let attempt = 0; attempt < 4; attempt++) {
      llmRes = await fetch(`${cfg.baseUrl}/chat/completions`, {
        method: "POST",
        headers,
        body: reqBody,
      });
      if (llmRes.status !== 503) break;
      await new Promise((r) => setTimeout(r, 2500));
    }

    if (!llmRes || !llmRes.ok) {
      const errText = llmRes ? await llmRes.text() : "No response";
      return c.json(
        {
          error: {
            code: "LLM_UPSTREAM_ERROR",
            message: `Model endpoint returned HTTP ${llmRes?.status ?? 0}: ${errText.slice(0, 260)}`,
          },
        },
        502
      );
    }

    const llmJson = (await llmRes.json()) as any;
    const rawContent =
      llmJson?.choices?.[0]?.message?.content ||
      llmJson?.choices?.[0]?.message?.reasoning_content ||
      "";
    const parsed = extractJsonObject(rawContent);

    const allowedIds = new Set(candidates.map((x) => x.product_id));
    const hallucinatedDropped: string[] = [];
    const hydrated: any[] = [];

    if (parsed && Array.isArray(parsed.recommendations)) {
      const seen = new Set<string>();
      for (const rec of parsed.recommendations) {
        const pid = String(rec.product_id || "").trim();
        if (!pid || seen.has(pid)) continue;
        if (!allowedIds.has(pid)) {
          hallucinatedDropped.push(pid);
          continue;
        }
        const offer = offerByIdMap?.get(pid);
        if (!offer) {
          hallucinatedDropped.push(pid);
          continue;
        }
        seen.add(pid);
        hydrated.push({
          product_id: offer.product_id,
          title: offer.title,
          url: offer.url,
          checkout_url: null,
          image_url: offer.image_url,
          currency: offer.currency,
          price_min: offer.price_min,
          price_max: offer.price_max,
          available: offer.available,
          product_kind: offer.vertical_signals.product_kind,
          options: offer.options.filter((o) => o.name !== "Title"),
          variant_count: offer.variant_count,
          why_it_fits: rec.why_it_fits || "",
          customization_needed: rec.customization_needed || "Personalization details on product page",
          variant_tip: rec.variant_tip || null,
        });
      }
    }

    let ucpEnriched = false;
    if (body.useLiveUcp && hydrated.length > 0) {
      const origin = new URL(c.req.url).origin;
      const profileUrl = resolveUcpProfile(origin);
      const enrichments = await Promise.all(
        hydrated.map((h) => fetchUcpEnrichment(h.product_id, profileUrl))
      );
      for (let i = 0; i < hydrated.length; i++) {
        const enr = enrichments[i];
        if (enr) {
          ucpEnriched = true;
          hydrated[i].checkout_url = enr.checkoutUrl;
          if (enr.available !== null) hydrated[i].available = enr.available;
        }
      }
    }

    return c.json({
      action: parsed?.action || "recommend",
      message:
        parsed?.message ||
        rawContent.trim() ||
        "Could you tell me who the gift is for and your budget?",
      clarifying_question: parsed?.clarifying_question || null,
      quick_replies: Array.isArray(parsed?.quick_replies) ? parsed!.quick_replies.slice(0, 4) : [],
      recommendations: hydrated.slice(0, 3),
      meta: {
        model: cfg.model,
        latency_ms: Date.now() - started,
        candidate_count: candidates.length,
        retrieved_ids: candidates.map((x) => x.product_id),
        hallucinated_ids_dropped: hallucinatedDropped,
        ucp_enriched: ucpEnriched,
        parsed_budget_max: budgetMax,
        parsed_kind: productKind,
        raw_valid_json: Boolean(parsed),
      },
    });
  } catch (err) {
    console.error("Zoci Voci API error:", err);
    return c.json(
      {
        error: {
          code: "ADVISOR_ERROR",
          message: err instanceof Error ? err.message : "Advisor failed to respond",
        },
      },
      500
    );
  }
});

export default { fetch: app.fetch };
