// Gift Builder API (visual 3-round flow) for the gift stores.
// Mounted from api/index.ts with: app.route("/", giftRoutes)  (app has basePath "/api").
// The shared engine (./giftEngine.ts) is the single source of truth for prompts, candidates & validation.
import { Hono } from "hono";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { guardWidgetTurn, logAnalytics, type AnalyticsCtx } from "./analytics.js";
import {
  GIFT_STORES,
  OCCASIONS,
  RECIPIENTS,
  STAGES,
  VIBES,
  VIBE_LABELS,
  applyTurn,
  buildCandidates,
  buildTurnPrompt,
  createInitialState,
  decideStage,
  engineFallbackTurn,
  fallbackTagsForOffer,
  getOfferKind,
  lookupPincode,
  productEtaDays,
  resolveOwnerNotes,
  validateTurn,
  type DeliveryInfo,
  type GiftDoc,
  type GiftOffer,
  type GiftStage,
  type GiftStoreMeta,
  type GiftTags,
  type GiftTurn,
  type PincodeTable,
  type SessionState,
  type ShopperEvent,
  type StoreProfile,
} from "./giftEngine.js";

const DEFAULT_GIFT_MODEL = "gift-skill-v1";
const PAGE_SIZE = 20;
const LLM_TIMEOUT_MS = 60_000;
const PROD_UCP_PROFILE = "https://buildmate-model-studio.vercel.app/.well-known/ucp";

type GiftSlug = (typeof GIFT_STORES)[number];

interface StoreMetaLite extends GiftStoreMeta {
  accent?: string;
  tagline?: string;
}

interface HydratedProduct {
  product_id: string;
  title: string;
  url: string;
  image_url: string | null;
  price_min: number;
  price_max: number;
  currency: string;
  currency_symbol: string;
  available: boolean;
  personalization: string;
  vibes: string[];
  kind: string;
  options: { name: string; values: string[] }[];
  eta_days: { standard: number | null; express: number | null } | null;
  checkout_url?: string | null;
}

interface GoldenTurnRecord {
  event: ShopperEvent;
  stage: GiftStage;
  candidates_ids?: string[];
  turn: GiftTurn;
}

interface GoldenSessionRecord {
  id: string;
  outcome_round: number | "special";
  category: string;
  approved?: boolean;
  hidden_brief?: Record<string, any>;
  seed?: number;
  turns: GoldenTurnRecord[];
  duplicated_from?: string;
  created_at?: string;
}

interface GoldenTurnEdit {
  message?: string;
  question?: string | null;
  nudges?: string[];
  pick_why?: Record<string, string>;
  lane_why?: Record<string, string>;
  product_swaps?: Record<string, string>;
  approved?: boolean;
  author?: string;
  updated_at?: string;
}

// ------------------------------------------------------------------ data loading (module cache)
const cache = new Map<string, any>();

function loadFile<T>(slug: string, filename: string, fallback: T): T {
  const key = `${slug}:${filename}`;
  if (cache.has(key)) return cache.get(key) as T;
  const candidates = [
    resolve(process.cwd(), "data", slug, filename),
    resolve(process.cwd(), "apps", "model-studio", "data", slug, filename),
  ];
  const found = candidates.find((p) => existsSync(p));
  if (!found) return fallback;
  const parsed = JSON.parse(readFileSync(found, "utf-8")) as T;
  cache.set(key, parsed);
  return parsed;
}

function isGiftStore(slug: string): slug is GiftSlug {
  return (GIFT_STORES as readonly string[]).includes(slug);
}

function getMeta(slug: GiftSlug): StoreMetaLite {
  return loadFile<StoreMetaLite>(slug, "store_meta.json", {
    slug,
    name: slug,
    domain: `${slug}.com`,
    currency: "INR",
    currency_symbol: "₹",
  });
}

function getBaseProfile(slug: GiftSlug): StoreProfile {
  return loadFile<StoreProfile>(slug, "store_profile.json", {
    slug,
    strengths: [],
    signature_vibes: ["sentimental"],
    hero_kinds: [],
    preferred_addon_kinds: [],
    personalization_focus: "",
    budget_sweet_spot: { min: 500, max: 1500 },
    lead_time_note: "",
    tone: "Warm and helpful.",
    owner_notes: "",
  });
}

function getPincodeTable(slug: GiftSlug): PincodeTable | null {
  return loadFile<PincodeTable | null>(slug, "pincodes.json", null);
}

/** gift_tags.json + deterministic fallback for any offer missing a tag row. Cached per slug. */
function getTagsById(slug: GiftSlug, offers: GiftOffer[]): Record<string, GiftTags> {
  const key = `${slug}:__tags_full`;
  const cached = cache.get(key) as Record<string, GiftTags> | undefined;
  if (cached && offers.every((o) => cached[String(o.product_id)])) return cached;
  const base = loadFile<Record<string, GiftTags>>(slug, "gift_tags.json", {});
  const full: Record<string, GiftTags> = { ...base };
  for (const o of offers) {
    const pid = String(o.product_id);
    if (!full[pid]) full[pid] = fallbackTagsForOffer(o);
  }
  cache.set(key, full);
  return full;
}

// ------------------------------------------------------------------ studio state (Modal Dict service)
function stateCfg() {
  const baseUrl = (process.env.STATE_BASE_URL || "").replace(/\/+$/, "");
  const apiKey = process.env.STATE_API_KEY || "";
  return { baseUrl, apiKey, enabled: Boolean(baseUrl) };
}

async function fetchStudioState(slug: string): Promise<Record<string, any>> {
  const cfg = stateCfg();
  if (!cfg.enabled) return {};
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch(`${cfg.baseUrl}/state/${slug}`, {
      headers: cfg.apiKey ? { "X-State-Key": cfg.apiKey } : {},
      signal: ctrl.signal,
    }).finally(() => clearTimeout(timer));
    if (!res.ok) return {};
    const j = (await res.json()) as Record<string, any>;
    return j && typeof j === "object" ? j : {};
  } catch {
    return {};
  }
}

async function postStudioState(slug: string, path: string, body: unknown): Promise<any> {
  const cfg = stateCfg();
  if (!cfg.enabled) throw new Error("STATE_BASE_URL not configured — persistence unavailable");
  const res = await fetch(`${cfg.baseUrl}/state/${slug}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(cfg.apiKey ? { "X-State-Key": cfg.apiKey } : {}) },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`State API HTTP ${res.status}: ${txt.slice(0, 200)}`);
  }
  return res.json();
}

/** Same merge rules as api/index.ts getMergedOffers (Studio product edits overlay). */
function mergedOffers(slug: GiftSlug, studio: Record<string, any>): GiftOffer[] {
  const base = loadFile<GiftOffer[]>(slug, "offers.json", []);
  const edits = studio.product_edits && typeof studio.product_edits === "object" ? studio.product_edits : {};
  if (Object.keys(edits).length === 0) return base;
  return base.map((o) => {
    const edit = edits[o.product_id];
    if (!edit) return o;
    const hasTitle = typeof edit.title === "string" && edit.title.trim().length > 0;
    const hasDesc = typeof edit.description_text === "string";
    const enriched: Record<string, any> = { ...(o.enriched || {}), ...(edit.enriched_patch || {}) };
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

/** Same merge rules as api/index.ts getMergedDocs (custom docs override crawled/owner docs by id). */
function mergedDocs(slug: GiftSlug, studio: Record<string, any>): GiftDoc[] {
  const base = loadFile<GiftDoc[]>(slug, "knowledge_docs.json", []);
  const custom: GiftDoc[] = Array.isArray(studio.custom_docs) ? studio.custom_docs : [];
  const customIds = new Set(custom.map((d) => d.id));
  return [...custom, ...base.filter((d) => !customIds.has(d.id))];
}

// ------------------------------------------------------------------ helpers
function hydrateProducts(
  ids: Iterable<string>,
  offersById: Map<string, GiftOffer>,
  tagsById: Record<string, GiftTags>,
  delivery: DeliveryInfo | null,
  sym: string
): Record<string, HydratedProduct> {
  const out: Record<string, HydratedProduct> = {};
  for (const raw of ids) {
    const id = String(raw || "");
    if (!id || out[id]) continue;
    const o = offersById.get(id);
    if (!o) continue;
    const t = tagsById[id] || fallbackTagsForOffer(o);
    const eta = delivery ? productEtaDays(t, delivery) : null;
    out[id] = {
      product_id: id,
      title: o.title,
      url: o.url,
      image_url: o.image_url || null,
      price_min: o.price_min,
      price_max: o.price_max,
      currency: o.currency,
      currency_symbol: sym,
      available: o.available,
      personalization: t.personalization,
      vibes: t.vibes || [],
      kind: getOfferKind(o),
      options: (o.options || []).filter((op) => op.name !== "Title"),
      eta_days: eta && (eta.standard !== null || eta.express !== null) ? eta : null,
    };
  }
  return out;
}

function turnProductIds(turn: Partial<GiftTurn> | null | undefined): string[] {
  if (!turn) return [];
  const ids: string[] = [];
  for (const l of turn.lanes || []) for (const id of l.product_ids || []) ids.push(String(id));
  for (const p of turn.picks || []) ids.push(String(p.product_id));
  if (turn.stretch_pick?.product_id) ids.push(String(turn.stretch_pick.product_id));
  if (turn.bundle?.hero_product_id) ids.push(String(turn.bundle.hero_product_id));
  for (const a of turn.bundle?.addons || []) ids.push(String(a.product_id));
  return Array.from(new Set(ids.filter(Boolean)));
}

/** Balanced-brace JSON extraction (same approach as /chat), accepting any Gift turn object. */
function extractGiftJson(raw: string): any | null {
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
          return obj && typeof obj === "object" && !Array.isArray(obj) ? obj : null;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

async function fetchUcpCheckout(domain: string, productId: string, profileUrl: string): Promise<string | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3500);
  try {
    const res = await fetch(`https://${domain}/api/ucp/mcp`, {
      method: "POST",
      signal: ctrl.signal,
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
    const ct = res.headers.get("content-type") || "";
    const txt = await res.text();
    let rpc: any = null;
    if (ct.includes("event-stream") || txt.trimStart().startsWith("event:") || txt.trimStart().startsWith("data:")) {
      const dataLine = txt
        .split(/\r?\n/)
        .filter((l) => l.startsWith("data:"))
        .pop();
      if (dataLine) rpc = JSON.parse(dataLine.slice(5).trim());
    } else if (txt.trim()) {
      rpc = JSON.parse(txt);
    }
    const structured =
      rpc?.result?.structuredContent ||
      (rpc?.result?.content?.[0]?.text ? JSON.parse(rpc.result.content[0].text) : null);
    const prod = structured?.product;
    if (!prod) return null;
    const firstAvail = (prod.variants || []).find((v: any) => v.availability?.available) || prod.variants?.[0];
    return typeof firstAvail?.checkout_url === "string" ? firstAvail.checkout_url : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Merge per-item Shopify cart permalinks (https://shop/cart/VARIANT:QTY[,...]) into one bundle cart link. */
function mergeCartPermalinks(urls: (string | null | undefined)[]): string | null {
  const parts: string[] = [];
  let origin: string | null = null;
  let query = "";
  for (const u of urls) {
    if (!u) continue;
    try {
      const parsed = new URL(u);
      const m = parsed.pathname.match(/^\/cart\/([\d:,]+)$/);
      if (!m) return null;
      if (origin && origin !== parsed.origin) return null;
      origin = parsed.origin;
      if (!query) query = parsed.search;
      parts.push(...m[1].split(",").filter(Boolean));
    } catch {
      return null;
    }
  }
  if (!origin || parts.length === 0) return null;
  return `${origin}/cart/${parts.join(",")}${query}`;
}

const EVENT_TYPES = ["intake", "react", "chip", "text", "question", "choose", "accept"] as const;

function sanitizeEvent(raw: any): ShopperEvent | null {
  if (!raw || typeof raw !== "object") return null;
  const type = (EVENT_TYPES as readonly string[]).includes(raw.type) ? (raw.type as ShopperEvent["type"]) : null;
  if (!type) return null;
  const ids = (a: any) => (Array.isArray(a) ? a.map((x) => String(x || "").trim()).filter(Boolean).slice(0, 20) : undefined);
  const ev: ShopperEvent = { type };
  if (raw.fields && typeof raw.fields === "object") ev.fields = raw.fields;
  if (typeof raw.text === "string" && raw.text.trim()) ev.text = raw.text.trim().slice(0, 500);
  const liked = ids(raw.liked);
  const rejected = ids(raw.rejected);
  if (liked?.length) ev.liked = liked;
  if (rejected?.length) ev.rejected = rejected;
  if (typeof raw.chip === "string" && raw.chip.trim()) ev.chip = raw.chip.trim().slice(0, 80);
  if (raw.product_id) ev.product_id = String(raw.product_id).slice(0, 40);
  if (typeof raw.lane_vibe === "string" && raw.lane_vibe.trim()) ev.lane_vibe = raw.lane_vibe.trim().toLowerCase().slice(0, 30);
  if (raw.swap_addon_id) ev.swap_addon_id = String(raw.swap_addon_id).slice(0, 40);
  return ev;
}

function sanitizeState(raw: any): SessionState | null {
  if (!raw || typeof raw !== "object") return null;
  const base = createInitialState(raw.brief && typeof raw.brief === "object" ? raw.brief : null);
  const strArr = (a: any, n: number) => (Array.isArray(a) ? a.map((x) => String(x ?? "")).filter(Boolean).slice(-n) : []);
  const round = Number(raw.round);
  return {
    round: Number.isFinite(round) ? Math.max(0, Math.min(12, Math.floor(round))) : 0,
    stage: (STAGES as readonly string[]).includes(raw.stage) ? (raw.stage as GiftStage) : "intake",
    brief: base.brief,
    shown: Array.isArray(raw.shown)
      ? raw.shown
          .filter((x: any) => x && typeof x === "object" && x.id)
          .slice(-80)
          .map((x: any) => ({ id: String(x.id), vibe: String(x.vibe || ""), round: Number(x.round) || 0 }))
      : [],
    liked: strArr(raw.liked, 40),
    rejected: strArr(raw.rejected, 60),
    chosen_id: raw.chosen_id ? String(raw.chosen_id) : null,
    bundle: raw.bundle && typeof raw.bundle === "object" ? raw.bundle : null,
    history_summary: strArr(raw.history_summary, 6),
  };
}

// ------------------------------------------------------------------ golden overlays
function applySwapsToTurn(turn: GiftTurn, swaps: Record<string, string>): GiftTurn {
  const sw = (id: string) => swaps[id] || id;
  return {
    ...turn,
    lanes: (turn.lanes || []).map((l) => ({ ...l, product_ids: (l.product_ids || []).map(sw) })),
    picks: (turn.picks || []).map((p) => ({ ...p, product_id: sw(p.product_id) })),
    stretch_pick: turn.stretch_pick ? { ...turn.stretch_pick, product_id: sw(turn.stretch_pick.product_id) } : null,
    bundle: turn.bundle
      ? {
          ...turn.bundle,
          hero_product_id: sw(turn.bundle.hero_product_id),
          addons: (turn.bundle.addons || []).map((a) => ({ ...a, product_id: sw(a.product_id) })),
        }
      : null,
  };
}

function applyGoldenEdits(session: GoldenSessionRecord, edits: Record<string, GoldenTurnEdit>, isCustom: boolean) {
  const editedTurns: number[] = [];
  const turns = (session.turns || []).map((t, idx) => {
    const ed = edits[`${session.id}:${idx}`];
    if (!ed) return t;
    editedTurns.push(idx);
    let turn: GiftTurn = { ...t.turn };
    if (ed.product_swaps && Object.keys(ed.product_swaps).length) turn = applySwapsToTurn(turn, ed.product_swaps);
    if (typeof ed.message === "string") turn.message = ed.message;
    if (ed.question !== undefined) turn.question = ed.question;
    if (Array.isArray(ed.nudges)) turn.nudges = ed.nudges;
    if (ed.pick_why) turn.picks = (turn.picks || []).map((p) => (ed.pick_why![p.product_id] ? { ...p, why_it_fits: ed.pick_why![p.product_id] } : p));
    if (ed.pick_why && turn.stretch_pick && ed.pick_why[turn.stretch_pick.product_id]) {
      turn.stretch_pick = { ...turn.stretch_pick, why_it_fits: ed.pick_why[turn.stretch_pick.product_id] };
    }
    if (ed.pick_why && turn.bundle) {
      turn.bundle = {
        ...turn.bundle,
        addons: (turn.bundle.addons || []).map((a) => (ed.pick_why![a.product_id] ? { ...a, why: ed.pick_why![a.product_id] } : a)),
      };
    }
    if (ed.lane_why) turn.lanes = (turn.lanes || []).map((l) => (ed.lane_why![l.vibe] ? { ...l, why: ed.lane_why![l.vibe] } : l));
    return {
      ...t,
      turn,
      applied_swaps: ed.product_swaps || {},
      edit: { author: ed.author, updated_at: ed.updated_at },
    };
  });
  const meta = edits[`${session.id}:meta`];
  const approved = typeof meta?.approved === "boolean" ? meta.approved : session.approved !== false;
  return { ...session, turns, approved, edited_turns: editedTurns, is_edited: editedTurns.length > 0, is_custom: isCustom };
}

function goldenMerged(slug: GiftSlug, studio: Record<string, any>) {
  const base = loadFile<GoldenSessionRecord[]>(slug, "golden_sessions.json", []);
  const edits: Record<string, GoldenTurnEdit> =
    studio.golden_session_edits && typeof studio.golden_session_edits === "object" ? studio.golden_session_edits : {};
  const added: GoldenSessionRecord[] = Array.isArray(studio.golden_sessions_added) ? studio.golden_sessions_added : [];
  return [...added.map((s) => applyGoldenEdits(s, edits, true)), ...base.map((s) => applyGoldenEdits(s, edits, false))];
}

function sessionSummary(s: GoldenSessionRecord & Record<string, any>) {
  const hb = s.hidden_brief || {};
  const first = s.turns?.[0]?.event;
  const bundleTurn = (s.turns || []).find((t) => t.stage === "bundle");
  return {
    id: s.id,
    outcome_round: s.outcome_round,
    category: s.category,
    approved: s.approved !== false,
    is_edited: Boolean(s.is_edited),
    is_custom: Boolean(s.is_custom),
    duplicated_from: s.duplicated_from || null,
    recipient: hb.recipient || first?.fields?.recipient || null,
    occasion: hb.occasion || first?.fields?.occasion || null,
    budget: hb.true_budget || null,
    pincode: hb.pincode || null,
    turns_count: (s.turns || []).length,
    stages: (s.turns || []).map((t) => t.stage),
    opening: first?.text || null,
    hero_product_id: bundleTurn?.turn?.bundle?.hero_product_id || null,
  };
}

function outcomeMatches(s: { outcome_round: number | "special" }, outcome: string) {
  if (!outcome) return true;
  return String(s.outcome_round) === outcome;
}

function sanitizePatch(raw: any): GoldenTurnEdit {
  const p: GoldenTurnEdit = {};
  if (!raw || typeof raw !== "object") return p;
  if (typeof raw.message === "string") p.message = raw.message.slice(0, 600);
  if (raw.question === null || typeof raw.question === "string") p.question = raw.question === null ? null : raw.question.slice(0, 300);
  if (Array.isArray(raw.nudges)) p.nudges = raw.nudges.map((x: any) => String(x || "").trim()).filter(Boolean).slice(0, 4).map((x: string) => x.slice(0, 60));
  const strMap = (m: any, n: number) => {
    if (!m || typeof m !== "object") return undefined;
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(m)) if (typeof v === "string" && v.trim()) out[String(k)] = v.trim().slice(0, n);
    return out;
  };
  const pw = strMap(raw.pick_why, 400);
  const lw = strMap(raw.lane_why, 300);
  const ps = strMap(raw.product_swaps, 40);
  if (pw) p.pick_why = pw;
  if (lw) p.lane_why = lw;
  if (ps) p.product_swaps = ps;
  if (typeof raw.approved === "boolean") p.approved = raw.approved;
  return p;
}

// ------------------------------------------------------------------ routes
const gift = new Hono();

gift.get("/studio/stores/:slug/gift/config", (c) => {
  const slug = c.req.param("slug");
  if (!isGiftStore(slug)) return c.json({ error: "Gift Builder is only available for gift stores" }, 400);
  const meta = getMeta(slug);
  const profile = getBaseProfile(slug);
  return c.json({
    slug,
    name: meta.name,
    domain: meta.domain,
    accent: meta.accent || "#1a1816",
    tagline: meta.tagline || "",
    currency: meta.currency,
    currency_symbol: meta.currency_symbol,
    recipients: RECIPIENTS.filter((r) => r !== "self"),
    occasions: OCCASIONS,
    vibes: VIBES.map((v) => ({ id: v, label: VIBE_LABELS[v] })),
    budget_chips: Array.isArray(profile.budget_chips) ? profile.budget_chips : [],
    budget_sweet_spot: profile.budget_sweet_spot || null,
    supports_pincode: Boolean(getPincodeTable(slug)),
    express_fee: profile.express_fee ?? null,
    cod_fee: profile.cod_fee ?? null,
    signature_vibes: profile.signature_vibes || [],
    default_model: DEFAULT_GIFT_MODEL,
  });
});

gift.get("/studio/stores/:slug/gift/eta", (c) => {
  const slug = c.req.param("slug");
  if (!isGiftStore(slug)) return c.json({ error: "Gift Builder is only available for gift stores" }, 400);
  const pin = String(c.req.query("pin") || "").trim();
  if (!/^[1-9]\d{5}$/.test(pin)) return c.json({ error: "Enter a valid 6-digit PIN code" }, 400);
  const table = getPincodeTable(slug);
  const profile = getBaseProfile(slug);
  if (!table) return c.json({ pincode: pin, supported: false, found: false, delivery: null });
  const delivery = lookupPincode(table, pin);
  return c.json({
    pincode: pin,
    supported: true,
    found: Boolean(delivery),
    delivery,
    express_fee: profile.express_fee ?? null,
    personalized_extra_days: 1,
  });
});

gift.get("/studio/stores/:slug/gift/products", async (c) => {
  const slug = c.req.param("slug");
  if (!isGiftStore(slug)) return c.json({ error: "Gift Builder is only available for gift stores" }, 400);
  const ids = String(c.req.query("ids") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 250);
  const studio = await fetchStudioState(slug);
  const offers = mergedOffers(slug, studio);
  const tagsById = getTagsById(slug, offers);
  const offersById = new Map(offers.map((o) => [String(o.product_id), o]));
  return c.json({ products: hydrateProducts(ids, offersById, tagsById, null, getMeta(slug).currency_symbol) });
});

gift.post("/studio/stores/:slug/gift/turn", async (c) => {
  const slug = c.req.param("slug");
  if (!isGiftStore(slug)) return c.json({ error: "Gift Builder is only available for gift stores (zocivoci, lemonade, confetti)" }, 400);
  const started = Date.now();
  let body: { state?: unknown; event?: unknown; ctx?: AnalyticsCtx; model?: string };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }
  const event = sanitizeEvent(body.event);
  if (!event) return c.json({ error: "event.type must be one of intake|react|chip|text|question|choose|accept" }, 400);

  const guard = await guardWidgetTurn(slug, body.ctx);
  if (!guard.allowed) return c.json({ error: guard.message, rate_limited: true, reason: guard.reason }, guard.status || 429);

  const incoming = sanitizeState(body.state);
  const state = incoming || createInitialState();
  const meta = getMeta(slug);
  const studio = await fetchStudioState(slug);
  const offers = mergedOffers(slug, studio);
  const tagsById = getTagsById(slug, offers);
  const docs = mergedDocs(slug, studio);
  const profile = resolveOwnerNotes(getBaseProfile(slug), docs);
  const pincodeTable = getPincodeTable(slug);

  const stage = decideStage(state, event, tagsById);
  const candidates = buildCandidates(stage, state, offers, tagsById, profile, docs, event, { pincodeTable });
  const prompt = buildTurnPrompt(meta, profile, docs, state, event, candidates);

  const requestedModel = String(body.model || studio.gift_model || DEFAULT_GIFT_MODEL).slice(0, 80);
  let usage = { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };
  let fallback = false;
  let fallbackReason: string | null = null;
  let rawTurn: any = null;

  try {
    const llmBase = (process.env.LLM_BASE_URL || "").replace(/\/+$/, "");
    if (!llmBase) throw new Error("LLM_BASE_URL not configured");
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (process.env.LLM_API_KEY) headers["Authorization"] = `Bearer ${process.env.LLM_API_KEY}`;
    const reqBody = JSON.stringify({
      model: requestedModel,
      temperature: 0.3,
      max_tokens: 900,
      stop: ["<|im_end|>", "<|im_start|>"],
      messages: [
        { role: "system", content: prompt.system },
        { role: "user", content: prompt.user },
      ],
    });
    const ctrl = new AbortController();
    const deadline = setTimeout(() => ctrl.abort(), LLM_TIMEOUT_MS);
    try {
      let llmRes: Response | null = null;
      for (let attempt = 0; attempt < 4; attempt++) {
        llmRes = await fetch(`${llmBase}/chat/completions`, { method: "POST", headers, body: reqBody, signal: ctrl.signal });
        if (llmRes.status !== 503) break;
        await new Promise((r) => setTimeout(r, 2500));
      }
      if (!llmRes || !llmRes.ok) {
        const txt = llmRes ? await llmRes.text() : "No response";
        throw new Error(`LLM upstream HTTP ${llmRes?.status ?? 0}: ${txt.slice(0, 160)}`);
      }
      const j = (await llmRes.json()) as any;
      const content = String(j?.choices?.[0]?.message?.content || "");
      const pt = Number(j?.usage?.prompt_tokens || 0);
      const ct = Number(j?.usage?.completion_tokens || 0);
      usage = { prompt_tokens: pt, completion_tokens: ct, total_tokens: Number(j?.usage?.total_tokens || pt + ct) };
      rawTurn = extractGiftJson(content);
      if (!rawTurn) throw new Error("Model output was not valid JSON");
    } finally {
      clearTimeout(deadline);
    }
  } catch (err) {
    fallback = true;
    const msg = err instanceof Error ? (err.name === "AbortError" ? `LLM timed out after ${LLM_TIMEOUT_MS / 1000}s` : err.message) : "LLM call failed";
    fallbackReason = msg.slice(0, 240);
    rawTurn = engineFallbackTurn(meta, profile, state, event, candidates);
  }

  const { turn, issues } = validateTurn(rawTurn, stage, candidates, state);
  const nextState = applyTurn(state, event, turn, tagsById);

  const offersById = new Map(offers.map((o) => [String(o.product_id), o]));
  const products = hydrateProducts(turnProductIds(turn), offersById, tagsById, candidates.delivery, meta.currency_symbol);

  let bundleCheckoutUrl: string | null = null;
  if (turn.stage === "bundle" && turn.bundle) {
    try {
      const origin = new URL(c.req.url).origin;
      const profileUrl =
        process.env.UCP_AGENT_PROFILE || (/localhost|127\.0\.0\.1/.test(origin) ? PROD_UCP_PROFILE : `${origin}/.well-known/ucp`);
      const ids = [turn.bundle.hero_product_id, ...turn.bundle.addons.map((a) => a.product_id)];
      const urls = await Promise.all(ids.map((id) => fetchUcpCheckout(meta.domain, id, profileUrl)));
      ids.forEach((id, i) => {
        if (products[id]) products[id].checkout_url = urls[i];
      });
      bundleCheckoutUrl = mergeCartPermalinks(urls);
    } catch {
      // UCP enrichment must never fail the turn
    }
  }

  const usedModel = fallback ? "gift-engine-fallback" : requestedModel;
  try {
    await postStudioState(slug, "/chat-log", {
      model: usedModel,
      turns: 1,
      prompt_tokens: usage.prompt_tokens,
      completion_tokens: usage.completion_tokens,
      new_session: incoming === null,
    });
  } catch {
    // usage logging must never fail the turn
  }

  const shownIds = turnProductIds(turn);
  try {
    await logAnalytics(slug, body.ctx, [
      {
        type: "gift_turn",
        props: {
          stage: turn.stage,
          round: nextState.round,
          product_ids: shownIds.slice(0, 16),
          chosen_id: turn.stage === "bundle" ? turn.bundle?.hero_product_id || null : null,
          event_type: event.type,
          event_text: event.text || event.chip || "",
          model: usedModel,
          fallback,
          issues: issues.length,
          latency_ms: Date.now() - started,
          tokens: usage.total_tokens,
        },
      },
    ]);
  } catch {
    // analytics must never fail the turn
  }

  return c.json({
    turn,
    products,
    state: nextState,
    delivery: candidates.delivery,
    bundle_checkout_url: bundleCheckoutUrl,
    meta: {
      stage: turn.stage,
      round: nextState.round,
      issues,
      usage,
      latency_ms: Date.now() - started,
      model: usedModel,
      requested_model: requestedModel,
      fallback,
      fallback_reason: fallbackReason,
      candidate_count: candidates.all_allowed_ids.length,
    },
  });
});

// ---- Golden Conversations
gift.get("/studio/stores/:slug/golden-sessions", async (c) => {
  const slug = c.req.param("slug");
  if (!isGiftStore(slug)) return c.json({ error: "Golden Conversations are only available for gift stores" }, 400);
  const outcome = String(c.req.query("outcome") || "").trim();
  const page = Math.max(1, Number(c.req.query("page") || 1) || 1);
  const pageSize = Math.min(50, Math.max(5, Number(c.req.query("pageSize") || 50) || 50));
  const studio = await fetchStudioState(slug);
  const all = goldenMerged(slug, studio);
  const counts: Record<string, number> = { all: all.length, "1": 0, "2": 0, "3": 0, special: 0, approved: 0, edited: 0 };
  for (const s of all) {
    counts[String(s.outcome_round)] = (counts[String(s.outcome_round)] || 0) + 1;
    if (s.approved) counts.approved++;
    if (s.is_edited) counts.edited++;
  }
  const filtered = all.filter((s) => outcomeMatches(s, outcome));
  return c.json({
    total: filtered.length,
    page,
    pageSize,
    counts,
    items: filtered.slice((page - 1) * pageSize, page * pageSize).map(sessionSummary),
  });
});

gift.get("/studio/stores/:slug/golden-sessions/:id", async (c) => {
  const slug = c.req.param("slug");
  if (!isGiftStore(slug)) return c.json({ error: "Golden Conversations are only available for gift stores" }, 400);
  const id = c.req.param("id");
  const studio = await fetchStudioState(slug);
  const session = goldenMerged(slug, studio).find((s) => s.id === id);
  if (!session) return c.json({ error: "Session not found" }, 404);
  const offers = mergedOffers(slug, studio);
  const tagsById = getTagsById(slug, offers);
  const offersById = new Map(offers.map((o) => [String(o.product_id), o]));
  const ids = new Set<string>();
  for (const t of session.turns) {
    for (const id2 of turnProductIds(t.turn)) ids.add(id2);
    for (const id2 of t.candidates_ids || []) ids.add(String(id2));
    for (const id2 of [...(t.event?.liked || []), ...(t.event?.rejected || []), t.event?.product_id || ""]) if (id2) ids.add(String(id2));
  }
  const delivery = lookupPincode(getPincodeTable(slug), (session.hidden_brief as any)?.pincode || null);
  return c.json({ session, products: hydrateProducts(ids, offersById, tagsById, delivery, getMeta(slug).currency_symbol) });
});

gift.post("/studio/stores/:slug/golden-sessions", async (c) => {
  const slug = c.req.param("slug");
  if (!isGiftStore(slug)) return c.json({ error: "Golden Conversations are only available for gift stores" }, 400);
  let body: any;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }
  const action = String(body?.action || "");
  const sessionId = String(body?.session_id || "").trim();
  const author = String(body?.author || "reviewer").slice(0, 80);
  if (!["edit_turn", "approve", "duplicate", "delete_duplicate"].includes(action)) {
    return c.json({ error: "action must be edit_turn | approve | duplicate | delete_duplicate" }, 400);
  }
  if (!sessionId) return c.json({ error: "session_id required" }, 400);

  const studio = await fetchStudioState(slug);
  const all = goldenMerged(slug, studio);
  const session = all.find((s) => s.id === sessionId);
  if (!session) return c.json({ error: "Session not found" }, 404);

  try {
    if (action === "edit_turn") {
      const ti = Number(body.turn_index);
      if (!Number.isInteger(ti) || ti < 0 || ti >= session.turns.length) return c.json({ error: "turn_index out of range" }, 400);
      if (body.revert === true) {
        await postStudioState(slug, "/golden-session", { action, session_id: sessionId, turn_index: ti, revert: true, author });
        return c.json({ ok: true, reverted: true });
      }
      const patch = sanitizePatch(body.patch);
      if (patch.product_swaps) {
        // Swaps are validated against the ORIGINAL turn's ids and its stored candidate set.
        const base = [
          ...(Array.isArray(studio.golden_sessions_added) ? studio.golden_sessions_added : []),
          ...loadFile<GoldenSessionRecord[]>(slug, "golden_sessions.json", []),
        ].find((s: GoldenSessionRecord) => s.id === sessionId);
        const origTurn = base?.turns?.[ti];
        const allowed = new Set((origTurn?.candidates_ids || []).map(String));
        const present = new Set(turnProductIds(origTurn?.turn));
        for (const [from, to] of Object.entries(patch.product_swaps)) {
          if (!present.has(from)) return c.json({ error: `Product ${from} is not shown in turn ${ti}` }, 400);
          if (!allowed.has(to)) return c.json({ error: `Product ${to} is not in this turn's candidate set; swaps are limited to candidates_ids` }, 400);
        }
      }
      if (Object.keys(patch).length === 0) return c.json({ error: "patch is empty" }, 400);
      await postStudioState(slug, "/golden-session", { action, session_id: sessionId, turn_index: ti, patch, author });
      return c.json({ ok: true });
    }
    if (action === "approve") {
      const approved = body.approved === undefined ? true : Boolean(body.approved);
      await postStudioState(slug, "/golden-session", { action, session_id: sessionId, approved, author });
      return c.json({ ok: true, approved });
    }
    if (action === "delete_duplicate") {
      if (!session.is_custom) return c.json({ error: "Only duplicated sessions can be deleted" }, 400);
      await postStudioState(slug, "/golden-session", { action, session_id: sessionId, author });
      return c.json({ ok: true });
    }
    // duplicate: snapshot the merged (edited) session as a new editable copy
    const newId = `${sessionId.replace(/-D[0-9a-f]{4}$/i, "")}-D${Math.random().toString(16).slice(2, 6)}`;
    const copy: GoldenSessionRecord = {
      id: newId,
      outcome_round: session.outcome_round,
      category: session.category,
      approved: false,
      hidden_brief: session.hidden_brief,
      duplicated_from: sessionId,
      created_at: new Date().toISOString(),
      turns: session.turns.map((t) => ({ event: t.event, stage: t.stage, candidates_ids: t.candidates_ids || [], turn: t.turn })),
    };
    await postStudioState(slug, "/golden-session", { action, session_id: sessionId, session: copy, author });
    return c.json({ ok: true, id: newId });
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : "Failed to save" }, 502);
  }
});

// ---- Test suite (read-only)
gift.get("/studio/stores/:slug/test-sessions", (c) => {
  const slug = c.req.param("slug");
  if (!isGiftStore(slug)) return c.json({ error: "Test suite is only available for gift stores" }, 400);
  const outcome = String(c.req.query("outcome") || "").trim();
  const category = String(c.req.query("category") || "").trim();
  const q = String(c.req.query("q") || "").trim().toLowerCase();
  const page = Math.max(1, Number(c.req.query("page") || 1) || 1);
  const all = loadFile<GoldenSessionRecord[]>(slug, "test_sessions.json", []);
  const byOutcome: Record<string, number> = { "1": 0, "2": 0, "3": 0, special: 0 };
  const byCategory: Record<string, number> = {};
  for (const s of all) {
    byOutcome[String(s.outcome_round)] = (byOutcome[String(s.outcome_round)] || 0) + 1;
    byCategory[s.category] = (byCategory[s.category] || 0) + 1;
  }
  const filtered = all.filter((s) => {
    if (!outcomeMatches(s, outcome)) return false;
    if (category && s.category !== category) return false;
    if (q) {
      const hb = s.hidden_brief || {};
      const hay = [
        s.id,
        s.category,
        hb.recipient,
        hb.occasion,
        hb.pincode,
        ...(s.turns || []).map((t) => `${t.event?.text || ""} ${t.event?.chip || ""} ${t.turn?.message || ""}`),
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  return c.json({
    total: filtered.length,
    page,
    pageSize: PAGE_SIZE,
    summary: { total: all.length, by_outcome: byOutcome, by_category: byCategory },
    items: filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((s) => ({ ...sessionSummary(s), seed: s.seed ?? null })),
  });
});

gift.get("/studio/stores/:slug/test-sessions/:id", async (c) => {
  const slug = c.req.param("slug");
  if (!isGiftStore(slug)) return c.json({ error: "Test suite is only available for gift stores" }, 400);
  const id = c.req.param("id");
  const session = loadFile<GoldenSessionRecord[]>(slug, "test_sessions.json", []).find((s) => s.id === id);
  if (!session) return c.json({ error: "Session not found" }, 404);
  const studio = await fetchStudioState(slug);
  const offers = mergedOffers(slug, studio);
  const tagsById = getTagsById(slug, offers);
  const offersById = new Map(offers.map((o) => [String(o.product_id), o]));
  const ids = new Set<string>();
  for (const t of session.turns) {
    for (const id2 of turnProductIds(t.turn)) ids.add(id2);
    for (const id2 of [...(t.event?.liked || []), ...(t.event?.rejected || []), t.event?.product_id || ""]) if (id2) ids.add(String(id2));
  }
  const delivery = lookupPincode(getPincodeTable(slug), (session.hidden_brief as any)?.pincode || null);
  return c.json({ session, products: hydrateProducts(ids, offersById, tagsById, delivery, getMeta(slug).currency_symbol) });
});

// ---- Evals + model routing
gift.get("/studio/stores/:slug/gift-eval", async (c) => {
  const slug = c.req.param("slug");
  if (!isGiftStore(slug)) return c.json({ error: "Gift evals are only available for gift stores" }, 400);
  const report = loadFile<any>(slug, "gift_eval_report.json", null);
  const studio = await fetchStudioState(slug);
  return c.json({
    report: report || null,
    gift_model: studio.gift_model || DEFAULT_GIFT_MODEL,
    models_registry: Array.isArray(studio.models_registry) ? studio.models_registry : [],
  });
});

gift.post("/studio/stores/:slug/promote-gift", async (c) => {
  const slug = c.req.param("slug");
  if (!isGiftStore(slug)) return c.json({ error: "Gift model routing is only available for gift stores" }, 400);
  const body = await c.req.json<{ model_id?: string; actor?: string }>().catch(() => ({}) as { model_id?: string; actor?: string });
  const modelId = String(body.model_id || "").trim();
  if (!modelId) return c.json({ error: "model_id required" }, 400);
  try {
    const updated = await postStudioState(slug, "/gift-model", { model_id: modelId, actor: (body.actor || "reviewer").slice(0, 80) });
    return c.json({ ok: true, gift_model: updated.gift_model });
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : "Failed to promote gift model" }, 400);
  }
});

export default gift;
