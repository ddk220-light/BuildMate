import { useEffect, useState } from "react";
import type { GiftEvalMetrics, GiftEvalReport } from "../gift/types";
import { fmtMoney, humanize, isGiftSlug } from "../gift/types";
import type { StoreSummary } from "../types";

interface MetricRow {
  label: string;
  key: keyof GiftEvalMetrics;
  unit: "%" | "num" | "tok" | "ms";
  lowerIsBetter?: boolean;
}

const METRIC_ROWS: MetricRow[] = [
  { label: "success@3", key: "success_at_3_pct", unit: "%" },
  { label: "Avg rounds to pick", key: "avg_rounds_to_pick", unit: "num", lowerIsBetter: true },
  { label: "Abandon rate", key: "abandon_rate_pct", unit: "%", lowerIsBetter: true },
  { label: "Valid JSON", key: "valid_json_pct", unit: "%" },
  { label: "ID grounding", key: "id_grounding_pct", unit: "%" },
  { label: "Budget OK", key: "budget_ok_pct", unit: "%" },
  { label: "Lane diversity", key: "lane_diversity_pct", unit: "%" },
  { label: "Reaction adherence", key: "reaction_adherence_pct", unit: "%" },
  { label: "Store alignment", key: "store_alignment_pct", unit: "%" },
  { label: "Repair rate", key: "repair_rate_pct", unit: "%", lowerIsBetter: true },
  { label: "Avg tokens / session", key: "avg_tokens_per_session", unit: "tok", lowerIsBetter: true },
  { label: "Avg latency / session", key: "avg_latency_ms_per_session", unit: "ms", lowerIsBetter: true },
];

function fmtVal(val: unknown, unit: MetricRow["unit"]): string {
  const n = Number(val);
  if (!Number.isFinite(n)) return "—";
  if (unit === "%") return `${n.toFixed(1)}%`;
  if (unit === "ms") return `${(n / 1000).toFixed(2)}s`;
  if (unit === "tok") return Math.round(n).toLocaleString("en-IN");
  return n.toFixed(2);
}

export function GiftEvalSection({
  store,
  flash,
}: {
  store: StoreSummary;
  flash?: (msg: string) => void;
}) {
  const [report, setReport] = useState<GiftEvalReport | null>(null);
  const [activeModel, setActiveModel] = useState<string>("gift-skill-v1");
  const [loading, setLoading] = useState(false);
  const [promoting, setPromoting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [replayFilter, setReplayFilter] = useState<"all" | "candidate" | "judged">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  async function loadEval() {
    if (!isGiftSlug(store.slug)) return;
    setLoading(true);
    setError(null);
    try {
      const r = await fetch(`/api/studio/stores/${store.slug}/gift-eval`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
      setReport(j.report || null);
      setActiveModel(j.gift_model || "gift-skill-v1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load gift evaluation");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setReplayFilter("all");
    setExpandedId(null);
    loadEval();
  }, [store.slug]);

  async function promoteGiftModel(modelId: string) {
    setPromoting(true);
    setError(null);
    try {
      const r = await fetch(`/api/studio/stores/${store.slug}/promote-gift`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model_id: modelId, actor: "studio" }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
      setActiveModel(j.gift_model || modelId);
      if (flash) flash(`Gift Builder routed to ${j.gift_model || modelId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to promote gift model");
    } finally {
      setPromoting(false);
    }
  }

  if (!isGiftSlug(store.slug)) return null;

  const candidateLabel = report?.candidate_model || "gift-skill-v1";
  const isCandidatePromoted = activeModel === candidateLabel;
  const replays = (report?.replays || []).filter((r) => {
    if (replayFilter === "candidate") return r.judge?.winner === "candidate" || (r.candidate.success_at_3 && !r.base.success_at_3);
    if (replayFilter === "judged") return Boolean(r.judge);
    return true;
  });

  return (
    <section className="space-y-4">
      {/* Header + Promote action */}
      <div className="studio-card p-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[11px] uppercase tracking-[0.14em] font-bold text-[#7b7267]">
            Gift Builder Closed-Loop Evaluation
          </div>
          <h3 className="font-serif-display text-lg font-bold text-[#1a1816] mt-0.5">
            Base vs {candidateLabel}
          </h3>
          <p className="text-xs text-[#5c544b] mt-1">
            Active gift model:{" "}
            <code className="font-mono-id text-[11px] bg-[#f3eee6] px-1.5 py-0.5 rounded font-semibold text-[#1a1816]">
              {activeModel}
            </code>
            {report?.evaluated_at && (
              <span className="ml-2 text-[#7b7267]">· Evaluated {new Date(report.evaluated_at).toLocaleDateString()}</span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {activeModel !== "base" && (
            <button
              type="button"
              disabled={promoting}
              onClick={() => promoteGiftModel("base")}
              className="px-3 py-1.5 rounded-lg border border-[#d8cfc2] bg-white text-xs font-semibold text-[#4a433c] hover:bg-[#f4efe7] cursor-pointer disabled:opacity-50"
            >
              Switch to base
            </button>
          )}
          <button
            type="button"
            disabled={promoting || isCandidatePromoted}
            onClick={() => promoteGiftModel(candidateLabel)}
            className="px-4 py-1.5 rounded-lg text-xs font-bold text-white cursor-pointer disabled:opacity-60 shadow-sm"
            style={{ backgroundColor: isCandidatePromoted ? "#1f5b38" : store.accent }}
          >
            {isCandidatePromoted ? `✓ ${candidateLabel} Active` : `Promote gift model (${candidateLabel})`}
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-900">
          {error}
        </div>
      )}

      {loading ? (
        <div className="studio-card p-6 text-xs text-[#5c544b]">Loading gift evaluation report…</div>
      ) : !report ? (
        <div className="studio-card p-8 text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            Evaluation pending
          </div>
          <p className="text-sm font-semibold text-[#1a1816] pt-1">
            Closed-loop benchmark for {store.name} hasn’t been published yet.
          </p>
          <p className="text-xs text-[#5c544b] max-w-lg mx-auto leading-relaxed">
            Once <code className="font-mono-id text-[11px] bg-[#f3eee6] px-1 rounded">gift-skill-v1</code> finishes training
            and <code className="font-mono-id text-[11px] bg-[#f3eee6] px-1 rounded">eval_gift.mjs</code> +{" "}
            <code className="font-mono-id text-[11px] bg-[#f3eee6] px-1 rounded">judge_gift.mjs</code> run, the full
            Base vs {candidateLabel} metric table, judge summary, and 40 side-by-side replays will appear here automatically.
          </p>
        </div>
      ) : (
        <>
          {/* Judge summary banner */}
          {report.judge_summary && (
            <div className="studio-card p-4 bg-[#faf8f4] grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <div className="text-[10.5px] uppercase tracking-wider font-bold text-[#7b7267]">Judge win rate</div>
                <div className="text-xl font-bold tabular-nums mt-0.5" style={{ color: store.accent }}>
                  {report.judge_summary.win_rate_pct}%
                </div>
              </div>
              <div>
                <div className="text-[10.5px] uppercase tracking-wider font-bold text-[#7b7267]">Non-loss rate</div>
                <div className="text-xl font-bold tabular-nums text-[#1a1816] mt-0.5">
                  {report.judge_summary.non_loss_rate_pct}%
                </div>
              </div>
              <div>
                <div className="text-[10.5px] uppercase tracking-wider font-bold text-[#7b7267]">Avg score (Base → Cand)</div>
                <div className="text-base font-bold tabular-nums text-[#1a1816] mt-1">
                  {report.judge_summary.avg_base_score} → {report.judge_summary.avg_candidate_score}
                </div>
              </div>
              <div>
                <div className="text-[10.5px] uppercase tracking-wider font-bold text-[#7b7267]">W / T / L</div>
                <div className="text-base font-bold tabular-nums text-[#1a1816] mt-1">
                  {report.judge_summary.candidate_wins} / {report.judge_summary.ties} / {report.judge_summary.base_wins}
                </div>
              </div>
              <div>
                <div className="text-[10.5px] uppercase tracking-wider font-bold text-[#7b7267]">Judge model</div>
                <div className="text-xs font-mono-id text-[#4a433c] mt-1.5 truncate">{report.judge_summary.judge_model}</div>
              </div>
            </div>
          )}

          {/* Metrics comparison table */}
          <div className="studio-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#faf8f4] border-b border-[#e4ddd2] text-[11px] uppercase tracking-wider text-[#5c544b]">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Metric</th>
                    <th className="px-4 py-2.5 font-bold text-right">Base ({report.base_metrics.sessions} sess)</th>
                    <th className="px-4 py-2.5 font-bold text-right">{candidateLabel} ({report.candidate_metrics.sessions} sess)</th>
                    <th className="px-4 py-2.5 font-bold text-right">Delta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efe9df]">
                  {METRIC_ROWS.map((row) => {
                    const bVal = Number(report.base_metrics[row.key] ?? 0);
                    const cVal = Number(report.candidate_metrics[row.key] ?? 0);
                    const diff = cVal - bVal;
                    const improved = row.lowerIsBetter ? diff < 0 : diff > 0;
                    const regressed = row.lowerIsBetter ? diff > 0 : diff < 0;
                    const deltaStr =
                      row.unit === "%"
                        ? `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}pp`
                        : row.unit === "ms"
                          ? `${diff >= 0 ? "+" : ""}${(diff / 1000).toFixed(2)}s`
                          : row.unit === "tok"
                            ? `${diff >= 0 ? "+" : ""}${Math.round(diff)}`
                            : `${diff >= 0 ? "+" : ""}${diff.toFixed(2)}`;
                    return (
                      <tr key={row.key} className="hover:bg-[#fcfbf8]">
                        <td className="px-4 py-2.5 font-semibold text-[#1a1816]">{row.label}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-[#5c544b]">
                          {fmtVal(report.base_metrics[row.key], row.unit)}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums font-bold text-[#1a1816]">
                          {fmtVal(report.candidate_metrics[row.key], row.unit)}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums font-bold">
                          <span
                            className="px-2 py-0.5 rounded-full text-[10.5px]"
                            style={{
                              backgroundColor: diff === 0 ? "#f4efe7" : improved ? "#e8f5ec" : regressed ? "#ffe4e6" : "#f4efe7",
                              color: diff === 0 ? "#5c544b" : improved ? "#1f5b38" : regressed ? "#9f1239" : "#5c544b",
                            }}
                          >
                            {deltaStr}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 40 Side-by-side replays */}
          <div className="studio-card overflow-hidden">
            <div className="px-4 py-3 bg-[#faf8f4] border-b border-[#e4ddd2] flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#1a1816]">
                Side-by-side replays ({replays.length} of {report.replays.length})
              </div>
              <div className="flex gap-1">
                {(
                  [
                    ["all", "All"],
                    ["candidate", "Candidate better"],
                    ["judged", "Judged"],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setReplayFilter(k)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer"
                    style={{
                      backgroundColor: replayFilter === k ? store.accent : "#fff",
                      borderColor: replayFilter === k ? store.accent : "#d8cfc2",
                      color: replayFilter === k ? "#fff" : "#4a433c",
                    }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[#efe9df]">
              {replays.map((r) => {
                const open = expandedId === r.id;
                const hb = r.hidden_brief || {};
                return (
                  <div key={r.id}>
                    <button
                      type="button"
                      onClick={() => setExpandedId(open ? null : r.id)}
                      className="w-full text-left px-4 py-3 hover:bg-[#fcfbf8] flex flex-wrap items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono-id text-xs font-bold text-[#1a1816]">{r.id}</span>
                        <span className="text-xs text-[#5c544b]">
                          {humanize(hb.recipient)} · {humanize(hb.occasion)}
                          {hb.true_budget?.max ? ` · ≤ ${fmtMoney(store.currency_symbol, hb.true_budget.max)}` : ""}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[10.5px]">
                        <span className="px-2 py-0.5 rounded bg-[#f4efe7] text-[#4a433c]">
                          Base: {r.base.success_at_3 ? "✓" : "✕"} R{r.base.rounds_to_pick ?? "—"}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#eef5f0] text-[#1f5b38] font-semibold">
                          Cand: {r.candidate.success_at_3 ? "✓" : "✕"} R{r.candidate.rounds_to_pick ?? "—"}
                        </span>
                        {r.judge && (
                          <span
                            className="px-2 py-0.5 rounded-full font-bold"
                            style={{
                              backgroundColor:
                                r.judge.winner === "candidate"
                                  ? "#e8f5ec"
                                  : r.judge.winner === "base"
                                    ? "#ffe4e6"
                                    : "#f4efe7",
                              color:
                                r.judge.winner === "candidate"
                                  ? "#1f5b38"
                                  : r.judge.winner === "base"
                                    ? "#9f1239"
                                    : "#4a433c",
                            }}
                          >
                            {r.judge.winner === "candidate" ? `${candidateLabel} wins` : r.judge.winner === "base" ? "Base wins" : "Tie"} ({r.judge.base_score} vs {r.judge.candidate_score})
                          </span>
                        )}
                        <span className="text-[#7b7267]">{open ? "▲" : "▼"}</span>
                      </div>
                    </button>

                    {open && (
                      <div className="px-4 pb-4 space-y-3 bg-[#fcfbf8] border-t border-[#efe9df]">
                        {r.judge?.rationale && (
                          <div className="mt-3 rounded-lg bg-white border border-[#e4ddd2] px-3 py-2 text-xs text-[#3f3831]">
                            <strong>Judge:</strong> {r.judge.rationale}
                          </div>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                          {(
                            [
                              ["Base", r.base],
                              [candidateLabel, r.candidate],
                            ] as const
                          ).map(([title, side]) => (
                            <div key={title} className="rounded-xl bg-white border border-[#e4ddd2] p-3 space-y-2">
                              <div className="flex items-center justify-between text-xs font-bold">
                                <span>{title}</span>
                                <span className="text-[10.5px] font-normal text-[#5c544b] tabular-nums">
                                  util={side.chosen_utility} · {side.abandoned ? "abandoned" : `R${side.rounds_to_pick}`}
                                </span>
                              </div>
                              <div className="space-y-1.5">
                                {side.transcript.map((tr, ti) => (
                                  <div key={ti} className="rounded-lg bg-[#faf8f4] border border-[#ebe4d9] p-2 text-[11px] space-y-0.5">
                                    <div className="flex items-center justify-between gap-1 font-semibold">
                                      <span className="uppercase text-[9.5px] tracking-wider" style={{ color: store.accent }}>
                                        T{ti + 1} · {tr.stage}
                                      </span>
                                      <span className="text-[9.5px] text-[#6d6256]">
                                        {tr.raw_valid_json ? "JSON ok" : "repaired"} · {(tr.issues || []).length} issues
                                      </span>
                                    </div>
                                    <p className="text-[#1a1816] leading-snug">{tr.message}</p>
                                    <div className="text-[10px] text-[#6d6256]">
                                      lanes:{tr.lanes?.length || 0} · picks:{tr.picks?.length || 0}
                                      {tr.stretch_pick ? " · +stretch" : ""}
                                      {tr.bundle ? " · bundle ready" : ""}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
