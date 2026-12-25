import { useEffect, useMemo, useState } from "react";
import type { StoreSummary } from "../types";

interface SeenHost {
  host: string;
  last_ts: string;
  events: number;
  today?: number;
  today_day?: string;
  first_ts?: string;
}

interface InstallPayload {
  slug: string;
  store_name: string;
  domain: string;
  platform: string;
  site_key: string;
  allowed_domains: string[];
  daily_llm_turn_cap: number;
  session_hourly_turn_cap: number;
  enabled: boolean;
  rollout_pct: number;
  widget_src: string;
  widget_version?: string;
  snippet: string;
  pixel_code: string;
  purchase_snippet: string;
  demo_url: string;
  storage: string;
  health: {
    seen: SeenHost[];
    events_today: number;
    llm_turns_today: number;
    consent_denied_share: number;
    consent_denied_turns_today: number;
    blocked_turns_today: number;
  };
  retention_days: number;
}

export interface InstallTabProps {
  slug: string;
  store: StoreSummary | null;
  promotedModel?: string;
  onFlash?: (msg: string) => void;
}

function relativeTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return "—";
  const diffSec = Math.round((Date.now() - ts) / 1000);
  if (diffSec < 0) return "just now";
  if (diffSec < 60) return `${Math.max(1, diffSec)}s ago`;
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function CopyButton({ text, label = "Copy", onCopied }: { text: string; label?: string; onCopied?: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          onCopied?.();
          window.setTimeout(() => setCopied(false), 1800);
        } catch {
          // clipboard unavailable
        }
      }}
      className={`px-3 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
        copied
          ? "bg-emerald-50 border-emerald-300 text-emerald-900"
          : "bg-white border-[#d8cfc2] text-[#1a1816] hover:bg-[#f6f3ee]"
      }`}
    >
      {copied ? "✓ Copied" : label}
    </button>
  );
}

const MANUAL_CHECKS = [
  { key: "snippet_pasted", label: "Pasted widget script before </body> in theme.liquid (or site template)" },
  { key: "pixel_connected", label: "Added Shopify Custom Pixel with permission set to Analytics & clicked Connect" },
  { key: "consent_checked", label: "Verified widget works cleanly with analytics consent accepted and declined" },
  { key: "test_order_ok", label: "Placed a test order and confirmed purchase attribution in Analytics" },
] as const;

export function InstallTab({ slug, store, promotedModel, onFlash }: InstallTabProps) {
  const [data, setData] = useState<InstallPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveNote, setSaveNote] = useState<string | null>(null);

  const [enabledDraft, setEnabledDraft] = useState(true);
  const [rolloutDraft, setRolloutDraft] = useState(100);
  const [domainsDraft, setDomainsDraft] = useState<string[]>([]);
  const [newDomain, setNewDomain] = useState("");
  const [dailyCapDraft, setDailyCapDraft] = useState(2000);
  const [hourlyCapDraft, setHourlyCapDraft] = useState(40);
  const [platformTab, setPlatformTab] = useState<"shopify" | "custom">("shopify");

  const storageKey = `bm_golive_${slug}`;
  const [manualDone, setManualDone] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      setManualDone(JSON.parse(localStorage.getItem(storageKey) || "{}"));
    } catch {
      setManualDone({});
    }
  }, [storageKey]);

  const toggleManual = (k: string) => {
    setManualDone((prev) => {
      const next = { ...prev, [k]: !prev[k] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/studio/stores/${encodeURIComponent(slug)}/install`);
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
      const payload = json as InstallPayload;
      setData(payload);
      setEnabledDraft(payload.enabled);
      setRolloutDraft(payload.rollout_pct);
      setDomainsDraft(payload.allowed_domains || []);
      setDailyCapDraft(payload.daily_llm_turn_cap ?? 2000);
      setHourlyCapDraft(payload.session_hourly_turn_cap ?? 40);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load install settings");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [slug]);

  async function savePatch(
    patch: Partial<{
      enabled: boolean;
      rollout_pct: number;
      allowed_domains: string[];
      daily_llm_turn_cap: number;
      session_hourly_turn_cap: number;
    }>,
    label: string,
  ) {
    setSaving(true);
    setSaveNote(null);
    try {
      const res = await fetch(`/api/studio/stores/${encodeURIComponent(slug)}/install`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Save failed");
      setData((prev) =>
        prev
          ? {
              ...prev,
              enabled: typeof json.enabled === "boolean" ? json.enabled : prev.enabled,
              rollout_pct: typeof json.rollout_pct === "number" ? json.rollout_pct : prev.rollout_pct,
              allowed_domains: Array.isArray(json.allowed_domains) ? json.allowed_domains : prev.allowed_domains,
              daily_llm_turn_cap: typeof json.daily_llm_turn_cap === "number" ? json.daily_llm_turn_cap : prev.daily_llm_turn_cap,
              session_hourly_turn_cap:
                patch.session_hourly_turn_cap !== undefined ? patch.session_hourly_turn_cap : prev.session_hourly_turn_cap,
            }
          : prev,
      );
      if (Array.isArray(json.allowed_domains)) setDomainsDraft(json.allowed_domains);
      setSaveNote(label);
      onFlash?.(label);
      window.setTimeout(() => setSaveNote(null), 2800);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save";
      setSaveNote(msg);
      onFlash?.(msg);
    } finally {
      setSaving(false);
    }
  }

  function addDomain() {
    const cleaned = newDomain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .split("/")[0]
      .split("?")[0]
      .replace(/:\d+$/, "");
    if (!cleaned || !/^(\*\.)?[a-z0-9.-]+$/.test(cleaned)) return;
    if (!domainsDraft.includes(cleaned)) {
      setDomainsDraft((d) => [...d, cleaned]);
    }
    setNewDomain("");
  }

  const accent = store?.accent || "#1a1816";
  const activeModel = promotedModel || store?.promoted_model;

  const autoChecks = useMemo(() => {
    if (!data) return [];
    const prodDomain = (data.domain || "").toLowerCase().replace(/^www\./, "");
    const prodSeen = data.health.seen.some((s) => s.host.toLowerCase().replace(/^www\./, "") === prodDomain);
    return [
      { label: `Site key provisioned (${data.site_key})`, done: Boolean(data.site_key) },
      { label: `Storefront domain allowlisted (${data.domain || "configured"})`, done: data.allowed_domains.length > 0 },
      { label: "Live events received from demo or production host", done: data.health.seen.length > 0 },
      { label: `Production domain seen (${data.domain || "merchant host"})`, done: prodSeen },
      { label: `Assistant enabled & rollout > 0% (${data.enabled ? `${data.rollout_pct}%` : "paused"})`, done: data.enabled && data.rollout_pct > 0 },
    ];
  }, [data]);

  const checklistTotal = autoChecks.length + MANUAL_CHECKS.length;
  const checklistDone = autoChecks.filter((c) => c.done).length + MANUAL_CHECKS.filter((c) => manualDone[c.key]).length;

  const dirtyControls =
    data !== null &&
    (enabledDraft !== data.enabled ||
      rolloutDraft !== data.rollout_pct ||
      dailyCapDraft !== data.daily_llm_turn_cap ||
      hourlyCapDraft !== data.session_hourly_turn_cap);

  const dirtyDomains =
    data !== null && JSON.stringify(domainsDraft) !== JSON.stringify(data.allowed_domains);

  if (loading) {
    return (
      <div className="studio-card p-8 text-center text-sm text-[#5c544b] animate-fade-up">
        Loading install configuration for {store?.name || slug}…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="studio-card p-8 text-center space-y-3 animate-fade-up">
        <p className="text-sm font-semibold text-rose-900">Install settings unavailable</p>
        <p className="text-xs text-[#5c544b]">{error || "The analytics service did not respond."}</p>
        <button
          type="button"
          onClick={() => void load()}
          className="px-4 py-1.5 rounded-lg bg-[#1a1816] text-white text-xs font-semibold cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Hero status + quick actions */}
      <section className="studio-card p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                data.enabled
                  ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                  : "bg-rose-50 text-rose-900 border-rose-200"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${data.enabled ? "bg-emerald-600" : "bg-rose-600"}`} />
              {data.enabled ? `Live · ${data.rollout_pct}% rollout` : "Paused (kill switch on)"}
            </span>
            {data.widget_version && (
              <span className="font-mono-id text-[10px] px-2 py-0.5 rounded-full bg-[#f1ebe1] text-[#4a433c] border border-[#e2d8c9]">
                bundle v={data.widget_version}
              </span>
            )}
            <span className="font-mono-id text-[10px] px-2 py-0.5 rounded-full bg-[#faf8f4] text-[#5c544b] border border-[#ebe4d8]">
              {data.storage}
            </span>
          </div>
          <h2 className="font-serif-display text-xl text-[#1a1816] leading-snug">
            Install {data.store_name} on any storefront
          </h2>
          <p className="text-xs text-[#5c544b] max-w-2xl">
            Paste one async script tag and optionally connect the Shopify Custom Pixel.{" "}
            <strong className="text-[#1a1816]">
              Promoting a model in Evals updates live sites instantly
            </strong>{" "}
            {activeModel ? (
              <>
                (active: <span className="font-mono-id font-semibold text-[#1a1816]">{activeModel}</span>)
              </>
            ) : null}{" "}
            — no snippet change or redeploy needed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={`${data.demo_url}?bm_test=1`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
            style={{ backgroundColor: accent }}
          >
            Open demo storefront
            <span aria-hidden="true">↗</span>
          </a>
          <a
            href={data.demo_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-[#d8cfc2] text-[#1a1816] hover:bg-[#faf8f4]"
            title="Opens demo without test-session prefix (counts as real traffic in Analytics)"
          >
            Live mode
          </a>
        </div>
      </section>

      {/* Kill switch + rollout slider + rate caps */}
      <section className="studio-card p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#efeae0]">
          <div>
            <h3 className="text-sm font-bold text-[#1a1816]">Kill Switch &amp; Staged Rollout</h3>
            <p className="text-xs text-[#5c544b] mt-0.5">
              Changes take effect on live sites within ~60 seconds. Visitors outside the rollout percentage become a silent
              <strong className="text-[#1a1816]"> holdout group</strong> so Analytics can measure conversion lift.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={enabledDraft}
            onClick={() => setEnabledDraft((v) => !v)}
            className={`relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
              enabledDraft
                ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                : "bg-rose-50 border-rose-300 text-rose-950"
            }`}
          >
            <span
              className={`w-7 h-4 rounded-full p-0.5 flex items-center transition-colors ${
                enabledDraft ? "bg-emerald-600 justify-end" : "bg-rose-500 justify-start"
              }`}
            >
              <span className="w-3 h-3 rounded-full bg-white shadow-sm" />
            </span>
            {enabledDraft ? "Widget Enabled" : "Widget Paused"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="bm-rollout-slider" className="text-xs font-semibold text-[#1a1816]">
                Traffic Rollout Percentage
              </label>
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-lg font-bold text-[#1a1816]">{rolloutDraft}%</span>
                <span className="text-[11px] text-[#5c544b]">
                  widget · {100 - rolloutDraft}% holdout
                </span>
              </div>
            </div>
            <input
              id="bm-rollout-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={rolloutDraft}
              onChange={(e) => setRolloutDraft(Number(e.target.value))}
              className="w-full cursor-pointer"
              style={{ accentColor: accent }}
            />
            <div className="flex flex-wrap items-center gap-1.5">
              {[0, 10, 25, 50, 90, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setRolloutDraft(pct)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer tabular-nums ${
                    rolloutDraft === pct
                      ? "bg-[#1a1816] text-white border-[#1a1816]"
                      : "bg-[#faf8f4] border-[#d8cfc2] text-[#4a433c] hover:border-[#1a1816]"
                  }`}
                >
                  {pct}%
                </button>
              ))}
              <span className="text-[11px] text-[#665d53] ml-1">
                {rolloutDraft === 100
                  ? "Tip: set 80–90% to keep a continuous holdout arm."
                  : rolloutDraft === 0
                    ? "100% holdout: tracking runs, launcher hidden."
                    : "Deterministic by visitor ID (_bm_vid)."}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#4a433c]">Daily LLM turn cap</span>
              <input
                type="number"
                min={0}
                max={1000000}
                value={dailyCapDraft}
                onChange={(e) => setDailyCapDraft(Math.max(0, Number(e.target.value) || 0))}
                className="w-full text-xs font-mono-id bg-[#faf8f4] border border-[#d8cfc2] rounded-lg px-2.5 py-1.5"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#4a433c]">Per-session / hr cap</span>
              <input
                type="number"
                min={1}
                max={1000}
                value={hourlyCapDraft}
                onChange={(e) => setHourlyCapDraft(Math.max(1, Number(e.target.value) || 1))}
                className="w-full text-xs font-mono-id bg-[#faf8f4] border border-[#d8cfc2] rounded-lg px-2.5 py-1.5"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <span className="text-[11px] text-[#5c544b]">
            {saveNote || (dirtyControls ? "Unsaved changes." : "Synced with live config.")}
          </span>
          <button
            type="button"
            disabled={saving || !dirtyControls}
            onClick={() =>
              void savePatch(
                {
                  enabled: enabledDraft,
                  rollout_pct: rolloutDraft,
                  daily_llm_turn_cap: dailyCapDraft,
                  session_hourly_turn_cap: hourlyCapDraft,
                },
                enabledDraft ? `Saved rollout (${rolloutDraft}% live)` : "Widget paused across live sites",
              )
            }
            className="px-4 py-1.5 rounded-lg bg-[#1a1816] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            {saving ? "Saving…" : "Save live controls"}
          </button>
        </div>
      </section>

      {/* Main 2-column grid: Snippets + Domains/Health */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-7 space-y-4">
          {/* Script snippet */}
          <section className="studio-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#1a1816]">1. Embed Script Snippet</h3>
                <p className="text-xs text-[#5c544b]">
                  Stable loader URL (<span className="font-mono-id">max-age=300</span>) that lazily loads the versioned Shadow DOM app bundle.
                </p>
              </div>
              <CopyButton text={data.snippet} label="Copy snippet" onCopied={() => onFlash?.("Script snippet copied")} />
            </div>

            <div className="rounded-xl bg-[#1a1816] text-[#f5efe6] p-3.5 overflow-x-auto">
              <pre className="font-mono-id text-[11px] leading-relaxed whitespace-pre-wrap break-all">{data.snippet}</pre>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#5c544b]">
              <span>
                Site key: <code className="font-mono-id font-semibold text-[#1a1816] bg-[#faf8f4] px-1.5 py-0.5 rounded border border-[#ebe4d8]">{data.site_key}</code>
              </span>
              <span>Optional: <code className="font-mono-id">data-position="left"</code></span>
              <span><code className="font-mono-id">data-consent="required"</code></span>
            </div>
          </section>

          {/* Platform instructions & pixels */}
          <section className="studio-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#efeae0] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#1a1816]">2. Storefront &amp; Purchase Tracking</h3>
                <p className="text-xs text-[#5c544b]">Connect checkout &amp; order events for revenue attribution.</p>
              </div>
              <div className="inline-flex rounded-lg bg-[#f3ede3] p-0.5 border border-[#e2d8c9]">
                {(["shopify", "custom"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPlatformTab(t)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                      platformTab === t ? "bg-white text-[#1a1816] shadow-xs" : "text-[#5c544b] hover:text-[#1a1816]"
                    }`}
                  >
                    {t === "shopify" ? "Shopify" : "Other sites"}
                  </button>
                ))}
              </div>
            </div>

            {platformTab === "shopify" ? (
              <div className="space-y-4">
                <div className="rounded-xl bg-[#faf8f4] border border-[#ebe4d8] p-3.5 space-y-2">
                  <div className="text-xs font-bold text-[#1a1816]">theme.liquid installation</div>
                  <ol className="list-decimal list-inside text-xs text-[#4a433c] space-y-1 leading-relaxed">
                    <li>Open <strong>Shopify Admin → Online Store → Themes → Edit code</strong>.</li>
                    <li>Select <code className="font-mono-id bg-white px-1 py-0.5 rounded border border-[#e2d8c9]">layout/theme.liquid</code>.</li>
                    <li>Paste the embed script above just before <code className="font-mono-id">&lt;/body&gt;</code> and save.</li>
                  </ol>
                  <p className="text-[11px] text-[#5c544b]">
                    Automatically reads Shopify Customer Privacy consent (<code className="font-mono-id">analyticsProcessingAllowed()</code>),
                    listens to <code className="font-mono-id">visitorConsentCollected</code>, tracks product views, and tags cart attributes
                    with <code className="font-mono-id">buildmate_session</code>.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-[#1a1816]">Shopify Custom Pixel (Web Pixels API)</div>
                      <p className="text-[11px] text-[#5c544b]">
                        Admin → Settings → Customer events → Add custom pixel. Set Customer privacy permission to{" "}
                        <strong className="text-[#1a1816]">Analytics</strong>.
                      </p>
                    </div>
                    <CopyButton text={data.pixel_code} label="Copy pixel" onCopied={() => onFlash?.("Shopify Custom Pixel copied")} />
                  </div>
                  <div className="rounded-xl bg-[#1a1816] text-[#f5efe6] p-3.5 max-h-72 overflow-auto">
                    <pre className="font-mono-id text-[10.5px] leading-relaxed whitespace-pre">{data.pixel_code}</pre>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-[#1a1816]">Non-Shopify thank-you / order confirmation snippet</div>
                    <p className="text-[11px] text-[#5c544b]">
                      Fire once per order with your order ID, total, currency, and product IDs.
                    </p>
                  </div>
                  <CopyButton text={data.purchase_snippet} label="Copy purchase snippet" onCopied={() => onFlash?.("Purchase snippet copied")} />
                </div>
                <div className="rounded-xl bg-[#1a1816] text-[#f5efe6] p-3.5 overflow-x-auto">
                  <pre className="font-mono-id text-[11px] leading-relaxed whitespace-pre">{data.purchase_snippet}</pre>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right column: Allowed domains + Health + Going live checklist + Privacy */}
        <div className="xl:col-span-5 space-y-4">
          {/* Allowed Domains */}
          <section className="studio-card p-5 space-y-3">
            <div>
              <h3 className="text-sm font-bold text-[#1a1816]">Allowed Domains</h3>
              <p className="text-xs text-[#5c544b]">
                Events sent from unlisted origins return <span className="font-mono-id">403</span>. Supports wildcards like{" "}
                <span className="font-mono-id">*.myshopify.com</span>.
              </p>
            </div>
            <div className="flex gap-2">
              <input
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addDomain();
                  }
                }}
                placeholder="shop.example.com"
                aria-label="Add allowed domain"
                className="flex-1 text-xs font-mono-id bg-[#faf8f4] border border-[#d8cfc2] rounded-lg px-2.5 py-1.5"
              />
              <button
                type="button"
                onClick={addDomain}
                className="px-3 py-1.5 rounded-lg bg-[#f1ebe1] border border-[#d8cfc2] text-xs font-semibold text-[#1a1816] hover:bg-[#e8e0d3] cursor-pointer"
              >
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 min-h-[28px]">
              {domainsDraft.length === 0 ? (
                <span className="text-xs text-rose-800">No domains allowlisted — collector will reject all traffic.</span>
              ) : (
                domainsDraft.map((d) => (
                  <span
                    key={d}
                    className="inline-flex items-center gap-1.5 font-mono-id text-[11px] px-2.5 py-1 rounded-full bg-[#faf8f4] border border-[#ded5c7] text-[#1a1816]"
                  >
                    {d}
                    <button
                      type="button"
                      onClick={() => setDomainsDraft((list) => list.filter((x) => x !== d))}
                      aria-label={`Remove ${d}`}
                      className="text-[#7a7065] hover:text-rose-700 cursor-pointer leading-none"
                    >
                      ×
                    </button>
                  </span>
                ))
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={saving || !dirtyDomains}
                onClick={() => void savePatch({ allowed_domains: domainsDraft }, "Allowed domains updated")}
                className="px-3.5 py-1.5 rounded-lg bg-[#1a1816] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Save domains
              </button>
            </div>
          </section>

          {/* Install Health per domain */}
          <section className="studio-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1a1816]">Install Health</h3>
              <button
                type="button"
                onClick={() => void load()}
                className="text-[11px] font-semibold text-[#5c544b] hover:text-[#1a1816] underline cursor-pointer"
              >
                Refresh
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-2">
              {[
                { label: "Events today", val: data.health.events_today },
                { label: "LLM turns today", val: data.health.llm_turns_today },
                { label: "Consent-denied share", val: `${data.health.consent_denied_share}%` },
                { label: "Blocked turns", val: data.health.blocked_turns_today },
              ].map((m) => (
                <div key={m.label} className="rounded-lg bg-[#faf8f4] border border-[#ebe4d8] px-3 py-2">
                  <div className="text-[10px] uppercase tracking-[0.06em] font-semibold text-[#5c544b]">{m.label}</div>
                  <div className="text-base font-bold text-[#1a1816] tabular-nums mt-0.5">{m.val}</div>
                </div>
              ))}
            </div>

            {data.health.seen.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-[0.07em] text-[#5c544b] border-b border-[#efeae0]">
                      <th className="py-1.5 pr-2 font-semibold">Domain</th>
                      <th className="py-1.5 pr-2 font-semibold text-right">Today</th>
                      <th className="py-1.5 pr-2 font-semibold text-right">Total</th>
                      <th className="py-1.5 font-semibold text-right">Last seen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f2ede4]">
                    {data.health.seen.map((s) => (
                      <tr key={s.host}>
                        <td className="py-2 pr-2 font-mono-id text-[11px] text-[#1a1816] truncate max-w-[160px]" title={s.host}>
                          {s.host}
                        </td>
                        <td className="py-2 pr-2 text-right tabular-nums text-[#3f3831]">
                          {s.today_day === new Date().toISOString().slice(0, 10) ? (s.today ?? 0) : 0}
                        </td>
                        <td className="py-2 pr-2 text-right tabular-nums text-[#3f3831]">{s.events}</td>
                        <td className="py-2 text-right tabular-nums text-[#5c544b] whitespace-nowrap" title={s.last_ts}>
                          {relativeTime(s.last_ts)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-lg bg-[#faf8f4] border border-dashed border-[#ded5c7] p-3 text-xs text-[#5c544b]">
                No events received yet. Open the demo storefront to verify the script tag end-to-end.
              </div>
            )}
          </section>

          {/* Going live checklist */}
          <section className="studio-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1a1816]">Going Live Checklist</h3>
              <span className="font-mono-id text-[11px] px-2 py-0.5 rounded-full bg-[#f1ebe1] text-[#1a1816] font-semibold">
                {checklistDone}/{checklistTotal}
              </span>
            </div>

            <div className="h-1.5 rounded-full bg-[#efeae0] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.round((checklistDone / Math.max(1, checklistTotal)) * 100)}%`, backgroundColor: accent }}
              />
            </div>

            <ul className="space-y-2 text-xs">
              {autoChecks.map((item) => (
                <li key={item.label} className="flex items-start gap-2">
                  <span
                    className={`mt-0.5 w-4 h-4 rounded-full shrink-0 grid place-items-center text-[10px] font-bold ${
                      item.done ? "bg-emerald-600 text-white" : "bg-[#ebe4d8] text-[#7a7065]"
                    }`}
                    aria-hidden="true"
                  >
                    {item.done ? "✓" : "·"}
                  </span>
                  <span className={item.done ? "text-[#1a1816]" : "text-[#5c544b]"}>{item.label}</span>
                </li>
              ))}
              {MANUAL_CHECKS.map((item) => {
                const checked = Boolean(manualDone[item.key]);
                return (
                  <li key={item.key}>
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleManual(item.key)}
                        className="mt-0.5 cursor-pointer"
                        style={{ accentColor: accent }}
                      />
                      <span className={checked ? "text-[#5c544b] line-through" : "text-[#1a1816]"}>{item.label}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Privacy & retention */}
          <section className="rounded-[14px] bg-[#faf8f4] border border-[#e4ddd2] p-4 space-y-1.5 text-xs text-[#4a433c]">
            <div className="font-bold text-[#1a1816] flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
              </svg>
              Privacy &amp; {data.retention_days}-Day Retention
            </div>
            <p className="leading-relaxed">
              Emails, phone numbers, card-like digit runs, and sensitive query parameters are scrubbed before storage.
              When a visitor declines analytics consent, no cookies are written and no tracking events are sent (the
              assistant remains usable).
            </p>
            <p className="leading-relaxed text-[#5c544b]">
              Raw event streams, session transcripts, and order de-dup markers are automatically purged after{" "}
              <strong>{data.retention_days} days</strong> via scheduled cleanup; aggregated daily counters are retained.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
