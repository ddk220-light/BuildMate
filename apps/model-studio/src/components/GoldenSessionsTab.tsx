import { useEffect, useState } from "react";
import { GiftProductCard } from "../gift/GiftProductCard";
import type {
  GoldenSessionDetail,
  GoldenSessionSummary,
  GoldenTurnRecord,
  HydratedProduct,
} from "../gift/types";
import { fmtMoney, humanize, isGiftSlug } from "../gift/types";
import type { StoreSummary } from "../types";

const OUTCOME_FILTERS: { key: string; label: string }[] = [
  { key: "", label: "All" },
  { key: "1", label: "Round 1" },
  { key: "2", label: "Round 2" },
  { key: "3", label: "Round 3" },
  { key: "special", label: "Special" },
];

function invertSwaps(applied: Record<string, string> | undefined): Record<string, string> {
  const inv: Record<string, string> = {};
  if (!applied) return inv;
  for (const [orig, cur] of Object.entries(applied)) {
    inv[cur] = orig;
  }
  return inv;
}

export function GoldenSessionsTab({
  store,
  flash,
}: {
  store: StoreSummary;
  flash?: (msg: string) => void;
}) {
  const [outcome, setOutcome] = useState("");
  const [list, setList] = useState<GoldenSessionSummary[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loadingList, setLoadingList] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<GoldenSessionDetail | null>(null);
  const [products, setProducts] = useState<Record<string, HydratedProduct>>({});
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Editing state for a single turn
  const [editingTurn, setEditingTurn] = useState<number | null>(null);
  const [draftMessage, setDraftMessage] = useState("");
  const [draftQuestion, setDraftQuestion] = useState("");
  const [draftNudges, setDraftNudges] = useState("");
  const [draftLaneWhy, setDraftLaneWhy] = useState<Record<string, string>>({});
  const [draftPickWhy, setDraftPickWhy] = useState<Record<string, string>>({});
  const [draftSwaps, setDraftSwaps] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const notify = (msg: string) => {
    if (flash) flash(msg);
  };

  async function loadList(filter = outcome, keepId?: string | null) {
    if (!isGiftSlug(store.slug)) return;
    setLoadingList(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ page: "1", pageSize: "50" });
      if (filter) qs.set("outcome", filter);
      const r = await fetch(`/api/studio/stores/${store.slug}/golden-sessions?${qs}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
      const items = (j.items || []) as GoldenSessionSummary[];
      setList(items);
      setCounts(j.counts || {});
      const nextId = keepId && items.some((x) => x.id === keepId) ? keepId : items[0]?.id || null;
      setSelectedId(nextId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load golden conversations");
    } finally {
      setLoadingList(false);
    }
  }

  async function loadDetail(id: string | null) {
    if (!id || !isGiftSlug(store.slug)) {
      setDetail(null);
      setProducts({});
      return;
    }
    setLoadingDetail(true);
    setEditingTurn(null);
    try {
      const r = await fetch(`/api/studio/stores/${store.slug}/golden-sessions/${encodeURIComponent(id)}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
      setDetail(j.session);
      setProducts(j.products || {});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load session details");
    } finally {
      setLoadingDetail(false);
    }
  }

  useEffect(() => {
    setOutcome("");
    setSelectedId(null);
    setDetail(null);
    loadList("", null);
  }, [store.slug]);

  useEffect(() => {
    loadDetail(selectedId);
  }, [selectedId, store.slug]);

  function startEdit(idx: number, t: GoldenTurnRecord) {
    setEditingTurn(idx);
    setDraftMessage(t.turn.message || "");
    setDraftQuestion(t.turn.question || "");
    setDraftNudges((t.turn.nudges || []).join("\n"));
    const lw: Record<string, string> = {};
    for (const l of t.turn.lanes || []) lw[l.vibe] = l.why || "";
    setDraftLaneWhy(lw);
    const pw: Record<string, string> = {};
    for (const p of t.turn.picks || []) pw[p.product_id] = p.why_it_fits || "";
    if (t.turn.stretch_pick) pw[t.turn.stretch_pick.product_id] = t.turn.stretch_pick.why_it_fits || "";
    for (const a of t.turn.bundle?.addons || []) pw[a.product_id] = a.why || "";
    setDraftPickWhy(pw);
    setDraftSwaps({});
  }

  async function mutate(payload: Record<string, unknown>, successMsg: string, reloadId?: string) {
    setSaving(true);
    setError(null);
    try {
      const r = await fetch(`/api/studio/stores/${store.slug}/golden-sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
      notify(successMsg);
      const targetId = (reloadId ?? j.id ?? selectedId) || null;
      await loadList(outcome, targetId);
      if (targetId) await loadDetail(targetId);
      setEditingTurn(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function handleSaveTurn(idx: number, t: GoldenTurnRecord) {
    if (!detail) return;
    const inv = invertSwaps(t.applied_swaps);
    const product_swaps: Record<string, string> = {};
    for (const [currentId, newId] of Object.entries(draftSwaps)) {
      if (!newId || newId === currentId) continue;
      const origId = inv[currentId] || currentId;
      product_swaps[origId] = newId;
    }
    const nudges = draftNudges
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 4);
    const patch: Record<string, unknown> = {
      message: draftMessage.trim(),
      question: draftQuestion.trim() ? draftQuestion.trim() : null,
      nudges,
      lane_why: draftLaneWhy,
      pick_why: draftPickWhy,
    };
    if (Object.keys(product_swaps).length > 0) {
      patch.product_swaps = product_swaps;
    }
    mutate(
      { action: "edit_turn", session_id: detail.id, turn_index: idx, patch },
      `Saved turn ${idx + 1} edits`,
      detail.id
    );
  }

  if (!isGiftSlug(store.slug)) {
    return (
      <div className="studio-card p-6 text-sm text-[#5c544b]">
        Golden Conversations are only available for gift stores (Zoci Voci, Lemonade India, Confetti Gifts).
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header + Outcome filter bar */}
      <div className="studio-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-lg font-bold text-[#1a1816]">Golden Conversations</h2>
          <p className="text-xs text-[#5c544b] mt-0.5">
            {counts.all ?? 0} curated multi-turn sessions ({counts.approved ?? 0} approved · {counts.edited ?? 0} edited).
            Product swaps are strictly limited to each turn’s candidate set.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {OUTCOME_FILTERS.map((f) => {
            const active = outcome === f.key;
            const c = f.key === "" ? counts.all : counts[f.key];
            return (
              <button
                key={f.key || "all"}
                type="button"
                onClick={() => {
                  setOutcome(f.key);
                  loadList(f.key, selectedId);
                }}
                className="px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? store.accent : "#ffffff",
                  borderColor: active ? store.accent : "#e4ddd2",
                  color: active ? "#ffffff" : "#4a433c",
                }}
              >
                {f.label} {typeof c === "number" ? `(${c})` : ""}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-900">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Conversation list */}
        <div className="lg:col-span-4 studio-card overflow-hidden">
          <div className="px-3.5 py-2.5 bg-[#faf8f4] border-b border-[#e4ddd2] text-[11px] font-bold uppercase tracking-wider text-[#5c544b]">
            Sessions ({list.length})
          </div>
          <div className="max-h-[680px] overflow-y-auto divide-y divide-[#efe9df]">
            {loadingList ? (
              <div className="p-4 text-xs text-[#5c544b]">Loading golden sessions…</div>
            ) : list.length === 0 ? (
              <div className="p-4 text-xs text-[#5c544b]">No conversations match this filter.</div>
            ) : (
              list.map((s) => {
                const active = selectedId === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedId(s.id)}
                    className="w-full text-left p-3 hover:bg-[#faf8f4] transition-colors cursor-pointer"
                    style={{ backgroundColor: active ? "#f5efe6" : undefined }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-id text-[11px] font-bold text-[#1a1816]">{s.id}</span>
                      <div className="flex items-center gap-1 flex-wrap justify-end">
                        <span
                          className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                          style={{
                            backgroundColor: s.approved ? "#e8f5ec" : "#fef3c7",
                            color: s.approved ? "#1f5b38" : "#92400e",
                          }}
                        >
                          {s.approved ? "Approved" : "Draft"}
                        </span>
                        {s.is_edited && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-sky-50 text-sky-900 border border-sky-200">
                            Edited
                          </span>
                        )}
                        {s.is_custom && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-violet-50 text-violet-900 border border-violet-200">
                            Copy
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1 mt-1.5">
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#f1ebe1] text-[#4a433c]">
                        {humanize(s.category)}
                      </span>
                      {s.recipient && (
                        <span className="text-[10px] text-[#5c544b]">{humanize(s.recipient)}</span>
                      )}
                      {s.occasion && (
                        <span className="text-[10px] text-[#5c544b]">· {humanize(s.occasion)}</span>
                      )}
                      {s.budget?.max && (
                        <span className="text-[10px] text-[#5c544b] tabular-nums">
                          · ≤ {fmtMoney(store.currency_symbol, s.budget.max)}
                        </span>
                      )}
                    </div>
                    {s.opening && (
                      <p className="text-[11px] text-[#5c544b] line-clamp-1 mt-1">“{s.opening}”</p>
                    )}
                    <div className="flex items-center gap-1 mt-1.5 text-[10px] text-[#7b7267]">
                      <span>{s.turns_count} turns:</span>
                      <span className="truncate">{s.stages.join(" → ")}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Visual transcript & inline editor */}
        <div className="lg:col-span-8 space-y-4">
          {loadingDetail ? (
            <div className="studio-card p-6 text-xs text-[#5c544b]">Loading conversation transcript…</div>
          ) : !detail ? (
            <div className="studio-card p-6 text-xs text-[#5c544b]">Select a conversation to inspect or edit.</div>
          ) : (
            <div className="space-y-4">
              {/* Session header & actions */}
              <div className="studio-card p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono-id text-sm font-bold text-[#1a1816]">{detail.id}</span>
                      <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[#f1ebe1] text-[#4a433c]">
                        {humanize(detail.category)}
                      </span>
                      <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[#faf8f4] border border-[#e4ddd2] text-[#4a433c]">
                        Outcome: {detail.outcome_round === "special" ? "Special" : `Round ${detail.outcome_round}`}
                      </span>
                      {detail.duplicated_from && (
                        <span className="text-[10.5px] text-[#6d6256]">Duplicated from {detail.duplicated_from}</span>
                      )}
                    </div>
                    {detail.hidden_brief && (
                      <div className="flex flex-wrap gap-1.5 mt-2 text-[11px]">
                        {detail.hidden_brief.recipient && (
                          <span className="px-2 py-0.5 rounded-full bg-[#f4efe7] text-[#3f3831]">
                            For: {humanize(detail.hidden_brief.recipient)}
                          </span>
                        )}
                        {detail.hidden_brief.occasion && (
                          <span className="px-2 py-0.5 rounded-full bg-[#f4efe7] text-[#3f3831]">
                            Occasion: {humanize(detail.hidden_brief.occasion)}
                          </span>
                        )}
                        {detail.hidden_brief.true_budget?.max && (
                          <span className="px-2 py-0.5 rounded-full bg-[#f4efe7] text-[#3f3831] tabular-nums">
                            Budget: {fmtMoney(store.currency_symbol, detail.hidden_brief.true_budget.min || 0, detail.hidden_brief.true_budget.max)}
                          </span>
                        )}
                        {detail.hidden_brief.pincode && (
                          <span className="px-2 py-0.5 rounded-full bg-[#eef5f0] text-[#214f36]">
                            PIN {detail.hidden_brief.pincode}
                          </span>
                        )}
                        {typeof detail.hidden_brief.has_photo === "boolean" && (
                          <span className="px-2 py-0.5 rounded-full bg-[#f4efe7] text-[#3f3831]">
                            {detail.hidden_brief.has_photo ? "Has photo" : "No photo"}
                          </span>
                        )}
                        {detail.hidden_brief.deadline_days && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-900">
                            Deadline: {detail.hidden_brief.deadline_days}d
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        mutate(
                          { action: "approve", session_id: detail.id, approved: !detail.approved },
                          !detail.approved ? `Approved ${detail.id}` : `Marked ${detail.id} as draft`,
                          detail.id
                        )
                      }
                      className="px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer disabled:opacity-50"
                      style={{
                        backgroundColor: detail.approved ? "#e8f5ec" : store.accent,
                        borderColor: detail.approved ? "#b5d9c0" : store.accent,
                        color: detail.approved ? "#1f5b38" : "#ffffff",
                      }}
                    >
                      {detail.approved ? "✓ Approved (Unapprove)" : "Approve"}
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        mutate({ action: "duplicate", session_id: detail.id }, `Duplicated ${detail.id} for editing`)
                      }
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#d8cfc2] bg-white text-[#1a1816] hover:bg-[#f4efe7] cursor-pointer disabled:opacity-50"
                    >
                      Duplicate & edit
                    </button>
                    {detail.is_custom && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          mutate({ action: "delete_duplicate", session_id: detail.id }, `Deleted duplicate ${detail.id}`, "")
                        }
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-rose-200 bg-rose-50 text-rose-900 hover:bg-rose-100 cursor-pointer disabled:opacity-50"
                      >
                        Delete copy
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Turns */}
              {detail.turns.map((t, idx) => {
                const isEditing = editingTurn === idx;
                const candIds = t.candidates_ids || [];
                const swapOptions = candIds.map((cid) => ({
                  id: cid,
                  label: `${products[cid]?.title || cid} (${products[cid] ? fmtMoney(store.currency_symbol, products[cid].price_min) : cid})`,
                }));

                const shownIdsForTurn = Array.from(
                  new Set([
                    ...(t.turn.lanes || []).flatMap((l) => l.product_ids || []),
                    ...(t.turn.picks || []).map((p) => p.product_id),
                    ...(t.turn.stretch_pick ? [t.turn.stretch_pick.product_id] : []),
                    ...(t.turn.bundle ? [t.turn.bundle.hero_product_id, ...(t.turn.bundle.addons || []).map((a) => a.product_id)] : []),
                  ])
                );

                return (
                  <div key={idx} className="studio-card p-4 space-y-3">
                    {/* Turn header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#efe9df]">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-[10.5px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full text-white"
                          style={{ backgroundColor: store.accent }}
                        >
                          Turn {idx + 1} · {t.stage}
                        </span>
                        <span className="text-[11px] font-mono-id text-[#6d6256]">event: {t.event.type}</span>
                        {t.edit?.updated_at && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-900 border border-sky-200">
                            Edited
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {t.edit && !isEditing && (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() =>
                              mutate(
                                { action: "edit_turn", session_id: detail.id, turn_index: idx, revert: true },
                                `Reverted turn ${idx + 1}`,
                                detail.id
                              )
                            }
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-[#d8cfc2] bg-white text-[#5c544b] hover:text-[#1a1816] cursor-pointer"
                          >
                            Revert
                          </button>
                        )}
                        {!isEditing ? (
                          <button
                            type="button"
                            onClick={() => startEdit(idx, t)}
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-[#d8cfc2] bg-[#faf8f4] text-[#1a1816] hover:bg-[#f1ebe1] cursor-pointer"
                          >
                            Edit turn
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => setEditingTurn(null)}
                              className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-[#d8cfc2] bg-white text-[#5c544b] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleSaveTurn(idx, t)}
                              className="text-[11px] font-bold px-3 py-1 rounded-lg text-white cursor-pointer disabled:opacity-50"
                              style={{ backgroundColor: store.accent }}
                            >
                              {saving ? "Saving…" : "Save edit"}
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Shopper event bubble */}
                    <div className="rounded-xl bg-[#faf8f4] border border-[#ebe4d9] px-3 py-2 text-xs text-[#3f3831]">
                      <span className="font-bold text-[#1a1816] mr-1.5">Shopper ({t.event.type}):</span>
                      {t.event.text && <span>“{t.event.text}” </span>}
                      {t.event.chip && <span className="px-1.5 py-0.5 rounded bg-white border border-[#e4ddd2] mr-1">{t.event.chip}</span>}
                      {t.event.lane_vibe && <span className="px-1.5 py-0.5 rounded bg-white border border-[#e4ddd2] mr-1">lane:{t.event.lane_vibe}</span>}
                      {t.event.product_id && <span className="font-mono-id text-[11px]">picked:{products[t.event.product_id]?.title || t.event.product_id}</span>}
                      {t.event.liked?.length ? <span className="text-emerald-800 ml-1">❤️ {t.event.liked.length}</span> : null}
                      {t.event.rejected?.length ? <span className="text-rose-800 ml-1">✕ {t.event.rejected.length}</span> : null}
                    </div>

                    {/* Advisor copy (view or inline edit) */}
                    {isEditing ? (
                      <div className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/40 p-3">
                        <div>
                          <label className="block text-[11px] font-bold text-[#1a1816] mb-1">Advisor message</label>
                          <textarea
                            rows={2}
                            value={draftMessage}
                            onChange={(e) => setDraftMessage(e.target.value)}
                            className="w-full rounded-lg border border-[#d8cfc2] bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-[#1a1816] mb-1">Question</label>
                            <input
                              type="text"
                              value={draftQuestion}
                              onChange={(e) => setDraftQuestion(e.target.value)}
                              className="w-full rounded-lg border border-[#d8cfc2] bg-white px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-[#1a1816] mb-1">Nudges (one per line, max 4)</label>
                            <textarea
                              rows={2}
                              value={draftNudges}
                              onChange={(e) => setDraftNudges(e.target.value)}
                              className="w-full rounded-lg border border-[#d8cfc2] bg-white px-2.5 py-1.5 text-xs"
                            />
                          </div>
                        </div>

                        {(t.turn.lanes || []).length > 0 && (
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-bold text-[#1a1816]">Lane “why” descriptions</div>
                            {t.turn.lanes.map((lane) => (
                              <div key={lane.vibe} className="flex items-center gap-2">
                                <span className="text-[11px] font-semibold w-32 shrink-0 truncate">{lane.title}</span>
                                <input
                                  type="text"
                                  value={draftLaneWhy[lane.vibe] ?? ""}
                                  onChange={(e) => setDraftLaneWhy((prev) => ({ ...prev, [lane.vibe]: e.target.value }))}
                                  className="flex-1 rounded-lg border border-[#d8cfc2] bg-white px-2.5 py-1 text-xs"
                                />
                              </div>
                            ))}
                          </div>
                        )}

                        {Object.keys(draftPickWhy).length > 0 && (
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-bold text-[#1a1816]">Pick / add-on “why” notes</div>
                            {Object.keys(draftPickWhy).map((pid) => (
                              <div key={pid} className="space-y-0.5">
                                <span className="text-[10.5px] font-medium text-[#5c544b] block truncate">
                                  {products[pid]?.title || pid}
                                </span>
                                <input
                                  type="text"
                                  value={draftPickWhy[pid] ?? ""}
                                  onChange={(e) => setDraftPickWhy((prev) => ({ ...prev, [pid]: e.target.value }))}
                                  className="w-full rounded-lg border border-[#d8cfc2] bg-white px-2.5 py-1 text-xs"
                                />
                              </div>
                            ))}
                          </div>
                        )}

                        {swapOptions.length > 0 && shownIdsForTurn.length > 0 && (
                          <div className="space-y-1.5 pt-1 border-t border-sky-200/70">
                            <div className="text-[11px] font-bold text-[#1a1816]">
                              Swap product (restricted to {swapOptions.length} turn candidates)
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {shownIdsForTurn.map((pid) => (
                                <label key={pid} className="block text-[10.5px] text-[#4a433c]">
                                  <span className="block truncate font-semibold mb-0.5">{products[pid]?.title || pid}</span>
                                  <select
                                    value={draftSwaps[pid] || pid}
                                    onChange={(e) => setDraftSwaps((prev) => ({ ...prev, [pid]: e.target.value }))}
                                    className="w-full rounded-lg border border-[#d8cfc2] bg-white px-2 py-1 text-[11px] cursor-pointer"
                                  >
                                    {!swapOptions.some((o) => o.id === pid) && (
                                      <option value={pid}>{products[pid]?.title || pid} (current)</option>
                                    )}
                                    {swapOptions.map((o) => (
                                      <option key={o.id} value={o.id}>
                                        {o.id === pid ? `Keep: ${o.label}` : `Swap → ${o.label}`}
                                      </option>
                                    ))}
                                  </select>
                                </label>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-sm text-[#1a1816] leading-relaxed">{t.turn.message}</p>
                        {t.turn.question && (
                          <p className="text-xs font-semibold text-[#4a433c]">Question: {t.turn.question}</p>
                        )}
                        {t.turn.nudges?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {t.turn.nudges.map((n) => (
                              <span key={n} className="text-[10.5px] px-2.5 py-0.5 rounded-full bg-[#f4efe7] text-[#4a433c] border border-[#e4ddd2]">
                                {n}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Visual lanes */}
                    {(t.turn.lanes || []).length > 0 && (
                      <div className="space-y-2.5">
                        {t.turn.lanes.map((lane) => (
                          <div key={lane.vibe} className="rounded-xl bg-[#fcfbf8] border border-[#ebe4d9] p-2.5 space-y-2">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-xs font-bold text-[#1a1816]">{lane.title}</span>
                              <span className="text-[11px] text-[#6d6256]">{lane.why}</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {lane.product_ids.map((pid) => (
                                <GiftProductCard
                                  key={pid}
                                  product={products[pid]}
                                  productId={pid}
                                  currencySymbol={store.currency_symbol}
                                  accent={store.accent}
                                  layout="mini"
                                />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Picks + stretch */}
                    {(t.turn.picks || []).length > 0 && (
                      <div className="space-y-2">
                        {t.turn.picks.map((p) => (
                          <GiftProductCard
                            key={p.product_id}
                            product={products[p.product_id]}
                            productId={p.product_id}
                            currencySymbol={store.currency_symbol}
                            accent={store.accent}
                            layout="row"
                            badge={p.label === "best_match" ? "Best Match" : "Alternative"}
                            subtitle={p.why_it_fits}
                            note={
                              p.variant_suggestion
                                ? `Recommended: ${p.variant_suggestion.value} — ${p.variant_suggestion.reason}`
                                : p.personalization_note
                            }
                          />
                        ))}
                        {t.turn.stretch_pick && (
                          <GiftProductCard
                            product={products[t.turn.stretch_pick.product_id]}
                            productId={t.turn.stretch_pick.product_id}
                            currencySymbol={store.currency_symbol}
                            accent="#1a1816"
                            layout="row"
                            badge={`Premium Upgrade +${fmtMoney(store.currency_symbol, t.turn.stretch_pick.extra_cost)}`}
                            subtitle={t.turn.stretch_pick.why_it_fits}
                          />
                        )}
                      </div>
                    )}

                    {/* Bundle */}
                    {t.turn.bundle && (
                      <div className="rounded-xl bg-[#fcfbf8] border border-[#ebe4d9] p-3 space-y-2.5">
                        <GiftProductCard
                          product={products[t.turn.bundle.hero_product_id]}
                          productId={t.turn.bundle.hero_product_id}
                          currencySymbol={store.currency_symbol}
                          accent={store.accent}
                          layout="row"
                          badge="Hero Gift"
                        />
                        {t.turn.bundle.addons.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {t.turn.bundle.addons.map((a) => (
                              <div key={a.product_id} className="space-y-1">
                                <GiftProductCard
                                  product={products[a.product_id]}
                                  productId={a.product_id}
                                  currencySymbol={store.currency_symbol}
                                  accent={store.accent}
                                  layout="mini"
                                />
                                <p className="text-[10.5px] text-[#5c544b] px-1">{a.why}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4a433c] pt-1 border-t border-[#e4ddd2]">
                          <span>{t.turn.bundle.delivery_note}</span>
                          {t.turn.bundle.total_price !== undefined && (
                            <span className="font-bold tabular-nums text-[#1a1816]">
                              Total: {fmtMoney(store.currency_symbol, t.turn.bundle.total_price)}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
