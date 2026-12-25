import { Hono } from "hono";
import type { Context } from "hono";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  getAnalyticsStore,
  getSiteConfig,
  guardWidgetTurn,
  hostAllowed,
  primeSiteConfig,
  sanitizeCtx,
  sanitizeEvents,
  type AnalyticsCtx,
  type GuardResult,
} from "./analytics.js";

// Widget collector + install/analytics endpoints. Mounted in api/index.ts with `app.route("/", analyticsRoutes)`
// (the parent app has basePath("/api"), so paths below become /api/t, /api/widget/..., /api/studio/...).

export async function checkWidgetRateLimit(slug: string, ctx: AnalyticsCtx | undefined): Promise<GuardResult> {
  return guardWidgetTurn(slug, ctx);
}

let cachedWidgetVersion: string | null = null;
function getWidgetVersion(): string {
  if (cachedWidgetVersion) return cachedWidgetVersion;
  if (process.env.WIDGET_VERSION) {
    cachedWidgetVersion = process.env.WIDGET_VERSION;
    return cachedWidgetVersion;
  }
  const candidates = [
    resolve(process.cwd(), "dist", "widget-version.json"),
    resolve(process.cwd(), "apps", "model-studio", "dist", "widget-version.json"),
  ];
  const found = candidates.find((p) => existsSync(p));
  if (found) {
    try {
      const parsed = JSON.parse(readFileSync(found, "utf-8")) as { app_version?: string };
      if (parsed.app_version) {
        cachedWidgetVersion = parsed.app_version;
        return cachedWidgetVersion;
      }
    } catch {
      // fall through
    }
  }
  return (process.env.VERCEL_GIT_COMMIT_SHA || "dev").slice(0, 10);
}

const SLUGS = ["zocivoci", "lemonade", "confetti", "robocraze", "pimoroni"] as const;
const PUBLIC_BASE = (process.env.PUBLIC_BASE_URL || "https://buildmate-model-studio.vercel.app").replace(/\/+$/, "");
const MAX_BODY = 64 * 1024;
const MAX_EVENTS = 50;
const PRIVACY_NOTICE = "Chats are reviewed to improve recommendations.";

interface MetaLite {
  slug: string;
  name: string;
  domain: string;
  vertical: "gifts" | "electronics";
  currency: string;
  currency_symbol: string;
  accent: string;
  tagline: string;
}

const metaCache = new Map<string, MetaLite>();
function loadMeta(slug: string): MetaLite | null {
  if (metaCache.has(slug)) return metaCache.get(slug)!;
  const candidates = [
    resolve(process.cwd(), "data", slug, "store_meta.json"),
    resolve(process.cwd(), "apps", "model-studio", "data", slug, "store_meta.json"),
  ];
  const found = candidates.find((p) => existsSync(p));
  if (!found) return null;
  const m = JSON.parse(readFileSync(found, "utf-8")) as MetaLite;
  metaCache.set(slug, m);
  return m;
}

function validSlug(slug: string): boolean {
  return (SLUGS as readonly string[]).includes(slug);
}

const STARTERS: Record<string, string[]> = {
  zocivoci: ["Anniversary photo lamp under ₹1500", "Gift for a friend who loves music", "Custom caricature for my parents"],
  lemonade: ["Personalised gift for my boss under ₹1500", "Custom embosser for a book lover", "Housewarming gift idea"],
  confetti: ["Birthday hamper for my best friend", "Romantic anniversary hamper under ₹2000", "Corporate gift boxes"],
  robocraze: ["Breadboard for Arduino under ₹150", "Which resistor for a 5mm LED on 5V?", "Jumper wires for Raspberry Pi Pico"],
  pimoroni: ["Mini breadboard for Raspberry Pi Pico", "LED pack under £5", "What resistor for an LED on 3.3V?"],
};

function hostFromUrl(u: string | undefined | null): string {
  if (!u || u === "null") return "";
  try {
    return new URL(u).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function requestHost(c: Context, ctx: AnalyticsCtx, allowPageUrlFallback: boolean): string {
  const origin = c.req.header("origin");
  const oh = hostFromUrl(origin);
  if (oh) return oh;
  const rh = hostFromUrl(c.req.header("referer"));
  if (rh) return rh;
  // Shopify custom pixels run in a sandboxed iframe (Origin: null); fall back to the page URL they report.
  return allowPageUrlFallback ? hostFromUrl(ctx.page_url) : "";
}

// ---------------------------------------------------------------- snippet generators
function scriptSnippet(slug: string, key: string, accent: string): string {
  return `<script src="${PUBLIC_BASE}/widget.js" data-store="${slug}" data-key="${key}" data-position="right" data-accent="${accent}" async></script>`;
}

function purchaseSnippet(currency: string): string {
  return [
    "<!-- Thank-you / order-confirmation page (non-Shopify sites) -->",
    "<script>",
    "  (window.BuildMate ? Promise.resolve() : new Promise(function (r) { window.addEventListener('buildmate:ready', r, { once: true }); }))",
    "    .then(function () {",
    "      window.BuildMate.track('purchase', {",
    "        order_id: 'ORDER-1234',          // your order number",
    "        value: 2499.00,                  // order total",
    `        currency: '${currency}',`,
    "        product_ids: ['8882773983387']   // product ids in the order",
    "      });",
    "    });",
    "</script>",
  ].join("\n");
}

function pixelCode(slug: string, key: string, storeName: string): string {
  const cfg = JSON.stringify({ endpoint: `${PUBLIC_BASE}/api/t`, slug, key });
  return [
    `// BuildMate shopping-assistant analytics pixel for ${storeName}`,
    "// Shopify Admin -> Settings -> Customer events -> Add custom pixel -> paste -> Save -> Connect.",
    "// Set Customer privacy -> Permission: \"Analytics\" so it only runs for visitors who allow analytics.",
    `const BM = ${cfg};`,
    "",
    "async function bmIds(event) {",
    "  let sid = await browser.cookie.get('_bm_sid');",
    "  const vid = await browser.cookie.get('_bm_vid');",
    "  if (!sid) {",
    "    const attrs = (event && event.data && event.data.checkout && event.data.checkout.attributes) || [];",
    "    const a = attrs.find(function (x) { return x && x.key === 'buildmate_session'; });",
    "    if (a) sid = a.value;",
    "  }",
    "  return { sid: sid || '', vid: vid || '' };",
    "}",
    "",
    "async function bmSend(type, props, event) {",
    "  try {",
    "    const ids = await bmIds(event);",
    "    if (!ids.sid) return; // visitor never loaded the assistant: nothing to attribute",
    "    const doc = (event && event.context && event.context.document) || {};",
    "    const body = {",
    "      site_key: BM.key, slug: BM.slug,",
    "      ctx: { bm_sid: ids.sid, bm_vid: ids.vid, page_url: (doc.location && doc.location.href) || '', referrer: doc.referrer || '', source: 'shopify_pixel' },",
    "      events: [{ type: type, ts: event && event.timestamp, props: Object.assign({ source: 'shopify_pixel' }, props) }]",
    "    };",
    "    fetch(BM.endpoint, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) });",
    "  } catch (e) {}",
    "}",
    "",
    "function bmLineIds(items) {",
    "  return (items || []).map(function (li) { return li && li.variant && li.variant.product && String(li.variant.product.id); }).filter(Boolean);",
    "}",
    "",
    "analytics.subscribe('page_viewed', function (e) {",
    "  bmSend('page_view', { url: e.context.document.location.href, title: e.context.document.title }, e);",
    "});",
    "analytics.subscribe('product_viewed', function (e) {",
    "  const v = e.data.productVariant || {};",
    "  bmSend('product_view', { product_id: v.product && String(v.product.id), title: v.product && v.product.title, value: v.price && v.price.amount }, e);",
    "});",
    "analytics.subscribe('collection_viewed', function (e) {",
    "  bmSend('collection_viewed', { title: e.data.collection && e.data.collection.title }, e);",
    "});",
    "analytics.subscribe('search_submitted', function (e) {",
    "  bmSend('search_submitted', { query: e.data.searchResult && e.data.searchResult.query }, e);",
    "});",
    "analytics.subscribe('product_added_to_cart', function (e) {",
    "  const line = e.data.cartLine || {};",
    "  const v = line.merchandise || {};",
    "  bmSend('add_to_cart', { product_id: v.product && String(v.product.id), quantity: line.quantity, value: line.cost && line.cost.totalAmount && line.cost.totalAmount.amount }, e);",
    "});",
    "analytics.subscribe('checkout_started', function (e) {",
    "  const co = e.data.checkout || {};",
    "  bmSend('checkout_started', { value: co.totalPrice && co.totalPrice.amount, currency: co.currencyCode, product_ids: bmLineIds(co.lineItems) }, e);",
    "});",
    "analytics.subscribe('checkout_completed', function (e) {",
    "  const co = e.data.checkout || {};",
    "  bmSend('purchase', {",
    "    order_id: (co.order && co.order.id) || co.token,",
    "    value: co.totalPrice && co.totalPrice.amount,",
    "    currency: co.currencyCode,",
    "    product_ids: bmLineIds(co.lineItems)",
    "  }, e);",
    "});",
  ].join("\n");
}

// ---------------------------------------------------------------- routes
const r = new Hono();

// Public collector used by widget.js (sendBeacon text/plain => no CORS preflight) and the Shopify custom pixel.
r.post("/t", async (c) => {
  const len = Number(c.req.header("content-length") || 0);
  if (len > MAX_BODY) return c.json({ error: "Payload too large" }, 413);
  const raw = await c.req.text();
  if (Buffer.byteLength(raw, "utf8") > MAX_BODY) return c.json({ error: "Payload too large" }, 413);
  let body: any;
  try {
    body = JSON.parse(raw);
  } catch {
    return c.json({ error: "Invalid JSON" }, 400);
  }
  const slug = String(body?.slug || "");
  if (!validSlug(slug)) return c.json({ error: "Unknown store" }, 404);
  if (!Array.isArray(body.events)) return c.json({ error: "events[] required" }, 400);
  if (body.events.length > MAX_EVENTS) return c.json({ error: `Max ${MAX_EVENTS} events per batch` }, 413);

  const cfg = await getSiteConfig(slug);
  if (!cfg) return c.json({ error: "Analytics temporarily unavailable" }, 503);
  if (String(body.site_key || "") !== cfg.site_key) return c.json({ error: "Invalid site key" }, 403);

  const ctx = sanitizeCtx(body.ctx);
  const fromPixel = (body.ctx && body.ctx.source === "shopify_pixel") || false;
  const host = requestHost(c, ctx, fromPixel);
  if (!hostAllowed(host, cfg.allowed_domains)) return c.json({ error: "Origin not allowed", host }, 403);

  if (ctx.consent === false) return c.json({ ok: true, accepted: 0, reason: "consent_denied" }, 202);
  if (!ctx.bm_sid) return c.json({ error: "ctx.bm_sid required" }, 400);
  const events = sanitizeEvents(body.events);
  if (!events.length) return c.json({ ok: true, accepted: 0 }, 202);
  const ok = await getAnalyticsStore().ingest(slug, ctx, events, { origin_host: host }, 8000);
  return c.json({ ok, accepted: ok ? events.length : 0 }, ok ? 202 : 502);
});

// Public widget config (no secrets). ?key= is checked when provided; ?demo=1 also returns the site key for the demo page.
r.get("/widget/config/:slug", async (c) => {
  const slug = c.req.param("slug");
  if (!validSlug(slug)) return c.json({ error: "Unknown store" }, 404);
  const meta = loadMeta(slug);
  if (!meta) return c.json({ error: "Store metadata missing" }, 404);
  const key = c.req.query("key") || "";
  const cfg = await getSiteConfig(slug);
  if (key && cfg && key !== cfg.site_key) return c.json({ error: "Invalid site key" }, 403);
  const isGift = meta.vertical === "gifts";
  // short cache so the kill switch / rollout % take effect within ~1 minute
  c.header("Cache-Control", "public, max-age=60, s-maxage=60");
  return c.json({
    slug,
    name: meta.name,
    domain: meta.domain,
    vertical: meta.vertical,
    accent: meta.accent,
    currency: meta.currency,
    currency_symbol: meta.currency_symbol,
    tagline: meta.tagline,
    mode: isGift ? "gift" : "chat",
    launcher_label: isGift ? "Find the perfect gift" : "Ask our product expert",
    greeting: isGift
      ? `Hi! Tell me who you're shopping for and I'll pick out gifts from ${meta.name}.`
      : `Hi! I'm the ${meta.name} product expert. Ask me about parts, specs or compatibility.`,
    starters: STARTERS[slug] || [],
    privacy_notice: PRIVACY_NOTICE,
    enabled: cfg ? cfg.enabled !== false : true,
    rollout_pct: cfg ? (typeof cfg.rollout_pct === "number" ? cfg.rollout_pct : 100) : 100,
    widget_version: getWidgetVersion(),
    ...(c.req.query("demo") === "1" && cfg ? { site_key: cfg.site_key } : {}),
  });
});

// Fire-and-forget warm-up: wakes the Modal LLM container when the shopper hovers/opens the launcher.
r.get("/widget/warm/:slug", async (c) => {
  const slug = c.req.param("slug");
  if (!validSlug(slug)) return c.json({ error: "Unknown store" }, 404);
  const llmBase = (process.env.LLM_BASE_URL || "").replace(/\/+$/, "");
  if (!llmBase) return c.json({ ok: false, reason: "llm_not_configured" }, 202);
  const headers: Record<string, string> = {};
  if (process.env.LLM_API_KEY) headers["Authorization"] = `Bearer ${process.env.LLM_API_KEY}`;
  let warm = false;
  try {
    const res = await fetch(`${llmBase}/models`, { headers, signal: AbortSignal.timeout(2500) });
    warm = res.ok;
  } catch {
    // cold container still booting: the request has already triggered the spin-up
  }
  c.header("Cache-Control", "no-store");
  return c.json({ ok: true, warm }, 202);
});

r.get("/studio/stores/:slug/install", async (c) => {
  const slug = c.req.param("slug");
  if (!validSlug(slug)) return c.json({ error: "Store not found" }, 404);
  const meta = loadMeta(slug);
  const store = getAnalyticsStore();
  const [cfg, sum] = await Promise.all([getSiteConfig(slug, { fresh: true }), store.summary(slug, 1, false)]);
  if (!cfg) return c.json({ error: "Analytics service unreachable" }, 502);
  const seen = Object.entries(cfg.seen || {})
    .map(([host, v]) => ({ host, ...v }))
    .sort((a, b) => String(b.last_ts).localeCompare(String(a.last_ts)));
  const today = new Date().toISOString().slice(0, 10);
  return c.json({
    slug,
    store_name: meta?.name || slug,
    domain: meta?.domain || "",
    platform: "shopify",
    site_key: cfg.site_key,
    allowed_domains: cfg.allowed_domains,
    daily_llm_turn_cap: cfg.daily_llm_turn_cap,
    session_hourly_turn_cap: cfg.session_hourly_turn_cap,
    enabled: cfg.enabled !== false,
    rollout_pct: typeof cfg.rollout_pct === "number" ? cfg.rollout_pct : 100,
    widget_src: `${PUBLIC_BASE}/widget.js`,
    widget_version: getWidgetVersion(),
    snippet: scriptSnippet(slug, cfg.site_key, meta?.accent || "#1a1816"),
    pixel_code: pixelCode(slug, cfg.site_key, meta?.name || slug),
    purchase_snippet: purchaseSnippet(meta?.currency || "INR"),
    demo_url: `/demo/${slug}`,
    storage: store.name,
    health: {
      seen,
      events_today: seen.reduce((n, s) => n + (s.today_day === today ? Number(s.today || 0) : 0), 0),
      llm_turns_today: sum?.ops?.llm_turns ?? 0,
      consent_denied_share: sum?.derived?.consent_denied_share ?? 0,
      consent_denied_turns_today: sum?.ops?.consent_denied_turns ?? 0,
      blocked_turns_today: sum?.ops?.blocked_turns ?? 0,
    },
    retention_days: 90,
  });
});

r.post("/studio/stores/:slug/install", async (c) => {
  const slug = c.req.param("slug");
  if (!validSlug(slug)) return c.json({ error: "Store not found" }, 404);
  const body = await c.req.json<{
    allowed_domains?: string[];
    daily_llm_turn_cap?: number;
    session_hourly_turn_cap?: number;
    enabled?: boolean;
    rollout_pct?: number;
  }>();
  const patch: Record<string, unknown> = {};
  if (typeof body.enabled === "boolean") patch.enabled = body.enabled;
  if (body.rollout_pct !== undefined) patch.rollout_pct = Math.max(0, Math.min(100, Math.round(Number(body.rollout_pct) || 0)));
  if (Array.isArray(body.allowed_domains)) patch.allowed_domains = body.allowed_domains.map((d) => String(d)).slice(0, 30);
  if (body.daily_llm_turn_cap !== undefined) patch.daily_llm_turn_cap = Number(body.daily_llm_turn_cap);
  if (body.session_hourly_turn_cap !== undefined) patch.session_hourly_turn_cap = Number(body.session_hourly_turn_cap);
  const cfg = await getAnalyticsStore().setConfig(slug, patch);
  if (!cfg) return c.json({ error: "Failed to update install settings" }, 502);
  primeSiteConfig(slug, cfg);
  return c.json({
    ok: true,
    allowed_domains: cfg.allowed_domains,
    daily_llm_turn_cap: cfg.daily_llm_turn_cap,
    enabled: cfg.enabled !== false,
    rollout_pct: cfg.rollout_pct ?? 100,
  });
});

function intQ(c: Context, name: string, def: number, min: number, max: number): number {
  const n = Number(c.req.query(name) || def);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : def;
}

r.get("/studio/stores/:slug/analytics", async (c) => {
  const slug = c.req.param("slug");
  if (!validSlug(slug)) return c.json({ error: "Store not found" }, 404);
  const days = intQ(c, "days", 7, 1, 90);
  const includeTest = c.req.query("include_test") === "1" || c.req.query("include_test") === "true";
  const sum = await getAnalyticsStore().summary(slug, days, includeTest);
  if (!sum) return c.json({ error: "Analytics service unreachable" }, 502);
  return c.json(sum);
});

r.get("/studio/stores/:slug/analytics/sessions", async (c) => {
  const slug = c.req.param("slug");
  if (!validSlug(slug)) return c.json({ error: "Store not found" }, 404);
  const res = await getAnalyticsStore().sessions(slug, {
    days: intQ(c, "days", 7, 1, 90),
    filter: (c.req.query("filter") || "all").slice(0, 20),
    includeTest: c.req.query("include_test") === "1" || c.req.query("include_test") === "true",
    page: intQ(c, "page", 1, 1, 10000),
    pageSize: intQ(c, "page_size", 25, 5, 100),
  });
  if (!res) return c.json({ error: "Analytics service unreachable" }, 502);
  return c.json(res);
});

r.get("/studio/stores/:slug/analytics/session/:sid", async (c) => {
  const slug = c.req.param("slug");
  if (!validSlug(slug)) return c.json({ error: "Store not found" }, 404);
  const s = await getAnalyticsStore().session(slug, c.req.param("sid"));
  if (!s) return c.json({ error: "Session not found" }, 404);
  return c.json(s);
});

r.delete("/studio/stores/:slug/analytics/test-data", async (c) => {
  const slug = c.req.param("slug");
  if (!validSlug(slug)) return c.json({ error: "Store not found" }, 404);
  const res = await getAnalyticsStore().deleteTestData(slug);
  if (!res) return c.json({ error: "Analytics service unreachable" }, 502);
  return c.json(res);
});

export default r;
