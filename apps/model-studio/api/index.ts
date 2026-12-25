import { Hono } from "hono";
import { cors } from "hono/cors";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { guardWidgetTurn, logAnalytics, type AnalyticsCtx } from "./_lib/analytics.js";
import analyticsRoutes from "./_lib/analyticsRoutes.js";
import giftRoutes from "./_lib/giftRoutes.js";

const STORE_SLUGS = ["zocivoci", "lemonade", "confetti", "robocraze", "pimoroni"] as const;
const GIFT_STORE_SET = new Set(["zocivoci", "lemonade", "confetti"]);
type StoreSlug = (typeof STORE_SLUGS)[number];

interface StoreMeta {
  slug: StoreSlug;
  name: string;
  domain: string;
  vertical: "gifts" | "electronics";
  currency: string;
  currency_symbol: string;
  accent: string;
  tagline: string;
  adapter_name: string;
  base_model: string;
  connector: string;
  ingested_at: string;
  raw_products_fetched: number;
  clean_offers_count: number;
  in_stock_count: number;
  knowledge_docs_count: number;
  price_range: { min: number; max: number };
  by_product_kind: Record<string, number>;
}

interface Offer {
  product_id: string;
  title: string;
  url: string;
  vendor: string;
  currency: string;
  price_min: number;
  price_max: number;
  available: boolean;
  variant_count: number;
  options: { name: string; values: string[] }[];
  tags: string[];
  image_url: string | null;
  description_text: string;
  enriched: Record<string, any>;
}

interface KnowledgeDoc {
  id: string;
  topic: string;
  source: string;
  source_url?: string;
  filename?: string | null;
  content: string;
  author?: string;
  created_at?: string;
  is_custom?: boolean;
  is_override?: boolean;
}

interface ActivityEntry {
  id: string;
  ts: string;
  type: string;
  summary: string;
  actor: string;
}

interface ModelChatStats {
  chats: number;
  turns: number;
  prompt_tokens: number;
  completion_tokens: number;
  last_chat_at: string | null;
}

interface ChatStats extends ModelChatStats {
  by_model: Record<string, ModelChatStats>;
}

interface LinkedSource {
  id: string;
  url: string;
  kind: "google_doc" | "google_sheet" | "google_slides" | "drive_folder" | "web_link";
  title: string;
  status: "synced" | "error" | "needs_api_key";
  error?: string | null;
  doc_ids: string[];
  catalog_like?: boolean;
  last_synced_at: string | null;
}

interface GoldenItem {
  id: string;
  category: string;
  query: string;
  expected_action: string;
  expected_message: string;
  expected_recommendations: any[];
  notes?: string;
  author?: string;
  updated_at?: string;
}

interface BrowseRow {
  id: string;
  split: "train" | "eval";
  category: string;
  query: string;
  budget_max: number | null;
  expected_action: string;
  expected_message: string;
  expected_recommendations: any[];
}

interface StoreStateOverlay {
  slug: string;
  product_edits: Record<string, any>;
  custom_docs: KnowledgeDoc[];
  golden_edits: Record<string, any>;
  golden_added: GoldenItem[];
  dataset_edits: Record<string, any>;
  generation_guidance: string;
  training_requests: any[];
  promoted_model: string;
  gift_model?: string;
  models_registry: { id: string; label: string; kind: string }[];
  activity: ActivityEntry[];
  chat_stats: ChatStats;
  linked_sources: LinkedSource[];
  updated_at?: string;
}

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

const dataCache = new Map<string, any>();

function loadStoreFile<T>(slug: string, filename: string, fallback: T): T {
  const key = `${slug}:${filename}`;
  if (dataCache.has(key)) return dataCache.get(key) as T;
  const candidates = [
    resolve(process.cwd(), "data", slug, filename),
    resolve(process.cwd(), "apps", "model-studio", "data", slug, filename),
  ];
  const found = candidates.find((p) => existsSync(p));
  if (!found) return fallback;
  const parsed = JSON.parse(readFileSync(found, "utf-8")) as T;
  dataCache.set(key, parsed);
  return parsed;
}

function isValidStore(slug: string): slug is StoreSlug {
  return (STORE_SLUGS as readonly string[]).includes(slug);
}

// --- Modal State Persistence Client ---
function getStateConfig() {
  const baseUrl = (process.env.STATE_BASE_URL || "").replace(/\/+$/, "");
  const apiKey = process.env.STATE_API_KEY || "";
  return { baseUrl, apiKey, enabled: Boolean(baseUrl) };
}

function emptyChatStats(): ChatStats {
  return {
    chats: 0,
    turns: 0,
    prompt_tokens: 0,
    completion_tokens: 0,
    last_chat_at: null,
    by_model: {},
  };
}

function defaultOverlay(slug: string): StoreStateOverlay {
  const isGift = GIFT_STORE_SET.has(slug);
  const registry = [
    { id: "base", label: "Untuned Base (Qwen3-4B-Instruct-2507)", kind: "base" },
    { id: `${slug}-v1`, label: `${slug}-v1 (RTX 5090 BF16 LoRA)`, kind: "lora" },
  ];
  if (isGift) {
    registry.push({ id: "gift-skill-v1", label: "gift-skill-v1 (shared Gift Builder LoRA)", kind: "gift_lora" });
  }
  return {
    slug,
    product_edits: {},
    custom_docs: [],
    golden_edits: {},
    golden_added: [],
    dataset_edits: {},
    generation_guidance: "",
    training_requests: [],
    promoted_model: `${slug}-v1`,
    ...(isGift ? { gift_model: "gift-skill-v1" } : {}),
    models_registry: registry,
    activity: [],
    chat_stats: emptyChatStats(),
    linked_sources: [],
  };
}

function normalizeOverlay(slug: string, raw: Partial<StoreStateOverlay> | null | undefined): StoreStateOverlay {
  const base = defaultOverlay(slug);
  if (!raw || typeof raw !== "object") return base;
  const cs = raw.chat_stats;
  const registry = Array.isArray(raw.models_registry) && raw.models_registry.length > 0 ? raw.models_registry.slice() : base.models_registry.slice();
  if (GIFT_STORE_SET.has(slug) && !registry.some((m) => m.id === "gift-skill-v1")) {
    registry.push({ id: "gift-skill-v1", label: "gift-skill-v1 (shared Gift Builder LoRA)", kind: "gift_lora" });
  }
  return {
    ...base,
    ...raw,
    product_edits: raw.product_edits || {},
    custom_docs: Array.isArray(raw.custom_docs) ? raw.custom_docs : [],
    golden_edits: raw.golden_edits || {},
    golden_added: Array.isArray(raw.golden_added) ? raw.golden_added : [],
    dataset_edits: raw.dataset_edits || {},
    training_requests: Array.isArray(raw.training_requests) ? raw.training_requests : [],
    models_registry: registry,
    ...(GIFT_STORE_SET.has(slug) ? { gift_model: raw.gift_model || "gift-skill-v1" } : {}),
    activity: Array.isArray(raw.activity) ? raw.activity : [],
    chat_stats: {
      chats: Number(cs?.chats || 0),
      turns: Number(cs?.turns || 0),
      prompt_tokens: Number(cs?.prompt_tokens || 0),
      completion_tokens: Number(cs?.completion_tokens || 0),
      last_chat_at: cs?.last_chat_at || null,
      by_model: cs?.by_model && typeof cs.by_model === "object" ? cs.by_model : {},
    },
    linked_sources: Array.isArray(raw.linked_sources) ? raw.linked_sources : [],
  };
}

async function fetchState(slug: string): Promise<StoreStateOverlay> {
  const cfg = getStateConfig();
  if (!cfg.enabled) return defaultOverlay(slug);
  try {
    const res = await fetch(`${cfg.baseUrl}/state/${slug}`, {
      headers: cfg.apiKey ? { "X-State-Key": cfg.apiKey } : {},
    });
    if (!res.ok) return defaultOverlay(slug);
    return normalizeOverlay(slug, (await res.json()) as Partial<StoreStateOverlay>);
  } catch {
    return defaultOverlay(slug);
  }
}

async function postState(slug: string, path: string, body: any, method: "POST" | "DELETE" = "POST") {
  const cfg = getStateConfig();
  if (!cfg.enabled) {
    throw new Error("STATE_BASE_URL not configured — persistence unavailable");
  }
  const res = await fetch(`${cfg.baseUrl}/state/${slug}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(cfg.apiKey ? { "X-State-Key": cfg.apiKey } : {}),
    },
    ...(method === "POST" ? { body: JSON.stringify(body) } : {}),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`State API HTTP ${res.status}: ${txt.slice(0, 200)}`);
  }
  return res.json();
}

// --- Shared Retrieval & Prompt Contract (exact parity with training) ---
const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "for", "to", "of", "in", "on", "at", "by", "with",
  "and", "or", "but", "my", "me", "i", "you", "your", "we", "our", "can", "do", "does", "have", "has",
  "want", "need", "looking", "buy", "get", "give", "gift", "gifts", "please", "some", "good", "best",
  "nice", "something", "item", "items", "product", "products", "under", "below", "above", "around",
  "budget", "rs", "inr", "gbp", "pounds", "rupees", "price", "cost", "show", "suggest", "recommend",
  "what", "which", "how", "any", "from", "this", "that", "here", "there", "will", "would", "could",
]);

function tokenize(text: string): string[] {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9₹£ωΩ]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

function buildSystemPrompt(meta: StoreMeta): string {
  const isElec = meta.vertical === "electronics";
  const roleDesc = isElec
    ? `a precise, practical maker-electronics shopping advisor for ${meta.name} (${meta.domain})`
    : `a warm, concise, honest personalized-gifting advisor for ${meta.name} (${meta.domain})`;
  const detailHint = isElec
    ? "electrical specs, resistor sizing (Ohm's law), voltage compatibility, tie-points, or jumper pin gender (M-M / M-F / F-F)"
    : "real customization rules (photos needed, names/dates/monograms, character limits, variant options, or delivery lead times)";
  const refusedExamples = isElec
    ? "fresh flowers, cakes, personalized photo lamps, clothing, or impossible prices"
    : "breadboards, resistors, Arduino electronics, fresh flowers, cakes, or impossible prices";

  return `You are the ${meta.name} AI Shopping Advisor — ${roleDesc}.
You help shoppers choose items strictly from the ${meta.name} CANDIDATE PRODUCTS and STORE POLICIES provided in each turn.

Rules:
1. NEVER invent products, product_ids, prices, variants, or shipping guarantees not supported by the supplied CANDIDATE PRODUCTS and STORE POLICIES.
2. Every recommendation MUST use an exact product_id from CANDIDATE PRODUCTS.
3. Follow the fast 3-option contract:
   - If the shopper's request is too vague to pick well, use action "clarify" and ask ONE helpful clarifying question with 3–4 short quick_replies.
   - If the shopper asks a store policy, shipping, return, customization, or technical how-to question without asking for picks, use action "answer_policy" (optionally include 0–1 example product only if helpful).
   - If the shopper asks for something ${meta.name} does not sell (e.g., ${refusedExamples}) or an impossible budget/delivery constraint, use action "no_match", explain honestly, and suggest realistic alternatives.
   - Otherwise, use action "recommend" and pick up to 3 best-fitting distinct products from CANDIDATE PRODUCTS, strictly respecting budget and requested features.
4. Highlight ${detailHint} accurately using the store currency (${meta.currency_symbol}).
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

function getMergedOffers(slug: StoreSlug, state: StoreStateOverlay): Offer[] {
  const base = loadStoreFile<Offer[]>(slug, "offers.json", []);
  if (!state.product_edits || Object.keys(state.product_edits).length === 0) return base;
  return base.map((o) => {
    const edit = state.product_edits[o.product_id];
    if (!edit) return o;
    const hasTitle = typeof edit.title === "string" && edit.title.trim().length > 0;
    const hasDesc = typeof edit.description_text === "string";
    const enriched: Record<string, any> = {
      ...o.enriched,
      ...(edit.enriched_patch || {}),
    };
    if (edit.custom_notes !== undefined && edit.custom_notes !== null) {
      if (String(edit.custom_notes).trim()) enriched.custom_notes = String(edit.custom_notes);
      else delete enriched.custom_notes;
    }
    return {
      ...o,
      title: hasTitle ? edit.title : o.title,
      description_text: hasDesc ? edit.description_text : o.description_text,
      enriched,
    };
  });
}

function getMergedDocs(slug: StoreSlug, state: StoreStateOverlay): KnowledgeDoc[] {
  const base = loadStoreFile<KnowledgeDoc[]>(slug, "knowledge_docs.json", []);
  const baseIds = new Set(base.map((d) => d.id));
  const custom = (state.custom_docs || []).map((d) => ({
    ...d,
    is_custom: true,
    is_override: baseIds.has(d.id),
  }));
  const customIds = new Set(custom.map((d) => d.id));
  const remainingBase = base.filter((d) => !customIds.has(d.id)).map((d) => ({
    ...d,
    is_custom: false,
    is_override: false,
  }));
  return [...custom, ...remainingBase];
}

function retrieveForStore(query: string, offers: Offer[], docs: KnowledgeDoc[], meta: StoreMeta, limit = 8) {
  const q = query.toLowerCase();
  const isElec = meta.vertical === "electronics";
  let budgetMax: number | null = null;
  const underMatch = q.match(/(?:under|below|less than|upto|up to|max|within|budget(?:\s*of|\s*is)?)\s*(?:₹|£|rs\.?|inr|gbp)?\s*(\d[\d,]*(?:\.\d{1,2})?)/i);
  if (underMatch) budgetMax = Number(underMatch[1].replace(/,/g, ""));
  else {
    const aroundMatch = q.match(/(?:around|about|approx|~)\s*(?:₹|£|rs\.?|inr|gbp)?\s*(\d[\d,]*(?:\.\d{1,2})?)/i);
    if (aroundMatch) budgetMax = Number((Number(aroundMatch[1].replace(/,/g, "")) * 1.15).toFixed(2));
  }

  let productKind: string | null = null;
  if (isElec) {
    if (/\b(breadboard|solderless)\b/i.test(q)) productKind = "breadboard";
    else if (/\b(ws2812|neopixel|dotstar|led|leds|7[\s-]*segment|matrix)\b/i.test(q)) productKind = "led";
    else if (/\b(resistor|resistors|potentiometer|ohm|ω)\b/i.test(q)) productKind = "resistor";
    else if (/\b(jumper|jumpers|dupont|hook[\s-]*up|wire|wires|alligator)\b/i.test(q)) productKind = "jumper_wire";
    else if (/\b(starter\s*kit|kit|assortment)\b/i.test(q)) productKind = "kit_assortment";
  } else {
    if (/\b(lamp|lamps|night\s*light|led\s*lamp)\b/i.test(q)) productKind = "lamp";
    else if (/\b(caricature|caricatures|bobblehead)\b/i.test(q)) productKind = "caricature";
    else if (/\b(name\s*plate|nameplate)\b/i.test(q)) productKind = "nameplate";
    else if (/\b(embosser|embossers)\b/i.test(q)) productKind = "embosser";
    else if (/\b(stamp|stamps|wax\s*seal|seal)\b/i.test(q)) productKind = "stamp_seal";
    else if (/\b(hamper|gift\s*box|box|combo)\b/i.test(q)) productKind = "gift_box";
    else if (/\b(frame|frames|collage|canvas)\b/i.test(q)) productKind = "frame_wall_decor";
    else if (/\b(diary|diaries|notebook|journal|stationery)\b/i.test(q)) productKind = "stationery";
    else if (/\b(mug|bottle|tumbler|glass|coaster|chopstick)\b/i.test(q)) productKind = "drinkware_tableware";
    else if (/\b(clock|clocks)\b/i.test(q)) productKind = "clock";
  }

  const qTokens = tokenize(query);
  const scored = offers
    .filter((o) => o.available)
    .map((offer) => {
      const enr = offer.enriched || {};
      const hay = `${offer.title} ${offer.title} ${enr.product_kind || ""} ${(enr.occasions || []).join(" ")} ${enr.spec_summary || ""} ${enr.customization_summary || ""} ${enr.custom_notes || ""} ${(offer.options || []).map((x) => `${x.name} ${x.values.join(" ")}`).join(" ")} ${offer.description_text.slice(0, 350)}`.toLowerCase();
      let score = 0;
      for (const tok of qTokens) {
        if (hay.includes(tok)) score += offer.title.toLowerCase().includes(tok) ? 3.0 : 1.2;
      }
      if (productKind && enr.product_kind === productKind) score += 4.5;
      if (/bluetooth|bt\s*speaker|speaker/.test(q) && /bt speaker|bluetooth|speaker/.test(hay)) score += 6;
      if (/rgb/.test(q) && /rgb|neopixel|ws2812/.test(hay)) score += 4.5;
      if (/engrav/.test(q) && /engrav/.test(hay)) score += 4.5;
      if (/uv\s*print/.test(q) && /uv print/.test(hay)) score += 4.5;
      if (budgetMax !== null) score += offer.price_min <= budgetMax ? 2.5 : -9.0;
      return { offer, score };
    })
    .sort((a, b) => b.score - a.score || a.offer.price_min - b.offer.price_min);

  let candidates = scored.slice(0, limit).map((x) => x.offer);
  if (budgetMax !== null) {
    const inBudget = scored.filter((x) => x.offer.price_min <= budgetMax! && x.score > 0);
    if (inBudget.length >= 1) candidates = inBudget.slice(0, limit).map((x) => x.offer);
  }

  const scoredDocs = docs
    .map((d) => {
      const hay = `${d.topic} ${d.content}`.toLowerCase();
      let s = d.is_custom || ["user_upload", "user_note", "google_doc", "google_sheet", "google_slides", "web_link"].includes(d.source) ? 1.5 : 0; // slight boost to owner/linked docs
      for (const tok of qTokens) if (hay.includes(tok)) s += 1;
      if (/ship|deliver|return|refund|policy|fee|24/.test(q) && /ship|return|policy|warranty|24|fee/.test(hay)) s += 3;
      if (/resistor|ohm|volt|led|3\.3|5v|breadboard|jumper/.test(q) && /ohm|resistor|breadboard|jumper/.test(hay)) s += 3;
      if (/remote|rgb|engrav|uv|emboss|char|photo|custom/.test(q) && /remote|engrav|emboss|photo|custom/.test(hay)) s += 3;
      return { d, s };
    })
    .sort((a, b) => b.s - a.s);

  return {
    candidates,
    docs: scoredDocs.slice(0, 4).map((x) => x.d),
    budgetMax,
    productKind,
  };
}

function extractJsonObject(raw: string): any | null {
  if (!raw) return null;
  let s = raw.trim().replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  s = s.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  const start = s.indexOf("{");
  if (start === -1) return null;
  let depth = 0;
  let inStr = false;
  let escaped = false;
  for (let i = start; i < s.length; i++) {
    const ch = s[i];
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
          const obj = JSON.parse(s.slice(start, i + 1));
          if (obj && typeof obj.message === "string" && ["clarify", "recommend", "answer_policy", "no_match"].includes(obj.action)) {
            return obj;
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

async function fetchUcpEnrichment(domain: string, productId: string, profileUrl: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(`https://${domain}/api/ucp/mcp`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "User-Agent": "BuildMate-ModelStudio/1.0",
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

const MAX_CSV_BYTES = 4 * 1024 * 1024;
const MAX_DOC_CHARS = 25000;
const CATALOG_CSV_COLUMNS = [
  "product_id",
  "title",
  "url",
  "price_min",
  "price_max",
  "currency",
  "available",
  "product_kind",
  "options",
  "tags",
  "customization_or_spec_summary",
  "custom_notes",
  "description_text",
] as const;
const DOCS_CSV_COLUMNS = ["id", "topic", "source", "source_url", "content"] as const;
const PRIVATE_LINK_ERROR =
  "This file isn’t public. In Google Drive set Share → General access → ‘Anyone with the link’ (Viewer), then retry.";

class LinkAccessError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

function flatCsvField(val: unknown): string {
  return String(val ?? "")
    .replace(/\r\n|\r|\n/g, " ")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function csvEscape(val: unknown): string {
  const s = String(val ?? "");
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function rowsToCsv(headers: readonly string[], rows: Record<string, unknown>[]): string {
  const lines = [headers.map(csvEscape).join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => csvEscape(row[h])).join(","));
  }
  return `\uFEFF${lines.join("\n")}`;
}

function parseCsv(input: string): { headers: string[]; rows: Record<string, string>[] } {
  const text = input.replace(/^\uFEFF/, "");
  const records: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((cell) => cell.length > 0)) records.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  row.push(field);
  if (row.some((cell) => cell.length > 0)) records.push(row);

  if (records.length === 0) return { headers: [], rows: [] };
  const headers = records[0].map((h) => h.trim());
  const rows: Record<string, string>[] = [];
  for (let r = 1; r < records.length; r++) {
    const vals = records[r];
    const obj: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      if (!headers[c]) continue;
      obj[headers[c]] = vals[c] ?? "";
    }
    rows.push(obj);
  }
  return { headers, rows };
}

function detectLinkTarget(rawUrl: string): {
  kind: LinkedSource["kind"];
  fileId?: string;
  gid?: string | null;
  exportUrl?: string;
} {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new LinkAccessError("Please enter a valid http:// or https:// URL.", 400);
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new LinkAccessError("Only http:// and https:// URLs are supported.", 400);
  }
  const href = parsed.toString();

  const docMatch = href.match(/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/i);
  if (docMatch) {
    const fileId = docMatch[1];
    return {
      kind: "google_doc",
      fileId,
      exportUrl: `https://docs.google.com/document/d/${fileId}/export?format=txt`,
    };
  }

  const sheetMatch = href.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/i);
  if (sheetMatch) {
    const fileId = sheetMatch[1];
    const gidParam = parsed.searchParams.get("gid");
    const hashGid = parsed.hash.match(/gid=(\d+)/)?.[1] || null;
    const gid = gidParam || hashGid || null;
    return {
      kind: "google_sheet",
      fileId,
      gid,
      exportUrl: `https://docs.google.com/spreadsheets/d/${fileId}/export?format=csv${gid ? `&gid=${gid}` : ""}`,
    };
  }

  const slidesMatch = href.match(/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_-]+)/i);
  if (slidesMatch) {
    const fileId = slidesMatch[1];
    return {
      kind: "google_slides",
      fileId,
      exportUrl: `https://docs.google.com/presentation/d/${fileId}/export/txt`,
    };
  }

  const folderMatch = href.match(/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([a-zA-Z0-9_-]+)/i);
  if (folderMatch) {
    return { kind: "drive_folder", fileId: folderMatch[1] };
  }

  return { kind: "web_link", exportUrl: href };
}

function decodeHtmlEntities(s: string): string {
  return s
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function stripHtmlToText(html: string): { title: string; text: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1]).replace(/\s+/g, " ").trim() : "";
  const cleaned = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  const text = decodeHtmlEntities(cleaned)
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n\n")
    .trim();
  return { title, text };
}

function isGoogleLoginHtml(html: string): boolean {
  return /accounts\.google\.com|ServiceLogin|id="identifierId"|You need access|Request access|<title>[^<]*Sign in/i.test(html);
}

async function fetchWithTimeout(url: string, timeoutMs = 15000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent": "BuildMate-ModelStudio/1.0 (+https://buildmate-model-studio.vercel.app)",
        Accept: "text/plain, text/csv, text/html, application/json;q=0.9, */*;q=0.8",
      },
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new LinkAccessError("Timed out after 15s while fetching the link.", 408);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchGoogleExport(
  exportUrl: string,
  kind: "google_doc" | "google_sheet" | "google_slides",
  fallbackTitle: string,
): Promise<{ title: string; content: string; catalogLike: boolean }> {
  const res = await fetchWithTimeout(exportUrl, 15000);
  const finalUrl = res.url || exportUrl;
  if (
    res.status === 401 ||
    res.status === 403 ||
    /accounts\.google\.com|ServiceLogin/i.test(finalUrl)
  ) {
    throw new LinkAccessError(PRIVATE_LINK_ERROR, 400);
  }
  const contentType = (res.headers.get("content-type") || "").toLowerCase();
  const body = await res.text();
  if (res.status === 404) {
    throw new LinkAccessError(
      `${PRIVATE_LINK_ERROR} (Upstream returned 404 — double-check the file ID and sharing permissions.)`,
      400,
    );
  }
  if (!res.ok) {
    if (contentType.includes("text/html") && isGoogleLoginHtml(body)) {
      throw new LinkAccessError(PRIVATE_LINK_ERROR, 400);
    }
    throw new LinkAccessError(`Could not fetch Google file (HTTP ${res.status}).`, 400);
  }
  if (contentType.includes("text/html") && isGoogleLoginHtml(body)) {
    throw new LinkAccessError(PRIVATE_LINK_ERROR, 400);
  }

  let catalogLike = false;
  if (kind === "google_sheet") {
    const parsed = parseCsv(body);
    catalogLike = parsed.headers.some((h) => h.toLowerCase() === "product_id");
  }

  let title = fallbackTitle;
  const cd = res.headers.get("content-disposition") || "";
  const fnMatch = cd.match(/filename\*=UTF-8''([^;\r\n]+)/i) || cd.match(/filename="?([^";\r\n]+)"?/i);
  if (fnMatch) {
    try {
      const decoded = decodeURIComponent(fnMatch[1]).replace(/\.(txt|csv|tsv|xlsx|pdf)$/i, "").trim();
      if (decoded) title = decoded;
    } catch {
      // keep fallback title
    }
  }

  return {
    title: title.slice(0, 180),
    content: body.replace(/^\uFEFF/, "").trim().slice(0, MAX_DOC_CHARS),
    catalogLike,
  };
}

async function resolveAndFetchLink(
  slug: StoreSlug,
  rawUrl: string,
  sourceId: string,
  author: string,
): Promise<{
  source: LinkedSource;
  docs: Array<{ id: string; topic: string; content: string; source: string; source_url: string; filename?: string | null }>;
  catalogLike: boolean;
}> {
  const url = rawUrl.trim();
  const target = detectLinkTarget(url);
  const now = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");

  if (target.kind === "drive_folder") {
    const apiKey = (process.env.GOOGLE_API_KEY || "").trim();
    if (!apiKey) {
      return {
        source: {
          id: sourceId,
          url,
          kind: "drive_folder",
          title: `Drive Folder (${target.fileId?.slice(0, 8) || "folder"})`,
          status: "needs_api_key",
          error: "Folder sync needs a Google API key. For now, share and link individual Docs/Sheets.",
          doc_ids: [],
          catalog_like: false,
          last_synced_at: null,
        },
        docs: [],
        catalogLike: false,
      };
    }

    const q = encodeURIComponent(`'${target.fileId}' in parents and trashed=false`);
    const listUrl = `https://www.googleapis.com/drive/v3/files?q=${q}&key=${encodeURIComponent(apiKey)}&fields=files(id,name,mimeType)&pageSize=50`;
    const listRes = await fetchWithTimeout(listUrl, 15000);
    if (listRes.status === 401 || listRes.status === 403) {
      throw new LinkAccessError(PRIVATE_LINK_ERROR, 400);
    }
    if (!listRes.ok) {
      throw new LinkAccessError(`Drive folder API returned HTTP ${listRes.status}.`, 400);
    }
    const listJson = (await listRes.json()) as { files?: { id: string; name: string; mimeType: string }[] };
    const files = listJson.files || [];
    const docs: Array<{ id: string; topic: string; content: string; source: string; source_url: string }> = [];
    let anyCatalog = false;
    for (const f of files) {
      let fKind: "google_doc" | "google_sheet" | "google_slides" | null = null;
      let exportUrl = "";
      let fileUrl = `https://drive.google.com/file/d/${f.id}/view`;
      if (f.mimeType === "application/vnd.google-apps.document") {
        fKind = "google_doc";
        exportUrl = `https://docs.google.com/document/d/${f.id}/export?format=txt`;
        fileUrl = `https://docs.google.com/document/d/${f.id}/edit`;
      } else if (f.mimeType === "application/vnd.google-apps.spreadsheet") {
        fKind = "google_sheet";
        exportUrl = `https://docs.google.com/spreadsheets/d/${f.id}/export?format=csv`;
        fileUrl = `https://docs.google.com/spreadsheets/d/${f.id}/edit`;
      } else if (f.mimeType === "application/vnd.google-apps.presentation") {
        fKind = "google_slides";
        exportUrl = `https://docs.google.com/presentation/d/${f.id}/export/txt`;
        fileUrl = `https://docs.google.com/presentation/d/${f.id}/edit`;
      }
      if (!fKind) continue;
      const fetched = await fetchGoogleExport(exportUrl, fKind, f.name);
      if (fetched.catalogLike) anyCatalog = true;
      if (fetched.content) {
        docs.push({
          id: `${slug}-${sourceId}-${f.id.slice(0, 8)}`,
          topic: fetched.title || f.name,
          content: fetched.content,
          source: fKind,
          source_url: fileUrl,
        });
      }
    }
    return {
      source: {
        id: sourceId,
        url,
        kind: "drive_folder",
        title: `Drive Folder (${docs.length} file${docs.length === 1 ? "" : "s"})`,
        status: "synced",
        error: null,
        doc_ids: docs.map((d) => d.id),
        catalog_like: anyCatalog,
        last_synced_at: now,
      },
      docs,
      catalogLike: anyCatalog,
    };
  }

  if (target.kind === "google_doc" || target.kind === "google_sheet" || target.kind === "google_slides") {
    const label =
      target.kind === "google_doc"
        ? "Google Doc"
        : target.kind === "google_sheet"
          ? "Google Sheet"
          : "Google Slides";
    const fetched = await fetchGoogleExport(target.exportUrl!, target.kind, `${label} (${target.fileId?.slice(0, 6)})`);
    if (!fetched.content) {
      throw new LinkAccessError(`Fetched ${label}, but it appears to be empty.`, 400);
    }
    const docId = `${slug}-${sourceId}`;
    return {
      source: {
        id: sourceId,
        url,
        kind: target.kind,
        title: fetched.title,
        status: "synced",
        error: null,
        doc_ids: [docId],
        catalog_like: fetched.catalogLike,
        last_synced_at: now,
      },
      docs: [
        {
          id: docId,
          topic: fetched.title,
          content: fetched.content,
          source: target.kind,
          source_url: url,
        },
      ],
      catalogLike: fetched.catalogLike,
    };
  }

  // Generic web page
  const res = await fetchWithTimeout(url, 15000);
  if (res.status === 401 || res.status === 403 || /accounts\.google\.com|ServiceLogin/i.test(res.url || "")) {
    throw new LinkAccessError(PRIVATE_LINK_ERROR, 400);
  }
  if (!res.ok) {
    throw new LinkAccessError(`Failed to fetch URL (HTTP ${res.status}).`, 400);
  }
  const ctype = (res.headers.get("content-type") || "").toLowerCase();
  const rawBody = await res.text();
  let title = new URL(url).hostname;
  let content = rawBody;
  if (ctype.includes("text/html") || /<html[\s>]/i.test(rawBody.slice(0, 500))) {
    const stripped = stripHtmlToText(rawBody);
    if (stripped.title) title = stripped.title;
    content = stripped.text;
  } else {
    content = rawBody.replace(/\r\n/g, "\n").trim();
  }
  content = content.slice(0, MAX_DOC_CHARS);
  if (!content) {
    throw new LinkAccessError("Fetched page, but no readable text was found.", 400);
  }
  const docId = `${slug}-${sourceId}`;
  return {
    source: {
      id: sourceId,
      url,
      kind: "web_link",
      title: title.slice(0, 180),
      status: "synced",
      error: null,
      doc_ids: [docId],
      catalog_like: false,
      last_synced_at: now,
    },
    docs: [
      {
        id: docId,
        topic: title.slice(0, 180),
        content,
        source: "web_link",
        source_url: url,
      },
    ],
    catalogLike: false,
  };
  void author;
}

const app = new Hono().basePath("/api");
app.use("*", cors());
app.route("/", analyticsRoutes); // widget collector (/t), widget config, install + analytics endpoints
app.route("/", giftRoutes); // visual 3-round Gift Builder, golden sessions, test suite, gift evals

app.get("/health", (c) => {
  return c.json({
    ok: true,
    service: "buildmate-model-studio",
    stores: STORE_SLUGS,
    llm_configured: Boolean(process.env.LLM_BASE_URL),
    state_configured: Boolean(process.env.STATE_BASE_URL),
  });
});

app.get("/studio/stores", async (c) => {
  const summaries = await Promise.all(
    STORE_SLUGS.map(async (slug) => {
      const meta = loadStoreFile<StoreMeta>(slug, "store_meta.json", {} as StoreMeta);
      const evalRep = loadStoreFile<any>(slug, "eval_report.json", null);
      const golden = loadStoreFile<GoldenItem[]>(slug, "golden.json", []);
      const browse = loadStoreFile<BrowseRow[]>(slug, "dataset_browse.json", []);
      const state = await fetchState(slug);
      return {
        ...meta,
        golden_count: golden.length + (state.golden_added?.length || 0),
        dataset_count: browse.length,
        promoted_model: state.promoted_model || `${slug}-v1`,
        pending_requests: (state.training_requests || []).filter((r: any) => r.status === "pending_admin_trigger").length,
        eval_headline: evalRep
          ? {
              base_schema_pct: evalRep.base_metrics?.full_schema_pct ?? 0,
              candidate_schema_pct: evalRep.candidate_metrics?.full_schema_pct ?? 0,
              base_action_pct: evalRep.base_metrics?.action_accuracy_pct ?? 0,
              candidate_action_pct: evalRep.candidate_metrics?.action_accuracy_pct ?? 0,
              judge_win_rate_pct: evalRep.judge_summary?.win_rate_pct ?? null,
              judge_non_loss_pct: evalRep.judge_summary?.non_loss_rate_pct ?? null,
            }
          : null,
      };
    })
  );
  return c.json({ stores: summaries });
});

app.get("/studio/stores/:slug/overview", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const meta = loadStoreFile<StoreMeta>(slug, "store_meta.json", {} as StoreMeta);
  const baseDocs = loadStoreFile<KnowledgeDoc[]>(slug, "knowledge_docs.json", []);
  const golden = loadStoreFile<GoldenItem[]>(slug, "golden.json", []);
  const browse = loadStoreFile<BrowseRow[]>(slug, "dataset_browse.json", []);
  const evalRep = loadStoreFile<any>(slug, "eval_report.json", null);
  const state = await fetchState(slug);
  const mergedDocs = getMergedDocs(slug, state);
  const productEditsCount = Object.keys(state.product_edits || {}).length;
  const goldenEditedCount = Object.keys(state.golden_edits || {}).length;
  const goldenAddedCount = (state.golden_added || []).length;
  const datasetEditedCount = Object.keys(state.dataset_edits || {}).length;
  const productKindsCount = Object.keys(meta.by_product_kind || {}).length;

  const trainingRuns: any[] = [];
  if (evalRep?.training) {
    trainingRuns.push({
      id: `${slug}-run-v1`,
      model: evalRep.candidate_model || `${slug}-v1`,
      status: "completed",
      created_at: evalRep.trained_at || meta.ingested_at || null,
      completed_at: evalRep.trained_at || null,
      final_loss: evalRep.training.final_loss ?? null,
      train_examples: evalRep.training.train_examples ?? null,
      train_seconds: evalRep.training.train_seconds ?? null,
      epochs: evalRep.training.epochs ?? null,
      lora_r: evalRep.training.lora_r ?? null,
      peak_vram_gb: evalRep.training.peak_vram_gb ?? null,
      judge_win_rate_pct: evalRep.judge_summary?.win_rate_pct ?? null,
      source: "eval_report",
    });
  }
  for (const tr of state.training_requests || []) {
    trainingRuns.push({
      id: tr.id,
      model: tr.target_model || `${slug}-next`,
      status: tr.status || "pending_admin_trigger",
      created_at: tr.created_at || null,
      completed_at: tr.triggered_at || null,
      requested_by: tr.requested_by || "community",
      note: tr.note || "",
      changes_summary: tr.changes_summary || null,
      source: "training_request",
    });
  }
  trainingRuns.sort((a, b) => {
    const ta = Date.parse(a.completed_at || a.created_at || "") || 0;
    const tb = Date.parse(b.completed_at || b.created_at || "") || 0;
    return tb - ta;
  });

  return c.json({
    meta,
    state_enabled: getStateConfig().enabled,
    counts: {
      catalog: meta.clean_offers_count,
      in_stock: meta.in_stock_count,
      product_kinds: productKindsCount,
      product_edits: productEditsCount,
      docs: mergedDocs.length,
      crawled_docs: baseDocs.length,
      custom_docs: (state.custom_docs || []).length,
      linked_sources: (state.linked_sources || []).length,
      golden: golden.length + goldenAddedCount,
      golden_edited: goldenEditedCount,
      dataset_total: browse.length,
      dataset_train: browse.filter((r) => r.split === "train").length,
      dataset_eval: browse.filter((r) => r.split === "eval").length,
      dataset_edited: datasetEditedCount,
      edits_made: productEditsCount + goldenEditedCount + goldenAddedCount + datasetEditedCount,
    },
    activity: (state.activity || []).slice(0, 5),
    chat_stats: state.chat_stats || emptyChatStats(),
    training_runs: trainingRuns,
    promoted_model: state.promoted_model,
    models_registry: state.models_registry,
    training_requests: state.training_requests || [],
    eval_summary: evalRep
      ? {
          training: evalRep.training,
          trained_at: evalRep.trained_at,
          candidate_model: evalRep.candidate_model,
          base_metrics: evalRep.base_metrics,
          candidate_metrics: evalRep.candidate_metrics,
          judge_summary: evalRep.judge_summary,
        }
      : null,
  });
});

app.get("/studio/stores/:slug/catalog/export.csv", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const meta = loadStoreFile<StoreMeta>(slug, "store_meta.json", {} as StoreMeta);
  const state = await fetchState(slug);
  const offers = getMergedOffers(slug, state);
  const isElec = meta.vertical === "electronics";
  const rows = offers.map((o) => {
    const enr = o.enriched || {};
    const optionsJoined = (o.options || [])
      .map((opt) => `${opt.name}:${(opt.values || []).join(",")}`)
      .join("|");
    const tagsJoined = (o.tags || []).join("|");
    const summaryVal = isElec ? enr.spec_summary || "" : enr.customization_summary || "";
    return {
      product_id: o.product_id,
      title: flatCsvField(o.title),
      url: o.url,
      price_min: o.price_min,
      price_max: o.price_max,
      currency: o.currency,
      available: o.available,
      product_kind: flatCsvField(enr.product_kind || ""),
      options: flatCsvField(optionsJoined),
      tags: flatCsvField(tagsJoined),
      customization_or_spec_summary: flatCsvField(summaryVal),
      custom_notes: flatCsvField(enr.custom_notes || ""),
      description_text: flatCsvField(o.description_text),
    };
  });
  const csv = rowsToCsv(CATALOG_CSV_COLUMNS, rows);
  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug}-catalog.csv"`,
      "Cache-Control": "no-store",
    },
  });
});

app.post("/studio/stores/:slug/catalog/import", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const body = await c.req.json<{ csv?: string; author?: string; dry_run?: boolean }>();
  const csv = typeof body.csv === "string" ? body.csv : "";
  if (!csv.trim()) return c.json({ error: "csv content is required" }, 400);
  if (Buffer.byteLength(csv, "utf8") > MAX_CSV_BYTES) {
    return c.json({ error: "CSV exceeds the 4 MB upload limit. Split it into smaller batches and retry." }, 413);
  }

  const parsed = parseCsv(csv);
  if (!parsed.headers.includes("product_id")) {
    return c.json({ error: "Missing required column: product_id" }, 400);
  }

  const meta = loadStoreFile<StoreMeta>(slug, "store_meta.json", {} as StoreMeta);
  const summaryKey = meta.vertical === "electronics" ? "spec_summary" : "customization_summary";
  const state = await fetchState(slug);
  const offers = getMergedOffers(slug, state);
  const byId = new Map(offers.map((o) => [String(o.product_id), o]));

  const hasCol = (col: string) => parsed.headers.includes(col);
  let matched = 0;
  let changed = 0;
  const unknownIds: string[] = [];
  const errors: string[] = [];
  const preview: { product_id: string; field: string; old: string; new: string }[] = [];
  const bulkEdits: Record<string, any>[] = [];

  for (let i = 0; i < parsed.rows.length; i++) {
    const row = parsed.rows[i];
    const pid = (row.product_id || "").trim();
    if (!pid) {
      errors.push(`Row ${i + 2}: missing product_id`);
      continue;
    }
    const existing = byId.get(pid);
    if (!existing) {
      unknownIds.push(pid);
      continue;
    }
    matched++;
    const enr = existing.enriched || {};
    const editPayload: Record<string, any> = { product_id: pid };
    const enrichedPatch: Record<string, any> = {};
    let rowChanged = false;

    const checkField = (
      col: string,
      oldValRaw: string,
      apply: (val: string) => void,
    ) => {
      if (!hasCol(col)) return;
      const oldNorm = flatCsvField(oldValRaw);
      const newNorm = flatCsvField(row[col] ?? "");
      if (oldNorm !== newNorm) {
        rowChanged = true;
        if (preview.length < 20) {
          preview.push({
            product_id: pid,
            field: col,
            old: oldNorm.slice(0, 140),
            new: newNorm.slice(0, 140),
          });
        }
        apply(row[col] ?? "");
      }
    };

    checkField("title", existing.title, (v) => {
      const cleaned = flatCsvField(v);
      if (cleaned) editPayload.title = cleaned;
    });
    checkField("description_text", existing.description_text, (v) => {
      editPayload.description_text = flatCsvField(v);
    });
    checkField("custom_notes", enr.custom_notes || "", (v) => {
      editPayload.custom_notes = flatCsvField(v);
    });
    checkField("product_kind", enr.product_kind || "", (v) => {
      enrichedPatch.product_kind = flatCsvField(v);
    });
    checkField("customization_or_spec_summary", enr[summaryKey] || "", (v) => {
      enrichedPatch[summaryKey] = flatCsvField(v);
    });

    if (rowChanged) {
      if (Object.keys(enrichedPatch).length > 0) editPayload.enriched_patch = enrichedPatch;
      bulkEdits.push(editPayload);
      changed++;
    }
  }

  if (!body.dry_run && bulkEdits.length > 0) {
    await postState(slug, "/product-edits-bulk", {
      edits: bulkEdits,
      author: (body.author || "csv-import").slice(0, 80),
    });
  }

  return c.json({
    ok: true,
    dry_run: Boolean(body.dry_run),
    matched,
    changed,
    unknown_ids: unknownIds.slice(0, 50),
    unknown_count: unknownIds.length,
    errors: errors.slice(0, 20),
    preview,
  });
});

app.get("/studio/stores/:slug/docs/export.csv", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const state = await fetchState(slug);
  const docs = getMergedDocs(slug, state);
  const rows = docs.map((d) => ({
    id: d.id,
    topic: d.topic,
    source: d.source,
    source_url: d.source_url || "",
    content: d.content,
  }));
  const csv = rowsToCsv(DOCS_CSV_COLUMNS, rows);
  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug}-docs.csv"`,
      "Cache-Control": "no-store",
    },
  });
});

app.post("/studio/stores/:slug/docs/import", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const body = await c.req.json<{ csv?: string; author?: string; dry_run?: boolean }>();
  const csv = typeof body.csv === "string" ? body.csv : "";
  if (!csv.trim()) return c.json({ error: "csv content is required" }, 400);
  if (Buffer.byteLength(csv, "utf8") > MAX_CSV_BYTES) {
    return c.json({ error: "CSV exceeds the 4 MB upload limit. Split it into smaller batches and retry." }, 413);
  }

  const parsed = parseCsv(csv);
  if (!parsed.headers.includes("topic") || !parsed.headers.includes("content")) {
    return c.json({ error: "Missing required columns: topic and content" }, 400);
  }

  const state = await fetchState(slug);
  const mergedDocs = getMergedDocs(slug, state);
  const byId = new Map(mergedDocs.map((d) => [d.id, d]));

  const normDocText = (s: string) => s.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  let matched = 0;
  let changed = 0;
  const errors: string[] = [];
  const preview: { product_id: string; field: string; old: string; new: string }[] = [];
  const docsToSave: Record<string, any>[] = [];

  for (let i = 0; i < parsed.rows.length; i++) {
    const row = parsed.rows[i];
    const id = (row.id || "").trim();
    const topic = (row.topic || "").trim();
    const rawContent = normDocText(row.content || "");
    if (!topic || !rawContent) {
      errors.push(`Row ${i + 2}: topic and content are required`);
      continue;
    }
    const content = rawContent.slice(0, MAX_DOC_CHARS);
    const source = (row.source || "").trim();
    const sourceUrl = (row.source_url || "").trim();
    const existing = id ? byId.get(id) : undefined;

    if (existing) {
      matched++;
      let rowChanged = false;
      const compare = (field: string, oldVal: string, newVal: string) => {
        if (oldVal !== newVal) {
          rowChanged = true;
          if (preview.length < 20) {
            preview.push({
              product_id: id,
              field,
              old: oldVal.slice(0, 140),
              new: newVal.slice(0, 140),
            });
          }
        }
      };
      compare("topic", existing.topic.trim(), topic);
      compare("source_url", (existing.source_url || "").trim(), sourceUrl);
      compare("content", normDocText(existing.content), content);
      if (rowChanged) {
        changed++;
        docsToSave.push({
          id,
          topic,
          source: source || existing.source || "user_upload",
          source_url: sourceUrl,
          content,
        });
      }
    } else {
      changed++;
      if (preview.length < 20) {
        preview.push({
          product_id: id || "(new)",
          field: "new_doc",
          old: "",
          new: topic.slice(0, 140),
        });
      }
      docsToSave.push({
        ...(id ? { id } : {}),
        topic,
        source: source || "user_upload",
        source_url: sourceUrl,
        content,
      });
    }
  }

  if (!body.dry_run && docsToSave.length > 0) {
    await postState(slug, "/docs-bulk", {
      docs: docsToSave,
      author: (body.author || "csv-import").slice(0, 80),
      summary_label: "from CSV",
    });
  }

  return c.json({
    ok: true,
    dry_run: Boolean(body.dry_run),
    matched,
    changed,
    unknown_ids: [],
    unknown_count: 0,
    errors: errors.slice(0, 20),
    preview,
  });
});

app.get("/studio/stores/:slug/links", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const state = await fetchState(slug);
  return c.json({
    links: state.linked_sources || [],
    folder_sync_configured: Boolean((process.env.GOOGLE_API_KEY || "").trim()),
  });
});

app.post("/studio/stores/:slug/links", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const body = await c.req.json<{ url?: string; author?: string }>();
  const rawUrl = (body.url || "").trim();
  if (!rawUrl) return c.json({ error: "url is required" }, 400);
  const author = (body.author || "community").slice(0, 80);
  const sourceId = `link-${Math.random().toString(36).slice(2, 10)}`;

  try {
    const result = await resolveAndFetchLink(slug, rawUrl, sourceId, author);
    if (result.docs.length > 0) {
      await postState(slug, "/docs-bulk", {
        docs: result.docs,
        author,
        summary_label: `from ${result.source.kind.replace("_", " ")}`,
      });
    }
    const updated = await postState(slug, "/linked-source", {
      ...result.source,
      actor: author,
    });
    return c.json({
      ok: true,
      source: result.source,
      catalog_like: result.catalogLike,
      docs_created: result.docs.length,
      links: updated.linked_sources || [],
    });
  } catch (err) {
    if (err instanceof LinkAccessError) {
      return c.json({ error: err.message }, err.status as 400 | 408);
    }
    return c.json({ error: err instanceof Error ? err.message : "Failed to sync link" }, 400);
  }
});

app.post("/studio/stores/:slug/links/:id/resync", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const sourceId = c.req.param("id");
  const state = await fetchState(slug);
  const existing = (state.linked_sources || []).find((s) => s.id === sourceId);
  if (!existing) return c.json({ error: "Linked source not found" }, 404);

  try {
    const result = await resolveAndFetchLink(slug, existing.url, sourceId, "resync");
    if (result.docs.length > 0) {
      await postState(slug, "/docs-bulk", {
        docs: result.docs,
        author: "resync",
        summary_label: `resynced from ${result.source.kind.replace("_", " ")}`,
      });
    }
    const updated = await postState(slug, "/linked-source", {
      ...result.source,
      actor: "resync",
    });
    return c.json({
      ok: true,
      source: result.source,
      catalog_like: result.catalogLike,
      docs_created: result.docs.length,
      links: updated.linked_sources || [],
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to resync link";
    await postState(slug, "/linked-source", {
      ...existing,
      status: "error",
      error: msg,
      actor: "resync",
    }).catch(() => {});
    if (err instanceof LinkAccessError) {
      return c.json({ error: msg }, err.status as 400 | 408);
    }
    return c.json({ error: msg }, 400);
  }
});

app.delete("/studio/stores/:slug/links/:id", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const sourceId = c.req.param("id");
  const updated = await postState(
    slug,
    `/linked-source/${encodeURIComponent(sourceId)}?remove_docs=true`,
    {},
    "DELETE",
  );
  return c.json({ ok: true, links: updated.linked_sources || [] });
});

app.get("/studio/stores/:slug/catalog", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const q = (c.req.query("q") || "").toLowerCase().trim();
  const kind = (c.req.query("kind") || "").trim();
  const page = Math.max(1, Number(c.req.query("page") || 1));
  const pageSize = Math.min(50, Math.max(10, Number(c.req.query("pageSize") || 24)));

  const state = await fetchState(slug);
  let offers = getMergedOffers(slug, state);
  if (kind) offers = offers.filter((o) => o.enriched?.product_kind === kind);
  if (q) {
    offers = offers.filter((o) =>
      `${o.title} ${o.product_id} ${o.enriched?.product_kind || ""} ${o.enriched?.spec_summary || ""} ${o.enriched?.customization_summary || ""}`
        .toLowerCase()
        .includes(q)
    );
  }
  const total = offers.length;
  const items = offers.slice((page - 1) * pageSize, page * pageSize).map((o) => ({
    ...o,
    is_edited: Boolean(state.product_edits?.[o.product_id]),
    edit_meta: state.product_edits?.[o.product_id] || null,
  }));
  return c.json({ total, page, pageSize, items });
});

app.post("/studio/stores/:slug/catalog/:id", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const body = await c.req.json();
  const updated = await postState(slug, "/product-edit", { ...body, product_id: c.req.param("id") });
  return c.json({ ok: true, updated_at: updated.updated_at });
});

app.get("/studio/stores/:slug/docs", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const state = await fetchState(slug);
  return c.json({ docs: getMergedDocs(slug, state) });
});

app.post("/studio/stores/:slug/docs", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const body = await c.req.json();
  const updated = await postState(slug, "/doc", body);
  return c.json({ ok: true, docs_count: updated.custom_docs?.length || 0 });
});

app.delete("/studio/stores/:slug/docs/:docId", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  await postState(slug, `/doc/${encodeURIComponent(c.req.param("docId"))}`, {}, "DELETE");
  return c.json({ ok: true });
});

app.get("/studio/stores/:slug/golden", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const base = loadStoreFile<GoldenItem[]>(slug, "golden.json", []);
  const state = await fetchState(slug);
  const merged = [
    ...(state.golden_added || []).map((g) => ({ ...g, is_custom: true })),
    ...base.map((g) => {
      const ed = state.golden_edits?.[g.id];
      return ed ? { ...g, ...ed, is_edited: true } : g;
    }),
  ];
  return c.json({ items: merged });
});

app.post("/studio/stores/:slug/golden", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const body = await c.req.json();
  const updated = await postState(slug, "/golden", body);
  return c.json({ ok: true, updated_at: updated.updated_at });
});

app.get("/studio/stores/:slug/dataset", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const split = c.req.query("split") || "";
  const category = c.req.query("category") || "";
  const q = (c.req.query("q") || "").toLowerCase().trim();
  const page = Math.max(1, Number(c.req.query("page") || 1));
  const pageSize = Math.min(50, Math.max(10, Number(c.req.query("pageSize") || 25)));

  const base = loadStoreFile<BrowseRow[]>(slug, "dataset_browse.json", []);
  const state = await fetchState(slug);
  let rows = base.map((r) => {
    const ed = state.dataset_edits?.[r.id];
    return ed ? { ...r, ...ed, is_edited: true } : r;
  });
  if (split) rows = rows.filter((r) => r.split === split);
  if (category) rows = rows.filter((r) => r.category === category);
  if (q) rows = rows.filter((r) => `${r.id} ${r.query} ${r.expected_message}`.toLowerCase().includes(q));
  const total = rows.length;
  return c.json({
    total,
    page,
    pageSize,
    generation_guidance: state.generation_guidance || "",
    items: rows.slice((page - 1) * pageSize, page * pageSize),
  });
});

app.post("/studio/stores/:slug/dataset/:id", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const body = await c.req.json();
  await postState(slug, "/dataset-edit", { ...body, id: c.req.param("id") });
  return c.json({ ok: true });
});

app.post("/studio/stores/:slug/guidance", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const body = await c.req.json();
  await postState(slug, "/guidance", body);
  return c.json({ ok: true });
});

app.get("/studio/stores/:slug/eval", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const rep = loadStoreFile<any>(slug, "eval_report.json", null);
  const state = await fetchState(slug);
  return c.json({
    report: rep,
    promoted_model: state.promoted_model,
    models_registry: state.models_registry,
    training_requests: state.training_requests || [],
  });
});

app.get("/studio/stores/:slug/training-requests", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const state = await fetchState(slug);
  return c.json({ requests: state.training_requests || [] });
});

app.post("/studio/stores/:slug/training-requests", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const body = await c.req.json();
  const updated = await postState(slug, "/training-request", body);
  return c.json({ ok: true, requests: updated.training_requests || [] });
});

app.post("/studio/stores/:slug/admin/trigger", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const passcode = (c.req.header("x-admin-passcode") || "").trim();
  const expected = (process.env.ADMIN_PASSCODE || "buildmate-admin").trim();
  if (passcode !== expected) {
    return c.json({ error: "Invalid admin passcode" }, 401);
  }
  const body = await c.req.json<{ request_id: string; status?: string; admin_note?: string }>();
  if (!body.request_id) return c.json({ error: "request_id required" }, 400);
  const updated = await postState(slug, `/training-request/${encodeURIComponent(body.request_id)}/trigger`, {
    status: body.status || "queued_for_rtx5090",
    admin_note: body.admin_note || "Approved and queued by admin for next RTX 5090 training run.",
  });
  return c.json({ ok: true, requests: updated.training_requests || [] });
});

app.post("/studio/stores/:slug/promote", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const body = await c.req.json<{ model_id: string; actor?: string }>();
  const updated = await postState(slug, "/promote", body);
  return c.json({ ok: true, promoted_model: updated.promoted_model });
});

app.post("/studio/stores/:slug/chat", async (c) => {
  const slug = c.req.param("slug");
  if (!isValidStore(slug)) return c.json({ error: "Store not found" }, 404);
  const started = Date.now();
  try {
    const body = await c.req.json<{
      messages?: ChatTurn[];
      message?: string;
      model?: string;
      useLiveUcp?: boolean;
      ctx?: AnalyticsCtx;
    }>();
    const messages: ChatTurn[] =
      Array.isArray(body.messages) && body.messages.length > 0
        ? body.messages
        : body.message
          ? [{ role: "user", content: body.message }]
          : [];
    if (!messages.length) return c.json({ error: "Provide message or messages" }, 400);
    const guard = await guardWidgetTurn(slug, body.ctx);
    if (!guard.allowed) return c.json({ error: guard.message, rate_limited: true, reason: guard.reason }, guard.status || 429);

    const meta = loadStoreFile<StoreMeta>(slug, "store_meta.json", {} as StoreMeta);
    const state = await fetchState(slug);
    const offers = getMergedOffers(slug, state);
    const docs = getMergedDocs(slug, state);
    const model = body.model || state.promoted_model || `${slug}-v1`;

    const userTurns = messages.filter((m) => m.role === "user").map((m) => m.content);
    const retrievalQuery = userTurns.slice(-3).join(" ");
    const { candidates, docs: topDocs, budgetMax, productKind } = retrieveForStore(retrievalQuery, offers, docs, meta, 8);

    const sym = meta.currency_symbol;
    const ctxLines = ["STORE POLICIES & FACTS:"];
    for (const d of topDocs) {
      ctxLines.push(`- [${d.topic}] ${String(d.content || "").replace(/\s+/g, " ").slice(0, 320)}`);
    }
    ctxLines.push("");
    ctxLines.push("CANDIDATE PRODUCTS (use ONLY these exact product_ids):");
    for (const p of candidates) {
      const priceStr = p.price_min === p.price_max ? `${sym}${p.price_min}` : `${sym}${p.price_min}–${sym}${p.price_max}`;
      const enr = p.enriched || {};
      const detail = meta.vertical === "electronics" ? enr.spec_summary || "standard specs" : enr.customization_summary || "standard options";
      const optsStr = (p.options || []).filter((o) => o.name !== "Title").slice(0, 2).map((o) => `${o.name}: ${o.values.slice(0, 4).join(" / ")}`).join("; ");
      const snip = String(p.description_text || "").replace(/\s+/g, " ").slice(0, 120);
      ctxLines.push(`- ID=${p.product_id} | ${p.title} | ${priceStr} | kind=${enr.product_kind || "item"} | ${detail}${optsStr ? ` | opts=[${optsStr}]` : ""} | "${snip}"`);
    }

    const chatMessages = [
      { role: "system", content: buildSystemPrompt(meta) },
      ...messages.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
      { role: "user", content: `${ctxLines.join("\n")}\n\nSHOPPER MESSAGE:\n${userTurns[userTurns.length - 1] || ""}` },
    ];

    const llmBase = (process.env.LLM_BASE_URL || "").replace(/\/+$/, "");
    if (!llmBase) return c.json({ error: "LLM_BASE_URL not configured" }, 500);
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (process.env.LLM_API_KEY) headers["Authorization"] = `Bearer ${process.env.LLM_API_KEY}`;

    const reqBody = JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 600,
      stop: ["<|im_end|>", "<|im_start|>"],
      messages: chatMessages,
    });

    let llmRes: Response | null = null;
    for (let attempt = 0; attempt < 4; attempt++) {
      llmRes = await fetch(`${llmBase}/chat/completions`, { method: "POST", headers, body: reqBody });
      if (llmRes.status !== 503) break;
      await new Promise((r) => setTimeout(r, 2500));
    }
    if (!llmRes || !llmRes.ok) {
      const txt = llmRes ? await llmRes.text() : "No response";
      return c.json({ error: `LLM upstream HTTP ${llmRes?.status ?? 0}: ${txt.slice(0, 220)}` }, 502);
    }

    const llmJson = (await llmRes.json()) as any;
    const rawContent = llmJson?.choices?.[0]?.message?.content || "";
    const promptTokens = Number(llmJson?.usage?.prompt_tokens || 0);
    const completionTokens = Number(llmJson?.usage?.completion_tokens || 0);
    const totalTokens = Number(llmJson?.usage?.total_tokens || promptTokens + completionTokens);
    const parsed = extractJsonObject(rawContent);

    const byId = new Map(offers.map((o) => [o.product_id, o]));
    const allowed = new Set(candidates.map((p) => p.product_id));
    const dropped: string[] = [];
    const hydrated: any[] = [];

    if (parsed && Array.isArray(parsed.recommendations)) {
      const seen = new Set<string>();
      for (const rec of parsed.recommendations) {
        const pid = String(rec.product_id || "").trim();
        if (!pid || seen.has(pid)) continue;
        if (!allowed.has(pid) || !byId.has(pid)) {
          dropped.push(pid);
          continue;
        }
        seen.add(pid);
        const off = byId.get(pid)!;
        hydrated.push({
          product_id: off.product_id,
          title: off.title,
          url: off.url,
          checkout_url: null,
          image_url: off.image_url,
          currency: off.currency,
          currency_symbol: meta.currency_symbol,
          price_min: off.price_min,
          price_max: off.price_max,
          available: off.available,
          options: (off.options || []).filter((o) => o.name !== "Title"),
          why_it_fits: rec.why_it_fits || "",
          customization_or_spec_note: rec.customization_or_spec_note || rec.customization_needed || "",
          variant_tip: rec.variant_tip || null,
        });
      }
    }

    let ucpEnriched = false;
    if (body.useLiveUcp && hydrated.length > 0) {
      const origin = new URL(c.req.url).origin;
      const profileUrl = process.env.UCP_AGENT_PROFILE || `${origin}/.well-known/ucp`;
      const enrichments = await Promise.all(
        hydrated.map((h) => fetchUcpEnrichment(meta.domain, h.product_id, profileUrl))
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

    try {
      await postState(slug, "/chat-log", {
        model,
        turns: 1,
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        new_session: userTurns.length === 1,
      });
    } catch {
      // Never fail chat response if analytics logging fails
    }

    try {
      await logAnalytics(slug, body.ctx, [
        { type: "chat_message", props: { role: "user", text: userTurns[userTurns.length - 1] || "", mode: "chat" } },
        {
          type: "chat_message",
          props: {
            role: "assistant",
            text: parsed?.message || rawContent.trim(),
            action: parsed?.action || "recommend",
            product_ids: hydrated.slice(0, 3).map((h) => h.product_id),
            tokens: totalTokens,
            model,
            latency_ms: Date.now() - started,
          },
        },
      ]);
    } catch {
      // Widget analytics must never fail the chat
    }

    return c.json({
      action: parsed?.action || "recommend",
      message: parsed?.message || rawContent.trim() || "Could you share a bit more about what you're looking for?",
      clarifying_question: parsed?.clarifying_question || null,
      quick_replies: Array.isArray(parsed?.quick_replies) ? parsed.quick_replies.slice(0, 4) : [],
      recommendations: hydrated.slice(0, 3),
      meta: {
        store: slug,
        model,
        latency_ms: Date.now() - started,
        candidate_count: candidates.length,
        hallucinated_ids_dropped: dropped,
        ucp_enriched: ucpEnriched,
        parsed_budget_max: budgetMax,
        parsed_kind: productKind,
        raw_valid_json: Boolean(parsed),
        usage: {
          prompt_tokens: promptTokens,
          completion_tokens: completionTokens,
          total_tokens: totalTokens,
        },
      },
    });
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : "Chat failed" }, 500);
  }
});

export default { fetch: app.fetch };
