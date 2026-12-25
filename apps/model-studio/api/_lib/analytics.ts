// Analytics contract shared by the Gift Builder routes and the widget/analytics layer.
// Keep the exported names/signatures `AnalyticsCtx`, `AnalyticsEvent`, `logAnalytics(slug, ctx, events)` stable:
// other routes (e.g. /gift/turn) import them.
//
// Storage is behind the small `AnalyticsStore` interface. Today it is backed by the Modal service
// `buildmate-model-studio-analytics` (deploy/modal-studio/serve_analytics.py, modal.Dict storage).
// To move to Postgres/PostHog later, implement `AnalyticsStore` and return it from `getAnalyticsStore()`.

export interface AnalyticsCtx {
  site_key?: string; // public per-store site key (pk_<slug>_...)
  bm_sid?: string; // session id (_bm_sid cookie, 30-min inactivity)
  bm_vid?: string; // visitor id (_bm_vid cookie, 1 year)
  page_url?: string;
  source?: "widget" | "studio_test" | "demo";
  // Optional extras sent by the widget loader (all anonymous):
  referrer?: string;
  utm?: Record<string, string>;
  device?: string; // mobile | tablet | desktop
  consent?: boolean; // false => analytics processing not allowed: log nothing (the widget still works)
  variant?: string; // "widget" | "holdout" (staged rollout / lift test bucket)
}

export interface AnalyticsEvent {
  type: string; // e.g. page_view, widget_open, gift_intake, gift_react, gift_choose, bundle_shown, chat_message, product_click, add_to_cart, checkout_click, checkout_started, purchase
  ts?: string; // ISO timestamp (server fills if missing)
  props?: Record<string, unknown>;
}

export interface SiteConfig {
  slug: string;
  site_key: string;
  allowed_domains: string[];
  daily_llm_turn_cap: number;
  session_hourly_turn_cap: number;
  enabled?: boolean;
  rollout_pct?: number;
  created_at?: string;
  updated_at?: string;
  seen?: Record<string, { last_ts: string; events: number; today?: number; today_day?: string; first_ts?: string }>;
}

export interface GuardResult {
  allowed: boolean;
  status?: 403 | 429;
  reason?: string;
  message?: string;
}

/** Storage abstraction — swap the Modal implementation for Postgres/PostHog later. */
export interface AnalyticsStore {
  readonly name: string;
  ingest(slug: string, ctx: AnalyticsCtx, events: AnalyticsEvent[], meta?: { origin_host?: string }, timeoutMs?: number): Promise<boolean>;
  getConfig(slug: string): Promise<SiteConfig | null>;
  setConfig(slug: string, patch: Partial<Pick<SiteConfig, "allowed_domains" | "daily_llm_turn_cap" | "session_hourly_turn_cap" | "enabled" | "rollout_pct">> & { rotate_key?: boolean }): Promise<SiteConfig | null>;
  guard(slug: string, sid: string, consent: boolean): Promise<{ allowed: boolean; reason?: string; limit?: number } | null>;
  summary(slug: string, days: number, includeTest: boolean): Promise<any>;
  sessions(slug: string, q: { days: number; filter: string; includeTest: boolean; page: number; pageSize: number }): Promise<any>;
  session(slug: string, sid: string): Promise<any | null>;
  deleteTestData(slug: string): Promise<any>;
}

export const DEFAULT_ANALYTICS_BASE_URL = "https://ddk220-light--buildmate-model-studio-analytics-web.modal.run";

function baseUrl(): string {
  return (process.env.ANALYTICS_BASE_URL || DEFAULT_ANALYTICS_BASE_URL).replace(/\/+$/, "");
}

function authHeaders(): Record<string, string> {
  const h: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.STATE_API_KEY) h["x-state-key"] = process.env.STATE_API_KEY;
  return h;
}

async function call<T>(method: string, path: string, body?: unknown, timeoutMs = 8000): Promise<T | null> {
  try {
    const res = await fetch(`${baseUrl()}${path}`, {
      method,
      headers: authHeaders(),
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

class ModalAnalyticsStore implements AnalyticsStore {
  readonly name = "modal-dict";
  async ingest(slug: string, ctx: AnalyticsCtx, events: AnalyticsEvent[], meta?: { origin_host?: string }, timeoutMs = 2500) {
    const r = await call<{ ok: boolean }>("POST", `/ingest/${encodeURIComponent(slug)}`, { ctx, events, meta: meta || {} }, timeoutMs);
    return Boolean(r?.ok);
  }
  getConfig(slug: string) {
    return call<SiteConfig>("GET", `/config/${encodeURIComponent(slug)}`, undefined, 6000);
  }
  setConfig(slug: string, patch: Record<string, unknown>) {
    return call<SiteConfig>("POST", `/config/${encodeURIComponent(slug)}`, patch, 8000);
  }
  guard(slug: string, sid: string, consent: boolean) {
    return call<{ allowed: boolean; reason?: string; limit?: number }>("POST", `/guard/${encodeURIComponent(slug)}`, { sid, consent }, 2500);
  }
  summary(slug: string, days: number, includeTest: boolean) {
    return call<any>("GET", `/summary/${encodeURIComponent(slug)}?days=${days}&include_test=${includeTest}`, undefined, 15000);
  }
  sessions(slug: string, q: { days: number; filter: string; includeTest: boolean; page: number; pageSize: number }) {
    const qs = new URLSearchParams({
      days: String(q.days),
      filter: q.filter,
      include_test: String(q.includeTest),
      page: String(q.page),
      page_size: String(q.pageSize),
    });
    return call<any>("GET", `/sessions/${encodeURIComponent(slug)}?${qs}`, undefined, 15000);
  }
  session(slug: string, sid: string) {
    return call<any>("GET", `/session/${encodeURIComponent(slug)}/${encodeURIComponent(sid)}`, undefined, 10000);
  }
  deleteTestData(slug: string) {
    return call<any>("DELETE", `/test-data/${encodeURIComponent(slug)}`, undefined, 30000);
  }
}

let storeSingleton: AnalyticsStore | null = null;
export function getAnalyticsStore(): AnalyticsStore {
  if (!storeSingleton) storeSingleton = new ModalAnalyticsStore();
  return storeSingleton;
}

// ---------------------------------------------------------------- site config cache
const cfgCache = new Map<string, { at: number; cfg: SiteConfig }>();
export async function getSiteConfig(slug: string, opts: { fresh?: boolean } = {}): Promise<SiteConfig | null> {
  const hit = cfgCache.get(slug);
  if (!opts.fresh && hit && Date.now() - hit.at < 60_000) return hit.cfg;
  const cfg = await getAnalyticsStore().getConfig(slug);
  if (cfg && cfg.site_key) {
    cfgCache.set(slug, { at: Date.now(), cfg });
    return cfg;
  }
  return hit?.cfg || null;
}
export function primeSiteConfig(slug: string, cfg: SiteConfig | null) {
  if (cfg && cfg.site_key) cfgCache.set(slug, { at: Date.now(), cfg });
}

export function hostAllowed(host: string, domains: string[]): boolean {
  const h = (host || "").toLowerCase().replace(/:\d+$/, "");
  if (!h) return false;
  return (domains || []).some((d) => {
    const dd = String(d || "").toLowerCase();
    if (!dd) return false;
    if (dd.startsWith("*.")) return h === dd.slice(2) || h.endsWith(dd.slice(1));
    return h === dd;
  });
}

// ---------------------------------------------------------------- PII scrub
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9-]+(?:\.[A-Z0-9-]+)*\.[A-Z]{2,}/gi;
const PHONEISH_RE = /\+?\d[\d\s().-]{7,}\d/g;
const SENSITIVE_PARAM_RE = /email|e-mail|phone|mobile|tel|whatsapp|name|address|addr|zip|postal|token|password|pass|auth|customer/i;
const ID_KEYS = new Set([
  "product_id", "product_ids", "variant_id", "order_id", "sid", "vid", "bm_sid", "bm_vid", "currency", "handle",
  "id", "ids", "matched_ids", "site_key", "slug", "value", "ts",
]);
const URL_KEYS = new Set(["url", "page_url", "referrer", "href", "landing_url", "link"]);

/** Replace emails and phone/card-like digit runs (9+ digits) in free text. */
export function scrubPII(text: string): string {
  if (!text) return text;
  return String(text)
    .replace(EMAIL_RE, "[email]")
    .replace(PHONEISH_RE, (m) => {
      const digits = m.replace(/\D/g, "").length;
      return digits >= 9 ? "[number]" : m;
    });
}

export function scrubUrl(url: string): string {
  if (!url) return url;
  const s = String(url).slice(0, 1000);
  try {
    const u = new URL(s);
    for (const [k, v] of [...u.searchParams.entries()]) {
      if (SENSITIVE_PARAM_RE.test(k) || EMAIL_RE.test(v)) u.searchParams.set(k, "[redacted]");
      EMAIL_RE.lastIndex = 0;
    }
    u.username = "";
    u.password = "";
    return u.toString().replace(EMAIL_RE, "[email]");
  } catch {
    return s.replace(EMAIL_RE, "[email]");
  }
}

export function scrubValue(key: string, v: unknown, depth = 0): unknown {
  if (v === null || v === undefined) return v;
  if (typeof v === "number" || typeof v === "boolean") return v;
  if (typeof v === "string") {
    const s = v.slice(0, 2000);
    if (ID_KEYS.has(key)) return s.slice(0, 120);
    if (URL_KEYS.has(key)) return scrubUrl(s);
    return scrubPII(s);
  }
  if (Array.isArray(v)) {
    if (depth > 2) return undefined;
    return v.slice(0, 30).map((x) => scrubValue(key, x, depth + 1));
  }
  if (typeof v === "object") {
    if (depth > 2) return undefined;
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v as Record<string, unknown>).slice(0, 30)) {
      out[k.slice(0, 40)] = scrubValue(k, val, depth + 1);
    }
    return out;
  }
  return undefined;
}

export function sanitizeEvents(events: unknown[]): AnalyticsEvent[] {
  const out: AnalyticsEvent[] = [];
  for (const e of events.slice(0, 50)) {
    if (!e || typeof e !== "object") continue;
    const ev = e as Record<string, unknown>;
    const type = String(ev.type || "").trim();
    if (!/^[a-z][a-z0-9_]{1,39}$/.test(type)) continue;
    const props = ev.props && typeof ev.props === "object" ? (scrubValue("props", ev.props) as Record<string, unknown>) : {};
    const ts = typeof ev.ts === "string" ? ev.ts.slice(0, 40) : undefined;
    out.push({ type, ts, props });
  }
  return out;
}

export function sanitizeCtx(ctx: AnalyticsCtx | undefined | null): AnalyticsCtx {
  const c = (ctx && typeof ctx === "object" ? ctx : {}) as AnalyticsCtx & Record<string, unknown>;
  const idOk = (s: unknown) => (typeof s === "string" && /^[A-Za-z0-9_-]{4,64}$/.test(s) ? s : undefined);
  const utm: Record<string, string> = {};
  if (c.utm && typeof c.utm === "object") {
    for (const [k, v] of Object.entries(c.utm).slice(0, 6)) {
      if (/^utm_[a-z]{2,12}$/.test(k) && v) utm[k] = scrubPII(String(v)).slice(0, 80);
    }
  }
  const source = typeof c.source === "string" ? (c.source.slice(0, 20) as AnalyticsCtx["source"]) : undefined;
  return {
    site_key: typeof c.site_key === "string" ? c.site_key.slice(0, 60) : undefined,
    bm_sid: idOk(c.bm_sid),
    bm_vid: idOk(c.bm_vid),
    page_url: c.page_url ? scrubUrl(String(c.page_url)) : undefined,
    referrer: c.referrer ? scrubUrl(String(c.referrer)) : undefined,
    utm,
    device: typeof c.device === "string" ? c.device.slice(0, 20) : undefined,
    source,
    consent: c.consent === false ? false : true,
    variant: c.variant === "widget" || c.variant === "holdout" ? c.variant : undefined,
  };
}

/**
 * Fire-and-forget server-side analytics logging. Must NEVER throw or block a chat/gift response
 * for long (callers await it inside try/catch). No-op when ctx has no bm_sid or consent is denied.
 */
export async function logAnalytics(slug: string, ctx: AnalyticsCtx | undefined, events: AnalyticsEvent[]): Promise<void> {
  try {
    if (!ctx || !ctx.bm_sid) return;
    if (ctx.consent === false) return;
    const clean = sanitizeCtx(ctx);
    if (!clean.bm_sid) return;
    if (clean.site_key) {
      const cfg = await getSiteConfig(slug);
      if (cfg && cfg.site_key !== clean.site_key) return;
    }
    const evs = sanitizeEvents(
      (events || []).map((e) => ({ ...e, ts: e.ts || new Date().toISOString(), props: { ...(e.props || {}), source: "server" } }))
    );
    if (!evs.length) return;
    await getAnalyticsStore().ingest(slug, clean, evs, undefined, 2500);
  } catch {
    // swallow — analytics must never break the caller
  }
}

// ---------------------------------------------------------------- abuse / cost guard
const memTurns = new Map<string, number>();
const FRIENDLY_429 = "You've reached the chat limit for now — please try again in a little while, or browse the store directly.";

/**
 * For widget traffic (requests whose ctx carries a site_key): verify the key, then enforce the per-session
 * hourly LLM-turn limit and the per-store daily cap (counted in the analytics service, with an
 * in-memory best-effort fallback if it is unreachable). Studio traffic (no site_key) is never limited.
 */
export async function guardWidgetTurn(slug: string, ctx: AnalyticsCtx | undefined): Promise<GuardResult> {
  try {
    if (!ctx || !ctx.site_key) return { allowed: true };
    const cfg = await getSiteConfig(slug);
    if (cfg && cfg.site_key !== ctx.site_key) {
      return { allowed: false, status: 403, reason: "bad_site_key", message: "This assistant isn't configured for this site." };
    }
    const sid = (typeof ctx.bm_sid === "string" && ctx.bm_sid.slice(0, 64)) || "anon";
    const hourKey = `${slug}:${sid}:${Math.floor(Date.now() / 3_600_000)}`;
    const n = (memTurns.get(hourKey) || 0) + 1;
    memTurns.set(hourKey, n);
    if (memTurns.size > 5000) memTurns.clear();
    const cap = cfg?.session_hourly_turn_cap || 40;
    if (n > cap) return { allowed: false, status: 429, reason: "session_hourly", message: FRIENDLY_429 };
    const res = await getAnalyticsStore().guard(slug, sid, ctx.consent !== false);
    if (res && res.allowed === false) {
      return { allowed: false, status: 429, reason: res.reason, message: FRIENDLY_429 };
    }
    return { allowed: true };
  } catch {
    return { allowed: true };
  }
}
