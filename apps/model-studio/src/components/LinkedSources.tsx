import { useState } from "react";
import type { LinkedSource } from "../types";

const KIND_LABELS: Record<LinkedSource["kind"], { short: string; label: string; badge: string }> = {
  google_doc: { short: "DOC", label: "Google Doc", badge: "bg-blue-50 text-blue-900 border-blue-200" },
  google_sheet: { short: "SHEET", label: "Google Sheet", badge: "bg-emerald-50 text-emerald-900 border-emerald-200" },
  google_slides: { short: "SLIDE", label: "Google Slides", badge: "bg-amber-50 text-amber-900 border-amber-200" },
  drive_folder: { short: "DIR", label: "Drive Folder", badge: "bg-stone-100 text-stone-800 border-stone-300" },
  web_link: { short: "WEB", label: "Web Page", badge: "bg-violet-50 text-violet-900 border-violet-200" },
};

function relativeTime(iso: string | null | undefined): string {
  if (!iso) return "never";
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return "—";
  const sec = Math.round((Date.now() - ts) / 1000);
  if (sec < 60) return `${Math.max(1, sec)}s ago`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return `${Math.round(hr / 24)}d ago`;
}

function StatusPill({ status }: { status: LinkedSource["status"] }) {
  if (status === "synced") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-900 border border-emerald-200">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
        synced
      </span>
    );
  }
  if (status === "needs_api_key") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-900 border border-amber-200">
        needs_api_key
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-900 border border-rose-200">
      error
    </span>
  );
}

export function LinkedSources({
  links,
  folderSyncConfigured,
  onAdd,
  onResync,
  onRemove,
  onImportSheetAsCatalog,
}: {
  links: LinkedSource[];
  folderSyncConfigured: boolean;
  onAdd: (url: string) => Promise<{ ok: boolean; error?: string; catalogLike?: boolean; docId?: string }>;
  onResync: (id: string) => Promise<{ ok: boolean; error?: string }>;
  onRemove: (id: string) => Promise<void>;
  onImportSheetAsCatalog: (docId: string, title: string) => void;
}) {
  const [url, setUrl] = useState("");
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [catalogPrompt, setCatalogPrompt] = useState<{ docId: string; title: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed || adding) return;
    setError(null);
    setCatalogPrompt(null);
    setAdding(true);
    try {
      const res = await onAdd(trimmed);
      if (!res.ok) {
        setError(res.error || "Failed to link source.");
      } else {
        setUrl("");
        if (res.catalogLike && res.docId) {
          setCatalogPrompt({ docId: res.docId, title: trimmed });
        }
      }
    } finally {
      setAdding(false);
    }
  }

  async function handleResync(id: string) {
    setError(null);
    setBusyId(id);
    try {
      const res = await onResync(id);
      if (!res.ok) setError(res.error || "Resync failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemove(id: string) {
    setBusyId(id);
    try {
      await onRemove(id);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="studio-card p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-serif-display text-base text-[#1a1816]">Linked Sources</h3>
          <p className="text-[11px] text-[#5c544b] mt-0.5">
            Supported: Google Docs, Sheets, Slides, Drive folders (beta){folderSyncConfigured ? "" : " · API key required"}, or any web page.
          </p>
        </div>
        <div className="text-[10px] text-[#4a433c] bg-[#faf8f4] border border-[#e4ddd2] rounded-lg px-2.5 py-1.5 max-w-sm leading-snug">
          <strong>Google Drive sharing:</strong> Share → General access → <em>“Anyone with the link” (Viewer)</em>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://docs.google.com/document/d/… or any https:// page"
          aria-label="Source URL"
          className="flex-1 text-xs bg-[#faf8f4] border border-[#d8cfc2] rounded-lg px-3 py-2"
        />
        <button
          type="submit"
          disabled={adding || !url.trim()}
          className="px-4 py-2 rounded-lg bg-[#1a1816] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-45 cursor-pointer whitespace-nowrap"
        >
          {adding ? "Fetching…" : "Add link"}
        </button>
      </form>

      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-900 flex items-start justify-between gap-2">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="text-rose-800 font-bold cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {catalogPrompt && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-950 flex flex-wrap items-center justify-between gap-2">
          <span>This Google Sheet contains a <code className="font-mono-id">product_id</code> column. Want to preview importing it into Catalog?</span>
          <button
            type="button"
            onClick={() => {
              onImportSheetAsCatalog(catalogPrompt.docId, catalogPrompt.title);
              setCatalogPrompt(null);
            }}
            className="px-2.5 py-1 rounded-md bg-emerald-800 text-white text-[11px] font-semibold cursor-pointer hover:bg-emerald-900"
          >
            Preview catalog import
          </button>
        </div>
      )}

      {links.length > 0 ? (
        <ul className="divide-y divide-[#f0ebe2] border-t border-[#f0ebe2]">
          {links.map((lk) => {
            const meta = KIND_LABELS[lk.kind] || KIND_LABELS.web_link;
            const busy = busyId === lk.id;
            return (
              <li key={lk.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`font-mono-id text-[10px] font-semibold px-1.5 py-0.5 rounded border ${meta.badge}`}>
                      {meta.short}
                    </span>
                    <a
                      href={lk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#1a1816] hover:underline truncate max-w-[320px]"
                      title={lk.url}
                    >
                      {lk.title} ↗
                    </a>
                    <StatusPill status={lk.status} />
                  </div>
                  <div className="text-[11px] text-[#5c544b] flex flex-wrap items-center gap-2">
                    <span>{lk.doc_ids?.length || 0} doc{(lk.doc_ids?.length || 0) === 1 ? "" : "s"}</span>
                    <span aria-hidden="true">·</span>
                    <span>Synced {relativeTime(lk.last_synced_at)}</span>
                    {lk.catalog_like && lk.doc_ids?.[0] && (
                      <>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() => onImportSheetAsCatalog(lk.doc_ids[0], lk.title)}
                          className="text-emerald-800 font-semibold underline cursor-pointer"
                        >
                          Import as catalog CSV
                        </button>
                      </>
                    )}
                  </div>
                  {lk.error && (
                    <div className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded px-2 py-1 mt-1">
                      {lk.error}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleResync(lk.id)}
                    className="px-2.5 py-1 rounded-md border border-[#d8cfc2] bg-white text-[11px] font-semibold text-[#1a1816] hover:bg-[#faf8f4] disabled:opacity-45 cursor-pointer"
                  >
                    {busy ? "…" : "Resync"}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleRemove(lk.id)}
                    className="px-2.5 py-1 rounded-md border border-rose-200 bg-rose-50/60 text-[11px] font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-45 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="rounded-lg bg-[#faf8f4] border border-dashed border-[#ded5c7] py-3.5 px-3 text-center text-[11px] text-[#5c544b]">
          No linked sources yet. Paste a public Google Doc, Sheet, Slides, or web URL above to pull it into the knowledge base.
        </div>
      )}
    </section>
  );
}
