import { useCallback, useEffect, useState } from "react";
import type { StoreSummary } from "../types";

interface CountItem {
  key: string;
  count: number;
}

interface VariantStats {
  sessions?: number;
  cart_sessions?: number;
  checkout_sessions?: number;
  purchase_sessions?: number;
  revenue?: number;
  conversion_rate?: number;
  cart_rate?: number;
  revenue_per_session?: number;
}

interface AnalyticsSummary {
  slug: string;
  days: number;
  include_test: boolean;
  currency: string | null;
  totals: {
    sessions: number;
    visitors: number;
    widget_sessions: number;
    engaged_sessions: number;
    click_sessions: number;
    cart_sessions: number;
    checkout_sessions: number;
    purchase_sessions: number;
    purchases: number;
    revenue: number;
    purchases_engaged: number;
    purchases_not_engaged: number;
    attributed_direct: number;
    attributed_direct_revenue: number;
    attributed_assisted: number;
    attributed_assisted_revenue: number;
    chat_turns: number;
    tokens: number;
    product_clicks: number;
    add_to_carts: number;
    checkouts: number;
    events: number;
  };
  derived: {
    widget_open_rate: number;
    engaged_rate: number;
    conversion_rate: number;
    conversion_engaged: number;
    conversion_not_engaged: number;
    aov: number;
    attributed_revenue: number;
    consent_denied_share: number;
  };
  funnel: { stage: string; count: number }[];
  series: { day: string; sessions: number; widget_sessions: number; engaged_sessions: number; purchases: number; revenue: number }[];
  ops: { llm_turns: number; consent_denied_turns: number; blocked_turns: number };
  lift: {
    widget: VariantStats;
    holdout: VariantStats;
    conversion_lift_pct: number | null;
    conversion_diff_pts: number;
    enough_data: boolean;
  };
  referrers: CountItem[];
  utm_sources: CountItem[];
  devices: CountItem[];
  pages: CountItem[];
  questions: CountItem[];
  recommended: CountItem[];
  chosen: CountItem[];
  clicked: CountItem[];
  carted: CountItem[];
  purchased_products: CountItem[];
}

interface SessionLite {
  sid: string;
  vid: string;
  test: boolean;
  first_ts: string;
  last_ts: string;
  landing_path: string;
  referrer_host: string;
  utm_source: string;
  device: string;
  page_views: number;
  turns: number;
  widget_opened: boolean;
  engaged: boolean;
  stage_reached: string;
  outcome: string;
  value: number;
  currency: string | null;
  attribution: string;
  variant: string;
  first_question: string;
}

interface SessionDetail extends SessionLite {
  landing_url?: string;
  referrer?: string;
  utm?: Record<string, string>;
  recommended_ids?: string[];
  chosen_ids?: string[];
  clicked_ids?: string[];
  cart_adds?: { product_id: string; ts: string; source: string }[];
  purchase?: {
    order_id: string;
    value: number;
    currency: string | null;
    product_ids: string[];
    attribution: string;
    matched_ids?: string[];
    ts: string;
  } | null;
  later_purchase?: {
    order_id: string;
    value: number;
    currency: string | null;
    product_ids: string[];
    attribution: string;
    matched_ids?: string[];
    in_sid?: string;
    ts: string;
  } | null;
  transcript?: { ts: string; role: string; text: string; stage?: string; product_ids?: string[] }[];
  journey?: { ts: string; type: string; label: string }[];
}

export interface AnalyticsTabProps {
  slug: string;
  store: StoreSummary | null;
  onNavigateInstall?: () => void;
}

const OUTCOME_STYLE: Record<string, { label: string; cls: string }> = {
  "purchased-direct": { label: "Purchased · direct", cls: "bg-emerald-100 text-emerald-950 border-emerald-300" },
  "purchased-assisted": { label: "Purchased · assisted", cls: "bg-teal-50 text-teal-900 border-teal-300" },
  purchased: { label: "Purchased", cls: "bg-emerald-50 text-emerald-900 border-emerald-200" },
  added_to_cart: { label: "Added to cart", cls: "bg-amber-50 text-amber-950 border-amber-300" },
  engaged: { label: "Engaged", cls: "bg-indigo-50 text-indigo-900 border-indigo-200" },
  opened: { label: "Opened", cls: "bg-stone-100 text-stone-800 border-stone-300" },
  browsed: { label: "Browsed", cls: "bg-[#f8f5ef] text-[#5c544b] border-[#e4ddd2]" },
  bounced: { label: "Bounced", cls: "bg-[#f3f0ea] text-[#7b7267] border-[#e2dcd1]" },
};

function OutcomeBadge({ outcome }: { outcome: string }) {
  const m = OUTCOME_STYLE[outcome] || { label: outcome.replace(/_/g, " "), cls: "bg-stone-100 text-stone-700 border-stone-200" };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border whitespace-nowrap ${m.cls}`}>
      {m.label}
    </span>
  );
}

function relativeTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return "—";
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return `${Math.max(1, s)}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function fmtMoney(sym: string, val: number): string {
  if (!Number.isFinite(val)) return `${sym}0`;
  if (sym === "£" || sym === "$") return `${sym}${val.toFixed(val % 1 === 0 ? 0 : 2)}`;
  return `${sym}${Math.round(val).toLocaleString("en-IN")}`;
}

function fmtCompact(n: number): string {
  if (!Number.isFinite(n)) return "0";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(Math.round(n));
}

function BarList({
  items,
  accent,
  emptyText = "No data yet",
  mono = false,
}: {
  items: CountItem[];
  accent: string;
  emptyText?: string;
  mono?: boolean;
}) {
  if (!items.length) return <p className="text-xs text-[#665d53] py-2">{emptyText}</p>;
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <ul className="space-y-1.5">
      {items.slice(0, 8).map((item) => (
        <li key={item.key} className="space-y-0.5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className={`truncate text-[#1a1816] ${mono ? "font-mono-id" : ""}`} title={item.key}>
              {item.key}
            </span>
            <span className="tabular-nums font-semibold text-[#4a433c] shrink-0">{item.count}</span>
          </div>
          <div className="h-1.5 rounded-full bg-[#f1ebe1] overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: `${Math.max(4, Math.round((item.count / max) * 100))}%`, backgroundColor: accent }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

const SESSION_FILTERS = [
  { key: "all", label: "All" },
  { key: "purchased", label: "Purchased" },
  { key: "carted", label: "Carted" },
  { key: "engaged", label: "Engaged" },
  { key: "widget", label: "Opened" },
  { key: "bounced", label: "Bounced" },
] as const;

export function AnalyticsTab({ slug, store, onNavigateInstall }: AnalyticsTabProps) {
  const [days, setDays] = useState<7 | 30>(7);
  const [hideTest, setHideTest] = useState(true);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sessionFilter, setSessionFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [sessions, setSessions] = useState<{ total: number; items: SessionLite[]; page_size: number }>({
    total: 0,
    items: [],
    page_size: 20,
  });
  const [sessionsLoading, setSessionsLoading] = useState(false);

  const [selectedSid, setSelectedSid] = useState<string | null>(null);
  const [detail, setDetail] = useState<SessionDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [trafficView, setTrafficView] = useState<"referrers" | "utm">("referrers");
  const [productView, setProductView] = useState<"pair" | "clicked" | "carted" | "purchased">("pair");

  const accent = store?.accent || "#1a1816";
  const sym = store?.currency_symbol || (summary?.currency === "GBP" ? "£" : summary?.currency === "USD" ? "$" : "₹");
  const includeTest = !hideTest;

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/studio/stores/${encodeURIComponent(slug)}/analytics?days=${days}&include_test=${includeTest ? 1 : 0}`);
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || `HTTP ${res.status}`);
      setSummary(j as AnalyticsSummary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }, [slug, days, includeTest]);

  const loadSessions = useCallback(async () => {
    setSessionsLoading(true);
    try {
      const qs = new URLSearchParams({
        days: String(days),
        filter: sessionFilter,
        include_test: includeTest ? "1" : "0",
        page: String(page),
        page_size: "20",
      });
      const res = await fetch(`/api/studio/stores/${encodeURIComponent(slug)}/analytics/sessions?${qs}`);
      const j = await res.json().catch(() => ({}));
      if (res.ok) setSessions({ total: j.total || 0, items: j.items || [], page_size: j.page_size || 20 });
    } finally {
      setSessionsLoading(false);
    }
  }, [slug, days, sessionFilter, includeTest, page]);

  useEffect(() => {
    setSelectedSid(null);
    setDetail(null);
    setPage(1);
  }, [slug, days, hideTest]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  async function openSession(sid: string) {
    setSelectedSid(sid);
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/studio/stores/${encodeURIComponent(slug)}/analytics/session/${encodeURIComponent(sid)}`);
      if (res.ok) setDetail((await res.json()) as SessionDetail);
      else setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  }

  const headerBar = (
    <div className="studio-card p-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg bg-[#f3ede3] p-0.5 border border-[#e2d8c9]" role="group" aria-label="Time window">
          {([7, 30] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                days === d ? "bg-white text-[#1a1816] shadow-xs" : "text-[#5c544b] hover:text-[#1a1816]"
              }`}
            >
              Last {d} days
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#faf8f4] border border-[#ded5c7] text-xs font-medium text-[#1a1816] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={hideTest}
            onChange={(e) => setHideTest(e.target.checked)}
            className="cursor-pointer"
            style={{ accentColor: accent }}
          />
          <span>Hide test sessions</span>
          <span className="font-mono-id text-[10px] text-[#665d53]">test-*</span>
        </label>

        {!hideTest && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900">
            Showing test traffic
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <a
          href={`/demo/${slug}?bm_test=1`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1 rounded-lg bg-white border border-[#d8cfc2] text-xs font-semibold text-[#1a1816] hover:bg-[#faf8f4]"
        >
          Open demo ↗
        </a>
        <button
          type="button"
          onClick={() => {
            void loadSummary();
            void loadSessions();
          }}
          className="px-3 py-1 rounded-lg bg-[#1a1816] text-white text-xs font-semibold cursor-pointer hover:opacity-90"
        >
          Refresh
        </button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-4 animate-fade-up">
        {headerBar}
        <div className="studio-card p-8 text-center text-sm text-[#5c544b]">Loading analytics for {store?.name || slug}…</div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="space-y-4 animate-fade-up">
        {headerBar}
        <div className="studio-card p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-rose-900">Analytics unavailable</p>
          <p className="text-xs text-[#5c544b]">{error || "Could not reach the analytics service."}</p>
        </div>
      </div>
    );
  }

  const t = summary.totals;
  const d = summary.derived;
  const isEmpty = t.sessions === 0;
  const maxSeries = Math.max(1, ...summary.series.map((s) => s.sessions));
  const funnelMax = Math.max(1, summary.funnel[0]?.count || 0);
  const wArm = summary.lift?.widget || {};
  const hArm = summary.lift?.holdout || {};
  const hasHoldout = (hArm.sessions || 0) > 0;
  const hasLiftArms = (wArm.sessions || 0) > 0 || hasHoldout;

  return (
    <div className="space-y-4 animate-fade-up">
      {headerBar}

      {isEmpty ? (
        <section className="studio-card p-10 text-center space-y-4">
          <div
            className="w-12 h-12 rounded-2xl mx-auto grid place-items-center text-white"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19h16M7 16V9M12 16V5M17 16v-4" strokeLinecap="round" />
            </svg>
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-serif-display text-xl text-[#1a1816]">No sessions recorded yet</h3>
            <p className="text-xs text-[#5c544b] leading-relaxed">
              Once shoppers visit your storefront with the BuildMate script installed, their funnel, lift test, top
              questions, and transcripts appear here.{" "}
              {hideTest ? "If you just tested using ?bm_test=1, uncheck “Hide test sessions” above." : ""}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <a
              href={`/demo/${slug}?bm_test=1`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white hover:opacity-90"
              style={{ backgroundColor: accent }}
            >
              Open demo storefront ↗
            </a>
            {hideTest && (
              <button
                type="button"
                onClick={() => setHideTest(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-[#d8cfc2] text-[#1a1816] hover:bg-[#faf8f4] cursor-pointer"
              >
                Include test sessions
              </button>
            )}
            {onNavigateInstall && (
              <button
                type="button"
                onClick={onNavigateInstall}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#f1ebe1] border border-[#d8cfc2] text-[#1a1816] hover:bg-[#e8dfd2] cursor-pointer"
              >
                View install snippet
              </button>
            )}
          </div>
        </section>
      ) : (
        <>
          {/* KPI strip */}
          <section className="studio-card p-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2">
              {[
                { label: "Sessions", val: fmtCompact(t.sessions), sub: `${t.visitors} visitors` },
                { label: "Open rate", val: `${d.widget_open_rate}%`, sub: `${t.widget_sessions} opened` },
                { label: "Engaged", val: `${d.engaged_rate}%`, sub: `${t.engaged_sessions} chatted` },
                { label: "Purchases", val: fmtCompact(t.purchases), sub: `${d.conversion_rate}% conv` },
                { label: "Revenue", val: fmtMoney(sym, t.revenue), sub: `AOV ${fmtMoney(sym, d.aov)}` },
                { label: "Attributed", val: fmtMoney(sym, d.attributed_revenue), sub: `${t.attributed_direct}d · ${t.attributed_assisted}a` },
                { label: "Engaged CR", val: `${d.conversion_engaged}%`, sub: `vs ${d.conversion_not_engaged}% rest` },
                { label: "AI Turns", val: fmtCompact(t.chat_turns), sub: `${fmtCompact(t.tokens)} tok` },
              ].map((k) => (
                <div key={k.label} className="rounded-lg px-2.5 py-2 bg-[#faf8f4] border border-[#ebe4d8] min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.07em] text-[#5c544b] truncate">{k.label}</div>
                  <div className="text-base font-bold text-[#1a1816] tabular-nums leading-tight mt-0.5 truncate">{k.val}</div>
                  <div className="text-[10px] text-[#665d53] truncate mt-0.5 tabular-nums">{k.sub}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Lift card + Funnel + Daily Trend */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Conversion Lift */}
            <section className="studio-card p-5 lg:col-span-5 flex flex-col justify-between space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#1a1816]">Conversion Lift · Widget vs Holdout</h3>
                  <p className="text-[11px] text-[#5c544b]">Causal comparison using deterministic rollout bucketing</p>
                </div>
                {hasHoldout && summary.lift.conversion_lift_pct !== null ? (
                  <span
                    className={`font-mono-id text-xs font-bold px-2.5 py-1 rounded-full border ${
                      summary.lift.conversion_diff_pts > 0
                        ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                        : summary.lift.conversion_diff_pts < 0
                          ? "bg-rose-50 text-rose-900 border-rose-300"
                          : "bg-stone-100 text-stone-800 border-stone-200"
                    }`}
                  >
                    {summary.lift.conversion_lift_pct > 0 ? "+" : ""}
                    {summary.lift.conversion_lift_pct}%
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#f1ebe1] text-[#5c544b]">
                    {hasLiftArms ? "Needs holdout" : "No arms yet"}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Widget arm", row: wArm, bar: accent },
                  { label: "Holdout arm", row: hArm, bar: "#9a9187" },
                ].map(({ label, row, bar }) => (
                  <div key={label} className="rounded-xl bg-[#faf8f4] border border-[#ebe4d8] p-3 space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#3f3831]">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: bar }} />
                      {label}
                    </div>
                    <div className="text-2xl font-bold text-[#1a1816] tabular-nums leading-none">
                      {row.conversion_rate ?? 0}%
                    </div>
                    <div className="text-[10px] text-[#5c544b] tabular-nums space-y-0.5">
                      <div>{row.sessions ?? 0} sessions</div>
                      <div>{row.cart_rate ?? 0}% cart rate</div>
                      <div>{fmtMoney(sym, row.revenue_per_session ?? 0)} / session</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-[11px] text-[#5c544b] leading-relaxed bg-[#faf8f4] border border-dashed border-[#ded5c7] rounded-lg px-3 py-2">
                {!hasHoldout ? (
                  <>
                    No holdout traffic yet. Set rollout below 100% (e.g. 90%) in{" "}
                    {onNavigateInstall ? (
                      <button type="button" onClick={onNavigateInstall} className="underline font-semibold text-[#1a1816] cursor-pointer">
                        Install &amp; Rollout
                      </button>
                    ) : (
                      <strong>Install</strong>
                    )}{" "}
                    to measure true incremental conversion lift.
                  </>
                ) : !summary.lift.enough_data ? (
                  <>
                    Early read: <strong>{summary.lift.conversion_diff_pts >= 0 ? "+" : ""}{summary.lift.conversion_diff_pts} pts</strong>{" "}
                    difference. Collect at least <strong>100 sessions per arm</strong> before calling lift significant.
                  </>
                ) : (
                  <>
                    Measured <strong>{summary.lift.conversion_diff_pts >= 0 ? "+" : ""}{summary.lift.conversion_diff_pts} percentage points</strong>{" "}
                    ({summary.lift.conversion_lift_pct ?? 0}% relative) across {wArm.sessions} widget vs {hArm.sessions} holdout sessions.
                  </>
                )}
              </div>
            </section>

            {/* Funnel */}
            <section className="studio-card p-5 lg:col-span-4 flex flex-col">
              <div className="pb-2.5 mb-3 border-b border-[#efeae0]">
                <h3 className="text-sm font-bold text-[#1a1816]">Conversion Funnel</h3>
                <p className="text-[11px] text-[#5c544b]">Unique sessions reaching each stage</p>
              </div>
              <div className="space-y-2.5 flex-1 flex flex-col justify-center">
                {summary.funnel.map((st, idx) => {
                  const pct = Math.round((st.count / funnelMax) * 100);
                  const prev = idx > 0 ? summary.funnel[idx - 1].count : 0;
                  const stepPct = idx > 0 && prev > 0 ? Math.round((st.count / prev) * 100) : null;
                  return (
                    <div key={st.stage} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-medium text-[#1a1816]">{st.stage}</span>
                        <span className="tabular-nums text-[#4a433c]">
                          <strong className="text-[#1a1816]">{st.count}</strong>
                          {stepPct !== null && <span className="text-[#6d645b] ml-1.5">({stepPct}%)</span>}
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#f1ebe1] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${st.count > 0 ? Math.max(3, pct) : 0}%`, backgroundColor: accent, opacity: Math.max(0.42, 1 - idx * 0.08) }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Daily Trend */}
            <section className="studio-card p-5 lg:col-span-3 flex flex-col">
              <div className="pb-2.5 mb-3 border-b border-[#efeae0]">
                <h3 className="text-sm font-bold text-[#1a1816]">Daily Activity</h3>
                <p className="text-[11px] text-[#5c544b]">Sessions &amp; widget opens ({days}d)</p>
              </div>
              <div className="flex-1 flex items-end gap-1 min-h-[140px] pt-4">
                {summary.series.map((row) => {
                  const h = Math.round((row.sessions / maxSeries) * 100);
                  const hw = Math.round((row.widget_sessions / maxSeries) * 100);
                  return (
                    <div
                      key={row.day}
                      title={`${row.day}\n${row.sessions} sessions · ${row.widget_sessions} opened · ${row.purchases} orders`}
                      className="flex-1 h-full flex flex-col justify-end items-center group"
                    >
                      <div className="relative w-full max-w-[18px] h-full flex items-end">
                        <div
                          className="w-full rounded-t bg-[#e4ddd2] group-hover:bg-[#cfc5b6] transition-colors"
                          style={{ height: `${row.sessions > 0 ? Math.max(4, h) : 0}%` }}
                        />
                        {row.widget_sessions > 0 && (
                          <div
                            className="absolute bottom-0 inset-x-0 rounded-t transition-opacity"
                            style={{ height: `${Math.max(4, hw)}%`, backgroundColor: accent }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono-id text-[#665d53] mt-2">
                <span>{summary.series[0]?.day.slice(5)}</span>
                <span className="inline-flex items-center gap-2 font-sans">
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-xs bg-[#e4ddd2]" />All</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-xs" style={{ backgroundColor: accent }} />Opened</span>
                </span>
                <span>{summary.series[summary.series.length - 1]?.day.slice(5)}</span>
              </div>
            </section>
          </div>

          {/* Breakdown row */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
            {/* Traffic & devices */}
            <section className="studio-card p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#efeae0]">
                <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#1a1816]">Traffic &amp; Devices</h3>
                <div className="inline-flex rounded bg-[#f3ede3] p-0.5 text-[10px] font-semibold">
                  {(["referrers", "utm"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setTrafficView(k)}
                      className={`px-2 py-0.5 rounded cursor-pointer ${trafficView === k ? "bg-white text-[#1a1816]" : "text-[#5c544b]"}`}
                    >
                      {k === "referrers" ? "Ref" : "UTM"}
                    </button>
                  ))}
                </div>
              </div>
              <BarList items={trafficView === "referrers" ? summary.referrers : summary.utm_sources} accent={accent} mono />
              <div className="pt-2 border-t border-[#f2ede4]">
                <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#5c544b] mb-1.5">Devices</div>
                <div className="flex flex-wrap gap-1.5">
                  {summary.devices.map((dev) => (
                    <span key={dev.key} className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#faf8f4] border border-[#e4ddd2] tabular-nums">
                      {dev.key}: <strong>{dev.count}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Top pages */}
            <section className="studio-card p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#1a1816] pb-2 border-b border-[#efeae0]">Top Pages</h3>
              <BarList items={summary.pages} accent={accent} mono />
            </section>

            {/* Top questions */}
            <section className="studio-card p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#1a1816] pb-2 border-b border-[#efeae0]">Top Questions</h3>
              <BarList items={summary.questions} accent={accent} emptyText="No shopper questions yet" />
            </section>

            {/* Products recommended vs chosen */}
            <section className="studio-card p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#efeae0]">
                <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#1a1816]">Products</h3>
                <div className="inline-flex rounded bg-[#f3ede3] p-0.5 text-[10px] font-semibold">
                  {(
                    [
                      ["pair", "Rec/Ch"],
                      ["clicked", "Click"],
                      ["carted", "Cart"],
                      ["purchased", "Buy"],
                    ] as const
                  ).map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setProductView(k)}
                      className={`px-1.5 py-0.5 rounded cursor-pointer ${productView === k ? "bg-white text-[#1a1816]" : "text-[#5c544b]"}`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {productView === "pair" ? (
                <div className="space-y-3">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#5c544b] mb-1">Recommended</div>
                    <BarList items={summary.recommended.slice(0, 4)} accent={accent} mono emptyText="None yet" />
                  </div>
                  <div className="pt-2 border-t border-[#f2ede4]">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#5c544b] mb-1">Chosen</div>
                    <BarList items={summary.chosen.slice(0, 4)} accent="#1f6f5b" mono emptyText="None yet" />
                  </div>
                </div>
              ) : productView === "clicked" ? (
                <BarList items={summary.clicked} accent={accent} mono />
              ) : productView === "carted" ? (
                <BarList items={summary.carted} accent="#b45309" mono />
              ) : (
                <BarList items={summary.purchased_products} accent="#047857" mono />
              )}
            </section>
          </div>
        </>
      )}

      {/* Conversations Browser */}
      <section className="studio-card overflow-hidden">
        <div className="p-4 border-b border-[#efeae0] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#1a1816]">Conversations &amp; Sessions</h3>
            <p className="text-[11px] text-[#5c544b]">
              {sessions.total} session{sessions.total === 1 ? "" : "s"} matched · click any row for transcript &amp; journey
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SESSION_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => {
                  setSessionFilter(f.key);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                  sessionFilter === f.key
                    ? "bg-[#1a1816] text-white border-[#1a1816]"
                    : "bg-white border-[#d8cfc2] text-[#4a433c] hover:border-[#1a1816]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[240px]">
          <div className={`${selectedSid ? "lg:col-span-6 border-b lg:border-b-0 lg:border-r border-[#efeae0]" : "lg:col-span-12"}`}>
            {sessionsLoading ? (
              <div className="p-6 text-center text-xs text-[#5c544b]">Loading sessions…</div>
            ) : sessions.items.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#5c544b]">No sessions match this filter.</div>
            ) : (
              <ul className="divide-y divide-[#f2ede4]">
                {sessions.items.map((s) => {
                  const active = selectedSid === s.sid;
                  return (
                    <li key={s.sid}>
                      <button
                        type="button"
                        onClick={() => void openSession(s.sid)}
                        className={`w-full text-left px-4 py-3 flex flex-wrap items-center justify-between gap-2 cursor-pointer transition-colors ${
                          active ? "bg-[#f5efe6]" : "hover:bg-[#fcfbf8]"
                        }`}
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <OutcomeBadge outcome={s.outcome} />
                            {s.test && (
                              <span className="font-mono-id text-[9.5px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                                test
                              </span>
                            )}
                            {s.variant === "holdout" && (
                              <span className="font-mono-id text-[9.5px] px-1.5 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-300">
                                holdout
                              </span>
                            )}
                            <span className="text-[10px] text-[#665d53] font-mono-id truncate">
                              {s.device || "unknown"} · {s.referrer_host}
                            </span>
                          </div>
                          <div className="text-xs font-medium text-[#1a1816] truncate">
                            {s.first_question || s.landing_path || s.sid}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 text-[11px] tabular-nums shrink-0 text-[#4a433c]">
                          {s.value > 0 && (
                            <span className="font-bold text-emerald-800">{fmtMoney(sym, s.value)}</span>
                          )}
                          <span>{s.turns}t · {s.page_views}p</span>
                          <span className="text-[#665d53] whitespace-nowrap">{relativeTime(s.last_ts)}</span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {sessions.total > sessions.page_size && (
              <div className="px-4 py-2.5 border-t border-[#efeae0] flex items-center justify-between text-xs text-[#5c544b]">
                <span>
                  Page {page} of {Math.ceil(sessions.total / sessions.page_size)}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-2.5 py-1 rounded border border-[#d8cfc2] bg-white disabled:opacity-40 cursor-pointer"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={page * sessions.page_size >= sessions.total}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-2.5 py-1 rounded border border-[#d8cfc2] bg-white disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>

          {selectedSid && (
            <div className="lg:col-span-6 p-4 bg-[#faf8f4] space-y-4">
              <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#e4ddd2]">
                <div className="min-w-0">
                  <div className="font-mono-id text-[11px] font-semibold text-[#1a1816] truncate">{selectedSid}</div>
                  {detail && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <OutcomeBadge outcome={detail.outcome} />
                      {detail.variant && (
                        <span className="font-mono-id text-[10px] px-1.5 py-0.5 rounded bg-white border border-[#ded5c7]">
                          {detail.variant}
                        </span>
                      )}
                      {detail.attribution && detail.attribution !== "none" && (
                        <span className="text-[10px] font-semibold text-emerald-900">attr: {detail.attribution}</span>
                      )}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSid(null);
                    setDetail(null);
                  }}
                  className="text-xs px-2.5 py-1 rounded-lg bg-white border border-[#d8cfc2] cursor-pointer hover:bg-[#f1ebe1]"
                >
                  Close
                </button>
              </div>

              {detailLoading ? (
                <div className="text-xs text-[#5c544b] py-6 text-center">Loading session detail…</div>
              ) : !detail ? (
                <div className="text-xs text-rose-800 py-6 text-center">Could not load session details.</div>
              ) : (
                <div className="space-y-4 max-h-[540px] overflow-y-auto pr-1">
                  {/* Purchase banner */}
                  {(detail.purchase || detail.later_purchase) && (() => {
                    const p = detail.purchase || detail.later_purchase!;
                    return (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs space-y-1">
                        <div className="font-bold text-emerald-950 flex items-center justify-between gap-2">
                          <span>Order {p.order_id}</span>
                          <span className="tabular-nums">{fmtMoney(sym, p.value)}</span>
                        </div>
                        <div className="text-[11px] text-emerald-900">
                          Attribution: <strong>{p.attribution}</strong>
                          {detail.later_purchase && !detail.purchase ? " (purchased in later session)" : ""}
                          {p.matched_ids?.length ? ` · matched IDs: ${p.matched_ids.join(", ")}` : ""}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Metadata */}
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded-lg bg-white border border-[#e4ddd2] p-2">
                      <div className="text-[9.5px] uppercase tracking-wider text-[#665d53]">Landing</div>
                      <div className="font-mono-id truncate mt-0.5">{detail.landing_path || "/"}</div>
                    </div>
                    <div className="rounded-lg bg-white border border-[#e4ddd2] p-2">
                      <div className="text-[9.5px] uppercase tracking-wider text-[#665d53]">Referrer / Device</div>
                      <div className="truncate mt-0.5">{detail.referrer_host} · {detail.device}</div>
                    </div>
                  </div>

                  {/* Transcript */}
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#5c544b]">
                      Transcript ({detail.transcript?.length || 0})
                    </h4>
                    {!detail.transcript?.length ? (
                      <p className="text-xs text-[#665d53]">No chat turns in this session.</p>
                    ) : (
                      <div className="space-y-2">
                        {detail.transcript.map((turn, i) => (
                          <div
                            key={`${turn.ts}-${i}`}
                            className={`flex ${turn.role === "user" ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-[88%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                                turn.role === "user"
                                  ? "text-white rounded-br-sm"
                                  : "bg-white border border-[#e4ddd2] text-[#1a1816] border-l-2"
                              }`}
                              style={
                                turn.role === "user"
                                  ? { backgroundColor: accent }
                                  : { borderLeftColor: accent }
                              }
                            >
                              {turn.stage && (
                                <div className={`text-[9.5px] uppercase tracking-wider mb-0.5 ${turn.role === "user" ? "text-white/75" : "text-[#665d53]"}`}>
                                  {turn.stage}
                                </div>
                              )}
                              <div className="whitespace-pre-wrap break-words">{turn.text}</div>
                              {turn.product_ids && turn.product_ids.length > 0 && (
                                <div className="mt-1 flex flex-wrap gap-1">
                                  {turn.product_ids.map((pid) => (
                                    <span
                                      key={pid}
                                      className={`font-mono-id text-[9.5px] px-1.5 py-0.5 rounded ${
                                        turn.role === "user" ? "bg-white/20 text-white" : "bg-[#f1ebe1] text-[#3f3831]"
                                      }`}
                                    >
                                      {pid}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Journey timeline */}
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#5c544b]">
                      Journey Timeline ({detail.journey?.length || 0})
                    </h4>
                    {!detail.journey?.length ? (
                      <p className="text-xs text-[#665d53]">No journey events logged.</p>
                    ) : (
                      <ol className="relative border-l border-[#d8cfc2] ml-2 space-y-2">
                        {detail.journey.map((ev, i) => (
                          <li key={`${ev.ts}-${i}`} className="ml-3.5 relative">
                            <span
                              className="w-2 h-2 rounded-full absolute -left-[18.5px] top-1.5 border border-white"
                              style={{
                                backgroundColor:
                                  ev.type === "purchase"
                                    ? "#059669"
                                    : ev.type === "add_to_cart"
                                      ? "#d97706"
                                      : ev.type === "widget_open"
                                        ? accent
                                        : "#9a9187",
                              }}
                            />
                            <div className="flex items-baseline justify-between gap-2 text-[11px]">
                              <span className="font-mono-id font-semibold text-[#1a1816]">{ev.type}</span>
                              <span className="font-mono-id text-[10px] text-[#665d53] shrink-0">
                                {new Date(ev.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#4a433c] break-words">{ev.label}</div>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
