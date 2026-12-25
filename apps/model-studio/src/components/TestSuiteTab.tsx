import { useEffect, useState } from "react";
import { GiftProductCard } from "../gift/GiftProductCard";
import type { GoldenSessionDetail, GoldenSessionSummary, HydratedProduct } from "../gift/types";
import { fmtMoney, humanize, isGiftSlug } from "../gift/types";
import type { StoreSummary } from "../types";

const OUTCOME_FILTERS: { key: string; label: string }[] = [
  { key: "", label: "All" },
  { key: "1", label: "Round 1" },
  { key: "2", label: "Round 2" },
  { key: "3", label: "Round 3" },
  { key: "special", label: "Special" },
];

export function TestSuiteTab({ store }: { store: StoreSummary }) {
  const [outcome, setOutcome] = useState("");
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{
    total: number;
    page: number;
    pageSize: number;
    summary: { total: number; by_outcome: Record<string, number>; by_category: Record<string, number> };
    items: GoldenSessionSummary[];
  }>({ total: 0, page: 1, pageSize: 20, summary: { total: 0, by_outcome: {}, by_category: {} }, items: [] });
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<GoldenSessionDetail | null>(null);
  const [products, setProducts] = useState<Record<string, HydratedProduct>>({});
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadPage(p = page, out = outcome, cat = category, q = query) {
    if (!isGiftSlug(store.slug)) return;
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ page: String(p) });
      if (out) qs.set("outcome", out);
      if (cat) qs.set("category", cat);
      if (q.trim()) qs.set("q", q.trim());
      const r = await fetch(`/api/studio/stores/${store.slug}/test-sessions?${qs}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
      setData(j);
      if (j.items?.length && !j.items.some((x: GoldenSessionSummary) => x.id === selectedId)) {
        setSelectedId(j.items[0].id);
      } else if (!j.items?.length) {
        setSelectedId(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load test suite");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setOutcome("");
    setCategory("");
    setQuery("");
    setPage(1);
    setSelectedId(null);
    setDetail(null);
    loadPage(1, "", "", "");
  }, [store.slug]);

  useEffect(() => {
    if (!selectedId || !isGiftSlug(store.slug)) {
      setDetail(null);
      setProducts({});
      return;
    }
    let cancelled = false;
    setLoadingDetail(true);
    fetch(`/api/studio/stores/${store.slug}/test-sessions/${encodeURIComponent(selectedId)}`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
        return j;
      })
      .then((j) => {
        if (!cancelled) {
          setDetail(j.session);
          setProducts(j.products || {});
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load session");
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedId, store.slug]);

  if (!isGiftSlug(store.slug)) {
    return (
      <div className="studio-card p-6 text-sm text-[#5c544b]">
        The 500-session Test Suite is only available for gift stores.
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil((data.total || 0) / (data.pageSize || 20)));
  const categories = Object.entries(data.summary.by_category || {}).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-4">
      <div className="studio-card p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-lg font-bold text-[#1a1816]">500-Session Test Suite</h2>
            <p className="text-xs text-[#5c544b] mt-0.5">
              Used for closed-loop evaluation: the simulated shopper reacts to whatever the model replies.
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#f4efe7] text-[#4a433c] border border-[#e4ddd2]">
            Read-only · {data.summary.total} sessions
          </span>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <div className="flex flex-wrap gap-1">
            {OUTCOME_FILTERS.map((f) => {
              const active = outcome === f.key;
              const cnt = f.key === "" ? data.summary.total : data.summary.by_outcome[f.key] || 0;
              return (
                <button
                  key={f.key || "all"}
                  type="button"
                  onClick={() => {
                    setOutcome(f.key);
                    setPage(1);
                    loadPage(1, f.key, category, query);
                  }}
                  className="px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: active ? store.accent : "#ffffff",
                    borderColor: active ? store.accent : "#e4ddd2",
                    color: active ? "#ffffff" : "#4a433c",
                  }}
                >
                  {f.label} ({cnt})
                </button>
              );
            })}
          </div>
          <select
            value={category}
            onChange={(e) => {
              const val = e.target.value;
              setCategory(val);
              setPage(1);
              loadPage(1, outcome, val, query);
            }}
            aria-label="Filter by category"
            className="rounded-lg border border-[#d8cfc2] bg-white px-2.5 py-1.5 text-xs text-[#1a1816] cursor-pointer"
          >
            <option value="">All categories</option>
            {categories.map(([cat, cnt]) => (
              <option key={cat} value={cat}>
                {humanize(cat)} ({cnt})
              </option>
            ))}
          </select>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              loadPage(1, outcome, category, query);
            }}
            className="flex items-center gap-1.5 flex-1 min-w-[200px]"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search id, recipient, occasion, PIN, message…"
              className="flex-1 rounded-lg border border-[#d8cfc2] bg-[#faf8f4] px-2.5 py-1.5 text-xs focus:outline-none focus:bg-white"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-white cursor-pointer"
              style={{ backgroundColor: store.accent }}
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-900">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Session list */}
        <div className="lg:col-span-5 studio-card overflow-hidden">
          <div className="px-3.5 py-2.5 bg-[#faf8f4] border-b border-[#e4ddd2] flex items-center justify-between text-[11px] font-bold text-[#5c544b]">
            <span>{data.total} matching</span>
            <span>Page {page} of {totalPages}</span>
          </div>
          <div className="divide-y divide-[#efe9df] max-h-[600px] overflow-y-auto">
            {loading ? (
              <div className="p-4 text-xs text-[#5c544b]">Loading sessions…</div>
            ) : data.items.length === 0 ? (
              <div className="p-4 text-xs text-[#5c544b]">No sessions match your filters.</div>
            ) : (
              data.items.map((s) => {
                const active = selectedId === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedId(s.id)}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-[#faf8f4] transition-colors cursor-pointer"
                    style={{ backgroundColor: active ? "#f5efe6" : undefined }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-id text-[11px] font-bold text-[#1a1816]">{s.id}</span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#f1ebe1] text-[#4a433c]">
                        {humanize(s.category)}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5c544b] mt-1">
                      {humanize(s.recipient)} · {humanize(s.occasion)}
                      {s.budget?.max ? ` · ≤ ${fmtMoney(store.currency_symbol, s.budget.max)}` : ""}
                      {s.pincode ? ` · PIN ${s.pincode}` : ""}
                    </div>
                    {s.opening && <p className="text-[10.5px] text-[#6d6256] line-clamp-1 mt-0.5">“{s.opening}”</p>}
                  </button>
                );
              })
            )}
          </div>
          <div className="px-3 py-2 bg-[#faf8f4] border-t border-[#e4ddd2] flex items-center justify-between text-xs">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => {
                const next = page - 1;
                setPage(next);
                loadPage(next, outcome, category, query);
              }}
              className="px-2.5 py-1 rounded-lg border border-[#d8cfc2] bg-white disabled:opacity-40 cursor-pointer"
            >
              ← Prev
            </button>
            <span className="text-[11px] text-[#5c544b] tabular-nums">
              {data.total === 0 ? 0 : (page - 1) * data.pageSize + 1}–{Math.min(page * data.pageSize, data.total)} of {data.total}
            </span>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => {
                const next = page + 1;
                setPage(next);
                loadPage(next, outcome, category, query);
              }}
              className="px-2.5 py-1 rounded-lg border border-[#d8cfc2] bg-white disabled:opacity-40 cursor-pointer"
            >
              Next →
            </button>
          </div>
        </div>

        {/* Read-only transcript */}
        <div className="lg:col-span-7 space-y-3">
          {loadingDetail ? (
            <div className="studio-card p-6 text-xs text-[#5c544b]">Loading reference transcript…</div>
          ) : !detail ? (
            <div className="studio-card p-6 text-xs text-[#5c544b]">Select a test session to inspect its hidden brief and reference turns.</div>
          ) : (
            <div className="space-y-3">
              <div className="studio-card p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-id text-sm font-bold text-[#1a1816]">{detail.id}</span>
                  <div className="flex items-center gap-1.5 text-[10.5px]">
                    {detail.seed !== undefined && (
                      <span className="font-mono-id px-2 py-0.5 rounded bg-[#f4efe7] text-[#5c544b]">seed:{detail.seed}</span>
                    )}
                    <span className="font-semibold px-2 py-0.5 rounded bg-[#f1ebe1] text-[#4a433c]">{humanize(detail.category)}</span>
                  </div>
                </div>
                {detail.hidden_brief && (
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <span className="px-2 py-0.5 rounded-full bg-[#f4efe7] text-[#3f3831]">
                      For: {humanize(detail.hidden_brief.recipient)}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#f4efe7] text-[#3f3831]">
                      Occasion: {humanize(detail.hidden_brief.occasion)}
                    </span>
                    {detail.hidden_brief.true_budget?.max && (
                      <span className="px-2 py-0.5 rounded-full bg-[#f4efe7] text-[#3f3831] tabular-nums">
                        True budget: {fmtMoney(store.currency_symbol, detail.hidden_brief.true_budget.min || 0, detail.hidden_brief.true_budget.max)}
                      </span>
                    )}
                    {detail.hidden_brief.true_vibes?.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-[#f4efe7] text-[#3f3831]">
                        Vibes: {detail.hidden_brief.true_vibes.join(", ")}
                      </span>
                    )}
                    {detail.hidden_brief.dislike_kinds?.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-900">
                        Avoid: {detail.hidden_brief.dislike_kinds.join(", ")}
                      </span>
                    )}
                    {detail.hidden_brief.pincode && (
                      <span className="px-2 py-0.5 rounded-full bg-[#eef5f0] text-[#214f36]">
                        PIN {detail.hidden_brief.pincode}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {detail.turns.map((t, idx) => (
                <div key={idx} className="studio-card p-3.5 space-y-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: store.accent }}
                    >
                      Turn {idx + 1} · {t.stage}
                    </span>
                    <span className="text-[10.5px] font-mono-id text-[#6d6256]">{t.event.type}</span>
                  </div>
                  {(t.event.text || t.event.chip) && (
                    <div className="rounded-lg bg-[#faf8f4] border border-[#ebe4d9] px-2.5 py-1.5 text-xs text-[#3f3831]">
                      <strong>Shopper:</strong> {t.event.text || t.event.chip}
                    </div>
                  )}
                  <p className="text-xs text-[#1a1816] leading-relaxed">{t.turn.message}</p>
                  {(t.turn.lanes || []).length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {t.turn.lanes.map((l) => (
                        <div key={l.vibe} className="rounded-lg bg-[#fcfbf8] border border-[#ebe4d9] px-2.5 py-1.5 text-[11px]">
                          <strong>{l.title}:</strong> {l.product_ids.map((pid) => products[pid]?.title || pid).slice(0, 2).join(", ")}
                        </div>
                      ))}
                    </div>
                  )}
                  {(t.turn.picks || []).length > 0 && (
                    <div className="space-y-1.5">
                      {t.turn.picks.map((p) => (
                        <GiftProductCard
                          key={p.product_id}
                          product={products[p.product_id]}
                          productId={p.product_id}
                          currencySymbol={store.currency_symbol}
                          accent={store.accent}
                          layout="mini"
                        />
                      ))}
                    </div>
                  )}
                  {t.turn.bundle && (
                    <GiftProductCard
                      product={products[t.turn.bundle.hero_product_id]}
                      productId={t.turn.bundle.hero_product_id}
                      currencySymbol={store.currency_symbol}
                      accent={store.accent}
                      layout="mini"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
