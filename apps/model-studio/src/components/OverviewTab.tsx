import type { OverviewResponse, StoreSummary } from "../types";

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

function fmtCompact(n: number): string {
  if (!Number.isFinite(n)) return "0";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${Math.round(n / 1000)}k`;
  if (n >= 1_000) return `${(n / 1000).toFixed(1)}k`;
  return String(Math.round(n));
}

function fmtDuration(seconds: number | null | undefined): string {
  if (typeof seconds !== "number" || !Number.isFinite(seconds)) return "—";
  const total = Math.round(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  if (m >= 60) {
    const h = Math.floor(m / 60);
    return `${h}h ${m % 60}m`;
  }
  return m > 0 ? `${m}m ${String(s).padStart(2, "0")}s` : `${s}s`;
}

function ActivityIcon({ type }: { type: string }) {
  const cls = "w-3.5 h-3.5 shrink-0";
  if (type.startsWith("product")) {
    return (
      <span className="w-6 h-6 rounded-md bg-amber-50 border border-amber-200/80 text-amber-800 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 20 20" fill="currentColor" className={cls} aria-hidden="true">
          <path d="M10 2 3 5.5v9L10 18l7-3.5v-9L10 2Zm0 2.2 4.6 2.3L10 8.8 5.4 6.5 10 4.2Z" />
        </svg>
      </span>
    );
  }
  if (type.startsWith("doc") || type.startsWith("link")) {
    return (
      <span className="w-6 h-6 rounded-md bg-sky-50 border border-sky-200/80 text-sky-800 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 20 20" fill="currentColor" className={cls} aria-hidden="true">
          <path d="M5 3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7.414a2 2 0 0 0-.586-1.414l-2.414-2.414A2 2 0 0 0 12.586 3H5Zm2 5h6v1.5H7V8Zm0 3h6v1.5H7V11Z" />
        </svg>
      </span>
    );
  }
  if (type.startsWith("golden") || type.startsWith("dataset") || type === "guidance") {
    return (
      <span className="w-6 h-6 rounded-md bg-violet-50 border border-violet-200/80 text-violet-800 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 20 20" fill="currentColor" className={cls} aria-hidden="true">
          <path d="m10 2 2.2 5.2L18 8l-4.2 3.8L15 17.5 10 14.4 5 17.5l1.2-5.7L2 8l5.8-.8L10 2Z" />
        </svg>
      </span>
    );
  }
  if (type.startsWith("training") || type === "promote") {
    return (
      <span className="w-6 h-6 rounded-md bg-emerald-50 border border-emerald-200/80 text-emerald-800 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 20 20" fill="currentColor" className={cls} aria-hidden="true">
          <path d="M11 2 4 11h5l-1 7 8-10h-5l0-6Z" />
        </svg>
      </span>
    );
  }
  return (
    <span className="w-6 h-6 rounded-md bg-[#f1ebe1] border border-[#ddd3c4] text-[#4a433c] flex items-center justify-center shrink-0">
      <svg viewBox="0 0 20 20" fill="currentColor" className={cls} aria-hidden="true">
        <path d="M4 4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3l3 3 3-3h3a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4Z" />
      </svg>
    </span>
  );
}

function RunStatusBadge({ status }: { status: string }) {
  const norm = status.toLowerCase();
  if (norm === "completed") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-900 border border-emerald-200">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
        completed
      </span>
    );
  }
  if (norm.includes("queued")) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-50 text-sky-900 border border-sky-200">
        <span className="w-1.5 h-1.5 rounded-full bg-sky-600" />
        queued
      </span>
    );
  }
  if (norm.includes("fail") || norm.includes("error")) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-900 border border-rose-200">
        {status}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-900 border border-amber-200">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
      pending
    </span>
  );
}

export function OverviewTab({
  overview,
  store,
  onNavigate,
  reqBy,
  setReqBy,
  reqNote,
  setReqNote,
  onSubmitTrainingRequest,
}: {
  overview: OverviewResponse;
  store: StoreSummary | null;
  onNavigate: (tab: "catalog" | "docs" | "golden" | "dataset" | "evals") => void;
  reqBy: string;
  setReqBy: (v: string) => void;
  reqNote: string;
  setReqNote: (v: string) => void;
  onSubmitTrainingRequest: () => void;
}) {
  const c = overview.counts;
  const cs = overview.chat_stats || {
    chats: 0,
    turns: 0,
    prompt_tokens: 0,
    completion_tokens: 0,
    last_chat_at: null,
    by_model: {},
  };
  const totalTokens = (cs.prompt_tokens || 0) + (cs.completion_tokens || 0);
  const runs = overview.training_runs || [];
  const completedRuns = runs.filter((r) => r.status === "completed").length;
  const judgeWin = overview.eval_summary?.judge_summary?.win_rate_pct;
  const modelEntries = Object.entries(cs.by_model || {}).sort(
    (a, b) => (b[1].turns || 0) - (a[1].turns || 0),
  );
  const maxModelTokens = Math.max(
    1,
    ...modelEntries.map(([, s]) => (s.prompt_tokens || 0) + (s.completion_tokens || 0)),
  );
  const accent = store?.accent || "#1a1816";

  const kpis = [
    { label: "Products", val: c.catalog, sub: `${c.in_stock} in stock`, click: () => onNavigate("catalog") },
    { label: "Kinds", val: c.product_kinds ?? "—", sub: "Categories", click: () => onNavigate("catalog") },
    { label: "Docs", val: c.docs, sub: `${c.crawled_docs ?? 0} base · ${c.custom_docs} custom`, click: () => onNavigate("docs") },
    { label: "Links", val: c.linked_sources ?? 0, sub: "Synced URLs", click: () => onNavigate("docs") },
    { label: "Golden Q&As", val: c.golden, sub: `${c.golden_edited} edited`, click: () => onNavigate("golden") },
    { label: "Dataset", val: c.dataset_total, sub: `${c.dataset_train}/${c.dataset_eval}`, click: () => onNavigate("dataset") },
    { label: "Test Chats", val: cs.chats, sub: `${cs.turns} turns` },
    { label: "Tokens Used", val: fmtCompact(totalTokens), sub: `${fmtCompact(cs.prompt_tokens)} in · ${fmtCompact(cs.completion_tokens)} out`, title: `${totalTokens.toLocaleString()} total tokens` },
    { label: "Training Runs", val: runs.length, sub: `${completedRuns} done`, click: () => onNavigate("evals") },
  ];

  return (
    <div className="space-y-4 animate-fade-up">
      {/* (a) Slim KPI Strip */}
      <div className="studio-card p-2.5 overflow-x-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-10 gap-2 min-w-0">
          {kpis.map((k) => {
            const inner = (
              <>
                <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#5c544b] truncate">
                  {k.label}
                </div>
                <div className="text-base font-bold text-[#1a1816] tabular-nums leading-tight mt-0.5">
                  {k.val}
                </div>
                <div className="text-[10px] text-[#665d53] truncate mt-0.5">{k.sub}</div>
              </>
            );
            return k.click ? (
              <button
                key={k.label}
                type="button"
                onClick={k.click}
                title={k.title}
                className="text-left rounded-lg px-2.5 py-2 bg-[#faf8f4] hover:bg-[#f2ece2] border border-[#ebe4d8] transition-colors cursor-pointer min-w-0"
              >
                {inner}
              </button>
            ) : (
              <div
                key={k.label}
                title={k.title}
                className="rounded-lg px-2.5 py-2 bg-[#faf8f4] border border-[#ebe4d8] min-w-0"
              >
                {inner}
              </div>
            );
          })}

          {/* Promoted Model + Judge Win Rate chip */}
          <button
            type="button"
            onClick={() => onNavigate("evals")}
            className="text-left rounded-lg px-2.5 py-2 border transition-opacity hover:opacity-95 cursor-pointer min-w-0 text-white"
            style={{ backgroundColor: accent, borderColor: accent }}
          >
            <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-white/80 truncate">
              Promoted
            </div>
            <div className="font-mono-id text-xs font-bold leading-tight mt-1 truncate" title={overview.promoted_model}>
              {overview.promoted_model}
            </div>
            <div className="text-[10px] text-white/90 mt-0.5 truncate tabular-nums">
              {typeof judgeWin === "number" ? `Judge win ${judgeWin}%` : "No judge yet"}
            </div>
          </button>
        </div>
      </div>

      {/* (b) Two-column: Recent Activity + Training Runs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Recent Activity */}
        <section className="studio-card p-4 lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#efeae0]">
            <div>
              <h3 className="text-sm font-bold text-[#1a1816] tracking-tight">Recent Activity</h3>
              <p className="text-[11px] text-[#5c544b]">Last 5 edits, imports &amp; model events</p>
            </div>
            <span className="text-[10px] font-mono-id px-2 py-0.5 rounded-full bg-[#f1ebe1] text-[#4a433c]">
              {c.edits_made ?? c.product_edits} edits
            </span>
          </div>

          {overview.activity && overview.activity.length > 0 ? (
            <ul className="divide-y divide-[#f2ede4] flex-1">
              {overview.activity.slice(0, 5).map((item) => (
                <li key={item.id} className="py-2 flex items-start gap-2.5 first:pt-0 last:pb-0">
                  <ActivityIcon type={item.type} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-[#1a1816] leading-snug line-clamp-2">{item.summary}</div>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-[#5c544b]">
                      <span className="font-medium text-[#3f3831]">{item.actor}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums" title={item.ts}>
                        {relativeTime(item.ts)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6 px-4 rounded-lg bg-[#faf8f4] border border-dashed border-[#ded5c7]">
              <p className="text-xs font-medium text-[#3f3831]">No activity recorded yet</p>
              <p className="text-[11px] text-[#5c544b] mt-0.5">
                Product edits, CSV imports, linked docs, and chats will show up here.
              </p>
            </div>
          )}
        </section>

        {/* Training Runs */}
        <section className="studio-card p-4 lg:col-span-7 flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#efeae0]">
            <div>
              <h3 className="text-sm font-bold text-[#1a1816] tracking-tight">Training Runs</h3>
              <p className="text-[11px] text-[#5c544b]">Completed LoRA runs &amp; queued retrain requests</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("evals")}
              className="text-[11px] font-semibold text-[#1a1816] underline hover:opacity-75 cursor-pointer"
            >
              Inspect evals →
            </button>
          </div>

          {runs.length > 0 ? (
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-[10px] uppercase tracking-[0.07em] text-[#5c544b] border-b border-[#efeae0]">
                    <th className="py-1.5 pr-3 font-semibold">Model</th>
                    <th className="py-1.5 pr-3 font-semibold">Status</th>
                    <th className="py-1.5 pr-3 font-semibold">When</th>
                    <th className="py-1.5 pr-3 font-semibold text-right">Rows</th>
                    <th className="py-1.5 pr-3 font-semibold text-right">Loss</th>
                    <th className="py-1.5 font-semibold text-right">Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2ede4]">
                  {runs.slice(0, 6).map((run) => (
                    <tr key={run.id} className="hover:bg-[#fcfbf8]">
                      <td className="py-2 pr-3 font-mono-id font-medium text-[#1a1816] whitespace-nowrap">
                        {run.model}
                      </td>
                      <td className="py-2 pr-3 whitespace-nowrap">
                        <RunStatusBadge status={run.status} />
                      </td>
                      <td className="py-2 pr-3 text-[#4a433c] whitespace-nowrap tabular-nums" title={run.completed_at || run.created_at || ""}>
                        {relativeTime(run.completed_at || run.created_at)}
                      </td>
                      <td className="py-2 pr-3 text-right tabular-nums text-[#3f3831]">
                        {typeof run.train_examples === "number" ? run.train_examples : "—"}
                      </td>
                      <td className="py-2 pr-3 text-right font-mono-id text-[#3f3831]">
                        {typeof run.final_loss === "number" ? run.final_loss.toFixed(4) : "—"}
                      </td>
                      <td className="py-2 text-right tabular-nums text-[#4a433c] whitespace-nowrap">
                        {fmtDuration(run.train_seconds)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center rounded-lg bg-[#faf8f4] border border-dashed border-[#ded5c7] py-6 text-xs text-[#5c544b]">
              No training runs yet for this store.
            </div>
          )}

          {/* Compact inline request bar */}
          <div className="mt-3 pt-3 border-t border-[#efeae0] flex flex-col sm:flex-row gap-2">
            <input
              value={reqBy}
              onChange={(e) => setReqBy(e.target.value)}
              placeholder="Name (optional)"
              aria-label="Your name"
              className="sm:w-32 text-xs bg-[#faf8f4] border border-[#d8cfc2] rounded-lg px-2.5 py-1.5"
            />
            <input
              value={reqNote}
              onChange={(e) => setReqNote(e.target.value)}
              placeholder="Note for next RTX 5090 retrain (e.g. 'Added Diwali policy doc')"
              aria-label="Retrain note"
              className="flex-1 text-xs bg-[#faf8f4] border border-[#d8cfc2] rounded-lg px-2.5 py-1.5"
            />
            <button
              type="button"
              onClick={onSubmitTrainingRequest}
              className="px-3 py-1.5 rounded-lg bg-[#1a1816] text-white text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              Request retrain
            </button>
          </div>
        </section>
      </div>

      {/* (c) Compact Test Bot Usage card */}
      <section className="studio-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#efeae0]">
          <div>
            <h3 className="text-sm font-bold text-[#1a1816] tracking-tight">Test Bot Usage</h3>
            <p className="text-[11px] text-[#5c544b]">Live calls routed through the Test Agent drawer</p>
          </div>
          <span className="text-[11px] text-[#5c544b] tabular-nums">
            Last chat: <strong className="text-[#1a1816] font-semibold">{relativeTime(cs.last_chat_at)}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5 grid grid-cols-4 gap-2">
            {[
              { label: "Chats", val: cs.chats },
              { label: "Turns", val: cs.turns },
              { label: "Prompt tok", val: fmtCompact(cs.prompt_tokens), raw: cs.prompt_tokens.toLocaleString() },
              { label: "Compl. tok", val: fmtCompact(cs.completion_tokens), raw: cs.completion_tokens.toLocaleString() },
            ].map((s) => (
              <div
                key={s.label}
                title={s.raw}
                className="rounded-lg bg-[#faf8f4] border border-[#ebe4d8] px-2.5 py-2"
              >
                <div className="text-[10px] uppercase tracking-[0.06em] font-semibold text-[#5c544b] truncate">
                  {s.label}
                </div>
                <div className="text-sm font-bold text-[#1a1816] tabular-nums mt-0.5">{s.val}</div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-7">
            {modelEntries.length > 0 ? (
              <div className="space-y-2">
                {modelEntries.map(([modelId, ms]) => {
                  const mTok = (ms.prompt_tokens || 0) + (ms.completion_tokens || 0);
                  const pct = Math.max(4, Math.round((mTok / maxModelTokens) * 100));
                  return (
                    <div key={modelId} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono-id font-medium text-[#1a1816] truncate">{modelId}</span>
                        <span className="text-[#5c544b] tabular-nums whitespace-nowrap">
                          {ms.chats} chats · {ms.turns} turns · {fmtCompact(mTok)} tok
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#efeae0] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: accent }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-xs text-[#5c544b] rounded-lg bg-[#faf8f4] border border-dashed border-[#ded5c7] px-3 py-2.5">
                No test chats logged yet. Open the <strong>Test Agent</strong> drawer to measure token usage per model.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
