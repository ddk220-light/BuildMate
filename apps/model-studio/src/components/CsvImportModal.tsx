import type { CsvImportResult } from "../types";

export function CsvImportModal({
  open,
  title,
  filename,
  result,
  applying,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  filename: string;
  result: CsvImportResult | null;
  applying: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open || !result) return null;

  const canApply = result.changed > 0 && !applying;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fixed inset-0 bg-[#1a1816]/45 backdrop-blur-[1px]" onClick={onCancel} />
      <div className="relative z-10 w-full max-w-3xl max-h-[85vh] bg-white rounded-2xl border border-[#ded5c7] shadow-2xl flex flex-col overflow-hidden animate-fade-up">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#efeae0] flex items-start justify-between gap-3">
          <div>
            <h3 className="font-serif-display text-lg text-[#1a1816]">{title}</h3>
            <p className="text-xs text-[#5c544b] mt-0.5">
              Dry-run preview for <span className="font-mono-id text-[#1a1816]">{filename}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="w-8 h-8 rounded-full border border-[#e4ddd2] text-[#4a433c] hover:bg-[#faf8f4] cursor-pointer text-sm"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Summary Counters */}
        <div className="px-5 py-3 bg-[#faf8f4] border-b border-[#efeae0] flex flex-wrap gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-full bg-white border border-[#e4ddd2] font-semibold tabular-nums">
            Matched: {result.matched}
          </span>
          <span className={`px-2.5 py-1 rounded-full border font-semibold tabular-nums ${
            result.changed > 0
              ? "bg-amber-50 border-amber-200 text-amber-900"
              : "bg-emerald-50 border-emerald-200 text-emerald-900"
          }`}>
            Changed: {result.changed}
          </span>
          {(result.unknown_count ?? result.unknown_ids.length) > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-900 font-semibold tabular-nums">
              Unknown IDs: {result.unknown_count ?? result.unknown_ids.length}
            </span>
          )}
          {result.errors.length > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-900 font-semibold tabular-nums">
              Errors: {result.errors.length}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {result.errors.length > 0 && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-900 space-y-1">
              <div className="font-semibold">Row warnings</div>
              <ul className="list-disc list-inside space-y-0.5">
                {result.errors.slice(0, 8).map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {result.unknown_ids.length > 0 && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
              <span className="font-semibold">Skipped unknown IDs (not created):</span>{" "}
              <span className="font-mono-id">
                {result.unknown_ids.slice(0, 12).join(", ")}
                {(result.unknown_count ?? result.unknown_ids.length) > 12 ? "…" : ""}
              </span>
            </div>
          )}

          {result.preview.length > 0 ? (
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#5c544b]">
                Preview ({result.preview.length} of first 20 field changes)
              </div>
              <div className="border border-[#e4ddd2] rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#faf8f4] border-b border-[#e4ddd2] text-[10px] uppercase tracking-[0.06em] text-[#5c544b]">
                    <tr>
                      <th className="py-2 px-3">ID</th>
                      <th className="py-2 px-3">Field</th>
                      <th className="py-2 px-3">Before</th>
                      <th className="py-2 px-3">After</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0ebe2]">
                    {result.preview.map((diff, idx) => (
                      <tr key={`${diff.product_id}-${diff.field}-${idx}`} className="align-top">
                        <td className="py-2 px-3 font-mono-id text-[11px] whitespace-nowrap text-[#1a1816]">
                          {diff.product_id}
                        </td>
                        <td className="py-2 px-3 font-mono-id text-[11px] whitespace-nowrap text-[#4a433c]">
                          {diff.field}
                        </td>
                        <td className="py-2 px-3 text-[11px] text-rose-900/90 bg-rose-50/40 max-w-[200px] break-words">
                          {diff.old || <span className="italic text-[#7b7267]">(empty)</span>}
                        </td>
                        <td className="py-2 px-3 text-[11px] text-emerald-900 bg-emerald-50/40 max-w-[200px] break-words">
                          {diff.new || <span className="italic text-[#7b7267]">(empty)</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#faf8f4] border border-dashed border-[#ded5c7] p-6 text-center text-xs text-[#4a433c]">
              No changes detected — this CSV matches the current data.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#efeae0] bg-[#faf8f4] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-[#d8cfc2] bg-white text-xs font-semibold text-[#1a1816] hover:bg-[#f2ece2] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canApply}
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-[#1a1816] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer hover:opacity-90"
          >
            {applying ? "Applying…" : `Apply ${result.changed} change${result.changed === 1 ? "" : "s"}`}
          </button>
        </div>
      </div>
    </div>
  );
}
