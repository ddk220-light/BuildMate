import { useEffect, useRef, useState } from "react";
import { AnalyticsTab } from "./components/AnalyticsTab";
import { ChatDrawer } from "./components/ChatDrawer";
import { CsvImportModal } from "./components/CsvImportModal";
import { GiftEvalSection } from "./components/GiftEvalSection";
import { GoldenSessionsTab } from "./components/GoldenSessionsTab";
import { InstallTab } from "./components/InstallTab";
import { LinkedSources } from "./components/LinkedSources";
import { OverviewTab } from "./components/OverviewTab";
import { TestSuiteTab } from "./components/TestSuiteTab";
import { isGiftSlug } from "./gift/types";
import type {
  CsvImportResult,
  DatasetRow,
  EvalCase,
  EvalReport,
  GoldenItem,
  KnowledgeDoc,
  LinkedSource,
  Offer,
  OverviewResponse,
  StoreSummary,
} from "./types";

const DOC_SOURCE_META: Record<string, { label: string; cls: string }> = {
  google_doc: { label: "Google Doc", cls: "bg-blue-50 text-blue-900 border-blue-200" },
  google_sheet: { label: "Google Sheet", cls: "bg-emerald-50 text-emerald-900 border-emerald-200" },
  google_slides: { label: "Google Slides", cls: "bg-amber-50 text-amber-900 border-amber-200" },
  web_link: { label: "Web Link", cls: "bg-violet-50 text-violet-900 border-violet-200" },
  user_upload: { label: "Uploaded", cls: "bg-sky-50 text-sky-900 border-sky-200" },
  user_note: { label: "Note", cls: "bg-stone-100 text-stone-800 border-stone-300" },
  crawled_catalog: { label: "Crawled", cls: "bg-[#f1ebe1] text-[#4c453e] border-[#e2d8c9]" },
};

type TabKey = "overview" | "catalog" | "docs" | "golden" | "dataset" | "evals" | "install" | "analytics";

const TABS: { key: TabKey; label: string; step: string }[] = [
  { key: "overview", label: "Overview", step: "0" },
  { key: "catalog", label: "Catalog & Product Intel", step: "1–2" },
  { key: "docs", label: "Policies & Docs", step: "3" },
  { key: "golden", label: "Golden Q&As", step: "4" },
  { key: "dataset", label: "1,000-Q Dataset", step: "5" },
  { key: "evals", label: "Evals, Promote & Admin", step: "6" },
  { key: "install", label: "Install & Rollout", step: "7" },
  { key: "analytics", label: "Analytics", step: "8" },
];

export default function App() {
  const [stores, setStores] = useState<StoreSummary[]>([]);
  const [activeSlug, setActiveSlug] = useState<string>("zocivoci");
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [chatOpen, setChatOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Store-scoped data
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [catalog, setCatalog] = useState<{ total: number; page: number; items: Offer[] }>({ total: 0, page: 1, items: [] });
  const [catalogQuery, setCatalogQuery] = useState("");
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [offerNote, setOfferNote] = useState("");
  const [offerDesc, setOfferDesc] = useState("");

  const [docs, setDocs] = useState<KnowledgeDoc[]>([]);
  const [links, setLinks] = useState<LinkedSource[]>([]);
  const [folderSyncConfigured, setFolderSyncConfigured] = useState(false);
  const [newDocTopic, setNewDocTopic] = useState("");
  const [newDocContent, setNewDocContent] = useState("");
  const [newDocFile, setNewDocFile] = useState<string | null>(null);

  // CSV Import Modal state (shared between Catalog & Docs)
  const catalogFileRef = useRef<HTMLInputElement>(null);
  const docsFileRef = useRef<HTMLInputElement>(null);
  const [csvModal, setCsvModal] = useState<{
    kind: "catalog" | "docs";
    filename: string;
    csv: string;
    result: CsvImportResult;
  } | null>(null);
  const [csvApplying, setCsvApplying] = useState(false);

  const [golden, setGolden] = useState<GoldenItem[]>([]);
  const [goldenModal, setGoldenModal] = useState<Partial<GoldenItem> & { is_new?: boolean } | null>(null);

  const [dataset, setDataset] = useState<{ total: number; page: number; items: DatasetRow[]; generation_guidance: string }>({
    total: 0, page: 1, items: [], generation_guidance: "",
  });
  const [dsSplit, setDsSplit] = useState("");
  const [dsCat, setDsCat] = useState("");
  const [dsQuery, setDsQuery] = useState("");
  const [guidanceDraft, setGuidanceDraft] = useState("");
  const [editingRow, setEditingRow] = useState<DatasetRow | null>(null);

  const [evalData, setEvalData] = useState<{
    report: EvalReport | null;
    promoted_model: string;
    models_registry: { id: string; label: string; kind: string }[];
    training_requests: any[];
  } | null>(null);
  const [evalFilter, setEvalFilter] = useState<"all" | "judged" | "candidate_wins">("judged");
  const [expandedCase, setExpandedCase] = useState<string | null>(null);

  // Training request + Admin trigger
  const [reqNote, setReqNote] = useState("");
  const [reqBy, setReqBy] = useState("");
  const [adminPass, setAdminPass] = useState("");

  const activeStore = stores.find((s) => s.slug === activeSlug) || null;
  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  async function refreshStores() {
    const r = await fetch("/api/studio/stores");
    const j = await r.json();
    setStores(j.stores || []);
  }

  async function loadOverview(slug: string) {
    const r = await fetch(`/api/studio/stores/${slug}/overview`);
    setOverview(await r.json());
  }

  async function loadCatalog(slug: string, q = catalogQuery, page = 1) {
    const r = await fetch(`/api/studio/stores/${slug}/catalog?q=${encodeURIComponent(q)}&page=${page}&pageSize=18`);
    setCatalog(await r.json());
  }

  async function loadDocs(slug: string) {
    const [docsRes, linksRes] = await Promise.all([
      fetch(`/api/studio/stores/${slug}/docs`),
      fetch(`/api/studio/stores/${slug}/links`),
    ]);
    const dj = await docsRes.json();
    const lj = await linksRes.json();
    setDocs(dj.docs || []);
    setLinks(lj.links || []);
    setFolderSyncConfigured(Boolean(lj.folder_sync_configured));
  }

  async function loadGolden(slug: string) {
    const r = await fetch(`/api/studio/stores/${slug}/golden`);
    const j = await r.json();
    setGolden(j.items || []);
  }

  async function loadDataset(slug: string, split = dsSplit, cat = dsCat, q = dsQuery, page = 1) {
    const params = new URLSearchParams({ split, category: cat, q, page: String(page), pageSize: "20" });
    const r = await fetch(`/api/studio/stores/${slug}/dataset?${params}`);
    const j = await r.json();
    setDataset(j);
    setGuidanceDraft(j.generation_guidance || "");
  }

  async function loadEval(slug: string) {
    const r = await fetch(`/api/studio/stores/${slug}/eval`);
    setEvalData(await r.json());
  }

  useEffect(() => {
    refreshStores();
  }, []);

  useEffect(() => {
    setEditingOffer(null);
    setGoldenModal(null);
    setEditingRow(null);
    setExpandedCase(null);
    loadOverview(activeSlug);
    if (activeTab === "catalog") loadCatalog(activeSlug, "", 1);
    if (activeTab === "docs") loadDocs(activeSlug);
    if (activeTab === "golden") loadGolden(activeSlug);
    if (activeTab === "dataset") loadDataset(activeSlug, "", "", "", 1);
    if (activeTab === "evals") loadEval(activeSlug);
  }, [activeSlug, activeTab]);

  async function saveOfferEdit() {
    if (!editingOffer) return;
    const r = await fetch(`/api/studio/stores/${activeSlug}/catalog/${editingOffer.product_id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        description_text: offerDesc,
        custom_notes: offerNote,
      }),
    });
    if (!r.ok) return flash("Failed to save product edit");
    flash("Saved product intel — live in Test Agent!");
    setEditingOffer(null);
    loadCatalog(activeSlug, catalogQuery, catalog.page);
    loadOverview(activeSlug);
  }

  async function handleFileUpload(file: File) {
    const text = await file.text();
    setNewDocTopic(file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "));
    setNewDocContent(text.slice(0, 20000));
    setNewDocFile(file.name);
  }

  async function submitDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!newDocTopic.trim() || !newDocContent.trim()) return;
    const r = await fetch(`/api/studio/stores/${activeSlug}/docs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: newDocTopic.trim(),
        content: newDocContent.trim(),
        source: newDocFile ? "user_upload" : "user_note",
        filename: newDocFile,
      }),
    });
    if (!r.ok) return flash("Failed to upload document");
    setNewDocTopic("");
    setNewDocContent("");
    setNewDocFile(null);
    flash("Document added — immediately available to the advisor!");
    loadDocs(activeSlug);
    loadOverview(activeSlug);
  }

  async function removeDoc(docId: string, isOverride?: boolean) {
    const r = await fetch(`/api/studio/stores/${activeSlug}/docs/${encodeURIComponent(docId)}`, { method: "DELETE" });
    if (r.ok) {
      flash(isOverride ? "Reverted document to crawled default" : "Removed custom document");
      loadDocs(activeSlug);
      loadOverview(activeSlug);
    }
  }

  async function startCsvDryRun(kind: "catalog" | "docs", csv: string, filename: string) {
    if (new Blob([csv]).size > 4 * 1024 * 1024) {
      return flash("CSV exceeds 4 MB limit — split into smaller batches.");
    }
    const r = await fetch(`/api/studio/stores/${activeSlug}/${kind}/import`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv, dry_run: true }),
    });
    const j = await r.json();
    if (!r.ok) return flash(j.error || "CSV preview failed");
    setCsvModal({ kind, filename, csv, result: j as CsvImportResult });
  }

  async function handleCsvFileSelected(kind: "catalog" | "docs", file: File) {
    const text = await file.text();
    await startCsvDryRun(kind, text, file.name);
  }

  async function confirmCsvImport() {
    if (!csvModal) return;
    setCsvApplying(true);
    try {
      const r = await fetch(`/api/studio/stores/${activeSlug}/${csvModal.kind}/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv: csvModal.csv, dry_run: false }),
      });
      const j = await r.json();
      if (!r.ok) return flash(j.error || "CSV import failed");
      flash(`Applied ${j.changed} ${csvModal.kind === "catalog" ? "product" : "doc"} change${j.changed === 1 ? "" : "s"}!`);
      const appliedKind = csvModal.kind;
      setCsvModal(null);
      if (appliedKind === "catalog") {
        loadCatalog(activeSlug, catalogQuery, catalog.page);
      } else {
        loadDocs(activeSlug);
      }
      loadOverview(activeSlug);
    } finally {
      setCsvApplying(false);
    }
  }

  async function handleAddLink(url: string) {
    const r = await fetch(`/api/studio/stores/${activeSlug}/links`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    const j = await r.json();
    if (!r.ok) return { ok: false, error: j.error || `HTTP ${r.status}` };
    setLinks(j.links || []);
    flash(
      j.source?.status === "needs_api_key"
        ? "Saved folder link — needs GOOGLE_API_KEY for sync"
        : `Linked & synced ${j.docs_created || 0} doc${j.docs_created === 1 ? "" : "s"}!`,
    );
    loadDocs(activeSlug);
    loadOverview(activeSlug);
    return {
      ok: true,
      catalogLike: Boolean(j.catalog_like),
      docId: j.source?.doc_ids?.[0],
    };
  }

  async function handleResyncLink(id: string) {
    const r = await fetch(`/api/studio/stores/${activeSlug}/links/${encodeURIComponent(id)}/resync`, {
      method: "POST",
    });
    const j = await r.json();
    if (!r.ok) {
      loadDocs(activeSlug);
      return { ok: false, error: j.error || `HTTP ${r.status}` };
    }
    setLinks(j.links || []);
    flash("Resynced linked source!");
    loadDocs(activeSlug);
    loadOverview(activeSlug);
    return { ok: true };
  }

  async function handleRemoveLink(id: string) {
    const r = await fetch(`/api/studio/stores/${activeSlug}/links/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (r.ok) {
      const j = await r.json();
      setLinks(j.links || []);
      flash("Removed linked source and its docs");
      loadDocs(activeSlug);
      loadOverview(activeSlug);
    }
  }

  function handleImportSheetAsCatalog(docId: string, title: string) {
    const doc = docs.find((d) => d.id === docId);
    if (!doc) return flash("Could not locate synced sheet content");
    startCsvDryRun("catalog", doc.content, `${title}.csv`);
  }

  async function saveGolden() {
    if (!goldenModal?.query || !goldenModal?.expected_message) return;
    const r = await fetch(`/api/studio/stores/${activeSlug}/golden`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(goldenModal),
    });
    if (!r.ok) return flash("Failed to save Golden Q&A");
    flash(goldenModal.is_new ? "Added Golden Q&A" : "Updated Golden Q&A");
    setGoldenModal(null);
    loadGolden(activeSlug);
    loadOverview(activeSlug);
  }

  async function saveDatasetEdit() {
    if (!editingRow) return;
    const r = await fetch(`/api/studio/stores/${activeSlug}/dataset/${editingRow.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: editingRow.query,
        expected_action: editingRow.expected_action,
        expected_message: editingRow.expected_message,
      }),
    });
    if (!r.ok) return flash("Failed to save dataset edit");
    flash("Saved dataset row edit");
    setEditingRow(null);
    loadDataset(activeSlug, dsSplit, dsCat, dsQuery, dataset.page);
    loadOverview(activeSlug);
  }

  async function saveGuidance() {
    const r = await fetch(`/api/studio/stores/${activeSlug}/guidance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guidance: guidanceDraft }),
    });
    if (r.ok) flash("Saved generation guidance for next run");
  }

  async function submitTrainingRequest() {
    const r = await fetch(`/api/studio/stores/${activeSlug}/training-requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note: reqNote || "Re-train with latest edits and docs", requested_by: reqBy || "reviewer" }),
    });
    if (!r.ok) return flash("Failed to submit training request");
    setReqNote("");
    flash("Training request submitted for admin review!");
    loadOverview(activeSlug);
    loadEval(activeSlug);
    refreshStores();
  }

  async function triggerAdminRequest(requestId: string) {
    const r = await fetch(`/api/studio/stores/${activeSlug}/admin/trigger`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Admin-Passcode": adminPass },
      body: JSON.stringify({ request_id: requestId, status: "queued_for_rtx5090" }),
    });
    if (r.status === 401) return flash("Wrong admin passcode");
    if (!r.ok) return flash("Failed to trigger request");
    flash("Request approved & queued for RTX 5090 training!");
    loadEval(activeSlug);
    loadOverview(activeSlug);
    refreshStores();
  }

  async function promoteModel(modelId: string) {
    const r = await fetch(`/api/studio/stores/${activeSlug}/promote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model_id: modelId, actor: reqBy || "reviewer" }),
    });
    if (!r.ok) return flash("Failed to promote model");
    flash(`Promoted ${modelId} as live model for ${activeStore?.name}!`);
    loadEval(activeSlug);
    loadOverview(activeSlug);
    refreshStores();
  }

  const evalCasesFiltered: EvalCase[] = (evalData?.report?.cases || []).filter((c) => {
    if (evalFilter === "judged") return Boolean(c.judge);
    if (evalFilter === "candidate_wins") return c.judge?.winner === "candidate";
    return true;
  });

  const promotedModel = overview?.promoted_model || evalData?.promoted_model || `${activeSlug}-v1`;

  return (
    <div className="min-h-screen bg-[#f6f3ee] text-[#1a1816]">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#1a1816] text-white text-xs font-semibold shadow-xl">
          {toast}
        </div>
      )}

      {/* Top Studio Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#e4ddd2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#1a1816] text-white flex items-center justify-center font-serif-display text-lg">
                B
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-bold leading-tight tracking-tight">
                  BuildMate Model Studio
                </h1>
                <p className="text-[11px] text-[#6d645b]">
                  End-to-end training, evaluation &amp; live promotion workbench · 5 Shopify UCP stores
                </p>
              </div>
            </div>

            <button
              onClick={() => setChatOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white shadow-md hover:opacity-95 transition-opacity cursor-pointer"
              style={{ backgroundColor: activeStore?.accent || "#1a1816" }}
            >
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              Test Agent ({activeStore?.name || "Store"})
            </button>
          </div>

          {/* 5-Store Switcher */}
          <div className="flex gap-2 overflow-x-auto pb-2.5 no-scrollbar">
            {stores.map((st) => {
              const active = st.slug === activeSlug;
              return (
                <button
                  key={st.slug}
                  onClick={() => setActiveSlug(st.slug)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? "bg-[#1a1816] text-white border-[#1a1816]"
                      : "bg-[#faf8f4] text-[#3d3731] border-[#e4ddd2] hover:border-[#1a1816]"
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: st.accent }}
                  />
                  <span>{st.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? "bg-white/20" : "bg-[#eae3d7] text-[#5c554d]"}`}>
                    {st.vertical === "gifts" ? "Gifts" : "Electronics"}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Pipeline Tabs */}
          <nav className="flex gap-1 overflow-x-auto border-t border-[#f0ebe2]">
            {TABS.map((t) => {
              const active = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(t.key)}
                  className={`px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? "border-[#1a1816] text-[#1a1816]"
                      : "border-transparent text-[#6d645b] hover:text-[#1a1816]"
                  }`}
                >
                  <span className="font-mono-id text-[10px] px-1.5 py-0.5 rounded bg-[#f1ebe1] text-[#6d645b]">
                    {t.step}
                  </span>
                  {activeStore && isGiftSlug(activeStore.slug) && t.key === "golden"
                    ? "Golden Conversations"
                    : activeStore && isGiftSlug(activeStore.slug) && t.key === "dataset"
                      ? "Test Suite (500)"
                      : t.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
        {/* Store Hero Banner */}
        {activeStore && (
          <div className="studio-card px-5 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: activeStore.accent }}>
                  {activeStore.domain}
                </span>
                <span className="text-[10px] font-mono-id px-2 py-0.5 rounded-full bg-[#f1ebe1] text-[#4a433c]">
                  Live: {promotedModel}
                </span>
              </div>
              <h2 className="font-serif-display text-xl sm:text-2xl text-[#1a1816] leading-tight">{activeStore.name}</h2>
              <p className="text-xs text-[#5c544b] mt-0.5">{activeStore.tagline}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveTab("evals")}
                className="px-3.5 py-2 rounded-lg border border-[#d8cfc2] text-xs font-semibold text-[#1a1816] hover:bg-[#faf8f4] cursor-pointer"
              >
                Compare Base vs Fine-Tuned
              </button>
              <button
                onClick={() => setChatOpen(true)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-white cursor-pointer hover:opacity-95"
                style={{ backgroundColor: activeStore.accent }}
              >
                Open Test Chatbot →
              </button>
            </div>
          </div>
        )}

        {/* TAB 0: OVERVIEW */}
        {activeTab === "overview" && overview && (
          <OverviewTab
            overview={overview}
            store={activeStore}
            onNavigate={(tab) => setActiveTab(tab)}
            reqBy={reqBy}
            setReqBy={setReqBy}
            reqNote={reqNote}
            setReqNote={setReqNote}
            onSubmitTrainingRequest={submitTrainingRequest}
          />
        )}

        {/* TAB 1–2: CATALOG & PRODUCT INTEL */}
        {activeTab === "catalog" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start animate-fade-up">
            <div className="lg:col-span-8 space-y-3">
              {/* CSV Toolbar */}
              <div className="studio-card px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] text-[#5c544b] leading-snug">
                  Export → edit in Sheets/Excel or with your AI agent → re-import. Keep the{" "}
                  <code className="font-mono-id text-[#1a1816] bg-[#f1ebe1] px-1 rounded">product_id</code> column unchanged. Price and stock always sync from Shopify.
                </p>
                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={`/api/studio/stores/${activeSlug}/catalog/export.csv`}
                    download={`${activeSlug}-catalog.csv`}
                    className="px-3 py-1.5 rounded-lg border border-[#d8cfc2] bg-white text-xs font-semibold text-[#1a1816] hover:bg-[#faf8f4]"
                  >
                    Export CSV
                  </a>
                  <button
                    type="button"
                    onClick={() => catalogFileRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-[#1a1816] text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
                  >
                    Import CSV
                  </button>
                  <input
                    ref={catalogFileRef}
                    type="file"
                    accept=".csv,text/csv"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleCsvFileSelected("catalog", f);
                      e.target.value = "";
                    }}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  value={catalogQuery}
                  onChange={(e) => setCatalogQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && loadCatalog(activeSlug, catalogQuery, 1)}
                  placeholder={`Search ${activeStore?.name} catalog, IDs, or specs…`}
                  className="flex-1 text-sm bg-white border border-[#d8cfc2] rounded-xl px-4 py-2"
                />
                <button
                  onClick={() => loadCatalog(activeSlug, catalogQuery, 1)}
                  className="px-4 py-2 rounded-xl bg-[#1a1816] text-white text-xs font-semibold cursor-pointer"
                >
                  Search
                </button>
              </div>

              <div className="text-xs text-[#5c544b]">
                Showing {catalog.items.length} of {catalog.total} products (page {catalog.page})
              </div>

              {catalog.items.length === 0 ? (
                <div className="studio-card p-8 text-center text-xs text-[#5c544b]">
                  No products matched “{catalogQuery}”. Clear the search to browse the full catalog.
                </div>
              ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {catalog.items.map((o) => (
                  <div
                    key={o.product_id}
                    onClick={() => {
                      setEditingOffer(o);
                      setOfferDesc(o.description_text);
                      setOfferNote(o.enriched?.custom_notes || "");
                    }}
                    className={`rounded-xl bg-white border p-3.5 flex gap-3 cursor-pointer transition-all ${
                      editingOffer?.product_id === o.product_id ? "border-[#1a1816] ring-1 ring-[#1a1816]" : "border-[#e4ddd2] hover:border-[#b5aa9a]"
                    }`}
                  >
                    {o.image_url ? (
                      <img src={o.image_url} alt={o.title} className="w-16 h-16 rounded-lg object-cover bg-[#f1ebe1] shrink-0" loading="lazy" />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-[#f1ebe1] shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-semibold line-clamp-2">{o.title}</h4>
                        <span className="text-xs font-bold whitespace-nowrap">{activeStore?.currency_symbol}{o.price_min}</span>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        <span className="text-[10px] font-mono-id px-1.5 py-0.5 rounded bg-[#f1ebe1]">{o.enriched?.product_kind}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded ${o.available ? "bg-emerald-50 text-emerald-800" : "bg-stone-100 text-stone-600"}`}>
                          {o.available ? "In stock" : "OOS"}
                        </span>
                        {o.is_edited && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold">Edited</span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#6d645b] mt-1 line-clamp-1">
                        {o.enriched?.spec_summary || o.enriched?.customization_summary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              )}

              <div className="flex justify-between pt-2">
                <button
                  disabled={catalog.page <= 1}
                  onClick={() => loadCatalog(activeSlug, catalogQuery, catalog.page - 1)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-[#d8cfc2] bg-white disabled:opacity-40 cursor-pointer"
                >
                  ← Previous
                </button>
                <button
                  disabled={catalog.page * 18 >= catalog.total}
                  onClick={() => loadCatalog(activeSlug, catalogQuery, catalog.page + 1)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-[#d8cfc2] bg-white disabled:opacity-40 cursor-pointer"
                >
                  Next →
                </button>
              </div>
            </div>

            {/* Right Edit Panel */}
            <div className="lg:col-span-4 rounded-2xl bg-white border border-[#e4ddd2] p-5 sticky top-36 space-y-3">
              {editingOffer ? (
                <>
                  <div className="text-[10px] font-mono-id text-[#7b7267]">ID: {editingOffer.product_id}</div>
                  <h3 className="text-sm font-bold leading-snug">{editingOffer.title}</h3>
                  <a href={editingOffer.url} target="_blank" rel="noopener noreferrer" className="text-xs underline text-[#5c554d]">
                    Open live product page ↗
                  </a>
                  <div className="rounded-lg bg-[#faf8f4] border border-[#ebe4d8] p-3 text-[11px] space-y-1">
                    <div><strong>Kind:</strong> {editingOffer.enriched?.product_kind}</div>
                    <div><strong>Summary:</strong> {editingOffer.enriched?.spec_summary || editingOffer.enriched?.customization_summary}</div>
                    <div><strong>Variants:</strong> {editingOffer.enriched?.variant_summary}</div>
                  </div>
                  <label className="block text-xs font-semibold">Edit Crawled Description</label>
                  <textarea
                    value={offerDesc}
                    onChange={(e) => setOfferDesc(e.target.value)}
                    rows={4}
                    className="w-full text-xs border border-[#d8cfc2] rounded-lg p-2.5"
                  />
                  <label className="block text-xs font-semibold">Add Extra Knowledge / Note for AI</label>
                  <textarea
                    value={offerNote}
                    onChange={(e) => setOfferNote(e.target.value)}
                    rows={3}
                    placeholder="e.g. 'Requires 4 photos, 2-day dispatch, gift box included'"
                    className="w-full text-xs border border-[#d8cfc2] rounded-lg p-2.5"
                  />
                  <button
                    onClick={saveOfferEdit}
                    className="w-full py-2.5 rounded-xl bg-[#1a1816] text-white text-xs font-semibold cursor-pointer"
                  >
                    Save Product Intel (Live Immediately)
                  </button>
                </>
              ) : (
                <p className="text-xs text-[#6d645b]">
                  Select any product card to inspect its crawled details and add/edit extra knowledge (customization rules, lead time, electrical specs, etc.). Saved edits immediately flow into the live Test Agent!
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: POLICIES & DOCS */}
        {activeTab === "docs" && (
          <div className="space-y-4 animate-fade-up">
            {/* Docs CSV Toolbar */}
            <div className="studio-card px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-[#1a1816]">Store Knowledge Base</span>
                <span className="text-[11px] text-[#5c544b] ml-2">
                  {docs.length} docs · Export to CSV, edit in Sheets/Excel, or link live Google Docs below.
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={`/api/studio/stores/${activeSlug}/docs/export.csv`}
                  download={`${activeSlug}-docs.csv`}
                  className="px-3 py-1.5 rounded-lg border border-[#d8cfc2] bg-white text-xs font-semibold text-[#1a1816] hover:bg-[#faf8f4]"
                >
                  Export CSV
                </a>
                <button
                  type="button"
                  onClick={() => docsFileRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-[#1a1816] text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
                >
                  Import CSV
                </button>
                <input
                  ref={docsFileRef}
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleCsvFileSelected("docs", f);
                    e.target.value = "";
                  }}
                />
              </div>
            </div>

            <LinkedSources
              links={links}
              folderSyncConfigured={folderSyncConfigured}
              onAdd={handleAddLink}
              onResync={handleResyncLink}
              onRemove={handleRemoveLink}
              onImportSheetAsCatalog={handleImportSheetAsCatalog}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 space-y-3">
                <h3 className="font-serif-display text-lg">All Knowledge Docs ({docs.length})</h3>
                {docs.length === 0 ? (
                  <div className="studio-card p-6 text-center text-xs text-[#5c544b]">
                    No documents yet. Upload a file, add a policy note, or link a public Google Doc above.
                  </div>
                ) : (
                  docs.map((d) => {
                    const sMeta = DOC_SOURCE_META[d.source] || {
                      label: d.source,
                      cls: "bg-[#f1ebe1] text-[#4c453e] border-[#e2d8c9]",
                    };
                    const removable = Boolean(
                      d.is_custom || d.source === "user_upload" || d.source === "user_note",
                    );
                    return (
                      <div key={d.id} className="studio-card p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className={`text-[10px] font-mono-id uppercase px-2 py-0.5 rounded border ${sMeta.cls}`}>
                                {sMeta.label}{d.filename ? ` · ${d.filename}` : ""}
                              </span>
                              {d.is_override && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold">
                                  Override
                                </span>
                              )}
                              {d.source_url && (
                                <a
                                  href={d.source_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10px] text-[#4a433c] underline hover:text-[#1a1816]"
                                >
                                  Source ↗
                                </a>
                              )}
                            </div>
                            <h4 className="text-sm font-semibold mt-1 text-[#1a1816]">{d.topic}</h4>
                          </div>
                          {removable && (
                            <button
                              type="button"
                              onClick={() => removeDoc(d.id, d.is_override)}
                              className="text-xs text-rose-700 hover:underline cursor-pointer shrink-0"
                            >
                              {d.is_override ? "Revert" : "Remove"}
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-[#4a433c] leading-relaxed whitespace-pre-wrap line-clamp-[10]">
                          {d.content}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={submitDoc} className="lg:col-span-5 studio-card p-5 sticky top-36 space-y-3">
                <h3 className="font-serif-display text-base">Upload Document or Add Policy Note</h3>
                <p className="text-xs text-[#5c544b]">
                  Upload shipping fees, FAQs, care guides, or specs (<code>.txt</code>, <code>.md</code>, <code>.json</code>, <code>.csv</code>). Added docs are immediately retrieved by the live chatbot!
                </p>
                <label className="block border-2 border-dashed border-[#d8cfc2] rounded-xl p-4 text-center cursor-pointer hover:border-[#1a1816] bg-[#faf8f4]">
                  <input
                    type="file"
                    accept=".txt,.md,.json,.csv"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                  />
                  <div className="text-xs font-semibold text-[#1a1816]">
                    {newDocFile ? `Loaded: ${newDocFile}` : "Click to upload .txt / .md / .json / .csv"}
                  </div>
                </label>
                <input
                  value={newDocTopic}
                  onChange={(e) => setNewDocTopic(e.target.value)}
                  placeholder="Document / Policy Title (e.g. 'Express Delivery Fees')"
                  className="w-full text-xs border border-[#d8cfc2] rounded-lg px-3 py-2"
                />
                <textarea
                  value={newDocContent}
                  onChange={(e) => setNewDocContent(e.target.value)}
                  rows={7}
                  placeholder="Paste delivery fees, customization rules, FAQ answers, or technical notes…"
                  className="w-full text-xs border border-[#d8cfc2] rounded-lg p-3"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#1a1816] text-white text-xs font-semibold cursor-pointer hover:opacity-90"
                >
                  Save to Store Knowledge Base
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 4: GOLDEN Q&As */}
        {/* TAB 4: GOLDEN CONVERSATIONS (gift) / GOLDEN Q&As (electronics) */}
        {activeTab === "golden" && activeStore && isGiftSlug(activeStore.slug) && (
          <GoldenSessionsTab store={activeStore} flash={flash} />
        )}
        {activeTab === "golden" && !(activeStore && isGiftSlug(activeStore.slug)) && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif-display text-lg">Golden Q&amp;As ({golden.length})</h3>
                <p className="text-xs text-[#6d645b]">Canonical questions &amp; ideal answers defining how the model should behave. Edit any item or add new ones.</p>
              </div>
              <button
                onClick={() => setGoldenModal({ is_new: true, category: "recommend", expected_action: "recommend", query: "", expected_message: "", notes: "" })}
                className="px-4 py-2 rounded-xl bg-[#1a1816] text-white text-xs font-semibold cursor-pointer"
              >
                + Add Golden Q&amp;A
              </button>
            </div>

            {goldenModal && (
              <div className="rounded-2xl bg-white border-2 border-[#1a1816] p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold text-sm">{goldenModal.is_new ? "New Golden Q&A" : `Edit ${goldenModal.id}`}</h4>
                  <button onClick={() => setGoldenModal(null)} className="text-xs underline cursor-pointer">Cancel</button>
                </div>
                <select
                  value={goldenModal.expected_action || "recommend"}
                  onChange={(e) => setGoldenModal({ ...goldenModal, expected_action: e.target.value })}
                  className="text-xs border border-[#d8cfc2] rounded-lg px-3 py-1.5"
                >
                  <option value="recommend">recommend</option>
                  <option value="clarify">clarify</option>
                  <option value="answer_policy">answer_policy</option>
                  <option value="no_match">no_match</option>
                </select>
                <input
                  value={goldenModal.query || ""}
                  onChange={(e) => setGoldenModal({ ...goldenModal, query: e.target.value })}
                  placeholder="Shopper question"
                  className="w-full text-xs border border-[#d8cfc2] rounded-lg px-3 py-2"
                />
                <textarea
                  value={goldenModal.expected_message || ""}
                  onChange={(e) => setGoldenModal({ ...goldenModal, expected_message: e.target.value })}
                  rows={3}
                  placeholder="Expected ideal answer"
                  className="w-full text-xs border border-[#d8cfc2] rounded-lg p-2.5"
                />
                <button onClick={saveGolden} className="px-4 py-2 rounded-xl bg-[#1a1816] text-white text-xs font-semibold cursor-pointer">
                  Save Golden Q&amp;A
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {golden.map((g) => (
                <div key={g.id} className="rounded-xl bg-white border border-[#e4ddd2] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono-id text-[10px] px-1.5 py-0.5 rounded bg-[#f1ebe1]">{g.id}</span>
                      <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">{g.expected_action}</span>
                      {(g.is_custom || g.is_edited) && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold">
                          {g.is_custom ? "New" : "Edited"}
                        </span>
                      )}
                    </div>
                    <button onClick={() => setGoldenModal({ ...g, is_new: false })} className="text-xs underline cursor-pointer">Edit</button>
                  </div>
                  <div className="text-xs font-semibold text-[#1a1816]">{g.query}</div>
                  <div className="text-xs text-[#4a433c] leading-relaxed">{g.expected_message}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: 1,000-Q DATASET */}
        {/* TAB 5: TEST SUITE 500 (gift) / 1,000-Q DATASET (electronics) */}
        {activeTab === "dataset" && activeStore && isGiftSlug(activeStore.slug) && (
          <TestSuiteTab store={activeStore} />
        )}
        {activeTab === "dataset" && !(activeStore && isGiftSlug(activeStore.slug)) && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white border border-[#e4ddd2] p-5 space-y-3">
              <h3 className="font-serif-display text-base">Generation Guidance &amp; Retraining Request</h3>
              <p className="text-xs text-[#6d645b]">Guide how future 1,000-question sets should be generated for {activeStore?.name} (edge cases, tone, new promos, categories).</p>
              <textarea
                value={guidanceDraft}
                onChange={(e) => setGuidanceDraft(e.target.value)}
                rows={2}
                placeholder="e.g. 'Include more corporate bulk-order questions and mention express Bangalore/Delhi shipping.'"
                className="w-full text-xs border border-[#d8cfc2] rounded-lg p-2.5"
              />
              <div className="flex flex-wrap gap-2">
                <button onClick={saveGuidance} className="px-4 py-2 rounded-xl border border-[#1a1816] text-xs font-semibold cursor-pointer">
                  Save Guidance
                </button>
                <button onClick={submitTrainingRequest} className="px-4 py-2 rounded-xl bg-[#1a1816] text-white text-xs font-semibold cursor-pointer">
                  Submit Training Request
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                value={dsQuery}
                onChange={(e) => setDsQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && loadDataset(activeSlug, dsSplit, dsCat, dsQuery, 1)}
                placeholder="Search 1,000 train/eval questions…"
                className="flex-1 min-w-[200px] text-xs bg-white border border-[#d8cfc2] rounded-lg px-3 py-2"
              />
              <select value={dsSplit} onChange={(e) => { setDsSplit(e.target.value); loadDataset(activeSlug, e.target.value, dsCat, dsQuery, 1); }} className="text-xs bg-white border border-[#d8cfc2] rounded-lg px-3 py-2">
                <option value="">All splits</option>
                <option value="train">Train (900)</option>
                <option value="eval">Held-out Eval (100)</option>
              </select>
              <select value={dsCat} onChange={(e) => { setDsCat(e.target.value); loadDataset(activeSlug, dsSplit, e.target.value, dsQuery, 1); }} className="text-xs bg-white border border-[#d8cfc2] rounded-lg px-3 py-2">
                <option value="">All categories</option>
                <option value="recommend">recommend</option>
                <option value="multi_turn_recommend">multi_turn_recommend</option>
                <option value="clarify">clarify</option>
                <option value="answer_policy">answer_policy</option>
                <option value="no_match">no_match</option>
              </select>
              <button onClick={() => loadDataset(activeSlug, dsSplit, dsCat, dsQuery, 1)} className="px-4 py-2 rounded-lg bg-[#1a1816] text-white text-xs font-semibold cursor-pointer">
                Filter
              </button>
            </div>

            {editingRow && (
              <div className="rounded-xl bg-white border-2 border-[#1a1816] p-4 space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Editing {editingRow.id} ({editingRow.split})</span>
                  <button onClick={() => setEditingRow(null)} className="underline cursor-pointer">Cancel</button>
                </div>
                <input value={editingRow.query} onChange={(e) => setEditingRow({ ...editingRow, query: e.target.value })} className="w-full text-xs border border-[#d8cfc2] rounded-lg px-3 py-2" />
                <textarea value={editingRow.expected_message} onChange={(e) => setEditingRow({ ...editingRow, expected_message: e.target.value })} rows={2} className="w-full text-xs border border-[#d8cfc2] rounded-lg p-2.5" />
                <button onClick={saveDatasetEdit} className="px-3.5 py-1.5 rounded-lg bg-[#1a1816] text-white text-xs font-semibold cursor-pointer">Save Edit</button>
              </div>
            )}

            <div className="text-xs text-[#6d645b]">Showing {dataset.items.length} of {dataset.total} rows (page {dataset.page})</div>
            <div className="rounded-2xl bg-white border border-[#e4ddd2] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#faf8f4] border-b border-[#e4ddd2] text-[#6d645b]">
                  <tr>
                    <th className="p-3">ID</th>
                    <th className="p-3">Split</th>
                    <th className="p-3">Action</th>
                    <th className="p-3">Query</th>
                    <th className="p-3">Expected Response</th>
                    <th className="p-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0ebe2]">
                  {dataset.items.map((r) => (
                    <tr key={r.id} className="hover:bg-[#fcfbf8]">
                      <td className="p-3 font-mono-id whitespace-nowrap">{r.id}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${r.split === "eval" ? "bg-purple-50 text-purple-900" : "bg-[#f1ebe1] text-[#4c453e]"}`}>
                          {r.split}
                        </span>
                      </td>
                      <td className="p-3 font-mono-id">{r.expected_action}</td>
                      <td className="p-3 max-w-[260px]">{r.query}</td>
                      <td className="p-3 max-w-[340px] text-[#5c554d] line-clamp-2">{r.expected_message}</td>
                      <td className="p-3">
                        <button onClick={() => setEditingRow({ ...r })} className="underline cursor-pointer">Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-between">
              <button disabled={dataset.page <= 1} onClick={() => loadDataset(activeSlug, dsSplit, dsCat, dsQuery, dataset.page - 1)} className="px-3 py-1.5 text-xs rounded-lg border bg-white disabled:opacity-40 cursor-pointer">← Prev</button>
              <button disabled={dataset.page * 20 >= dataset.total} onClick={() => loadDataset(activeSlug, dsSplit, dsCat, dsQuery, dataset.page + 1)} className="px-3 py-1.5 text-xs rounded-lg border bg-white disabled:opacity-40 cursor-pointer">Next →</button>
            </div>
          </div>
        )}

        {/* TAB 6: EVALS, PROMOTE & ADMIN */}
        {activeTab === "evals" && evalData && (
          <div className="space-y-6">
            {activeStore && isGiftSlug(activeStore.slug) && (
              <GiftEvalSection store={activeStore} flash={flash} />
            )}
            {/* Promote Model Bar */}
            <div className="rounded-2xl bg-white border border-[#e4ddd2] p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="text-[11px] uppercase tracking-wider font-semibold text-[#6d645b]">Live Promoted Model</div>
                <div className="font-mono-id text-lg font-bold mt-0.5">{evalData.promoted_model}</div>
                <p className="text-xs text-[#6d645b]">Used by default in the right-side Test Agent chatbot for {activeStore?.name}.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {evalData.models_registry.map((m) => {
                  const isLive = m.id === evalData.promoted_model;
                  return (
                    <button
                      key={m.id}
                      disabled={isLive}
                      onClick={() => promoteModel(m.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                        isLive
                          ? "bg-emerald-50 border-emerald-300 text-emerald-900 cursor-default"
                          : "bg-white border-[#1a1816] text-[#1a1816] hover:bg-[#1a1816] hover:text-white"
                      }`}
                    >
                      {isLive ? `✓ Active: ${m.id}` : `Promote ${m.id}`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Admin Trigger Panel */}
            <div className="rounded-2xl bg-[#1a1816] text-white p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif-display text-base">Training Request Queue &amp; Admin Trigger</h3>
                  <p className="text-xs text-[#c7beb2]">Anyone can submit training requests. Admin unlocks manual RTX 5090 trigger with passcode.</p>
                </div>
                <input
                  type="password"
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  placeholder="Admin passcode"
                  className="text-xs bg-white/10 border border-white/25 rounded-lg px-3 py-1.5 text-white placeholder:text-white/50"
                />
              </div>
              {(evalData.training_requests || []).length === 0 ? (
                <p className="text-xs text-[#a59b8f]">No retraining requests submitted yet for {activeStore?.name}.</p>
              ) : (
                <div className="space-y-2">
                  {evalData.training_requests.map((tr: any) => (
                    <div key={tr.id} className="rounded-xl bg-white/10 p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <span className="font-mono-id font-bold">{tr.id}</span> · <span>{tr.note}</span>
                        <div className="text-[11px] text-[#c7beb2] mt-0.5">
                          by {tr.requested_by} · status: <strong>{tr.status}</strong> · target: {tr.target_model}
                        </div>
                      </div>
                      {tr.status === "pending_admin_trigger" && (
                        <button
                          onClick={() => triggerAdminRequest(tr.id)}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 text-[#1a1816] font-bold cursor-pointer hover:bg-amber-300"
                        >
                          Trigger Training
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Side-by-side Metrics + Judge Results */}
            {evalData.report ? (
              <>
                <div className="rounded-2xl bg-white border border-[#e4ddd2] p-5 space-y-4">
                  <h3 className="font-serif-display text-lg">
                    Base vs {evalData.report.candidate_model} — 100 Held-Out Scenarios
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <MetricCompare label="Valid JSON" base={evalData.report.base_metrics.valid_json_pct} cand={evalData.report.candidate_metrics.valid_json_pct} unit="%" />
                    <MetricCompare label="Full Schema" base={evalData.report.base_metrics.full_schema_pct} cand={evalData.report.candidate_metrics.full_schema_pct} unit="%" />
                    <MetricCompare label="Action Acc" base={evalData.report.base_metrics.action_accuracy_pct} cand={evalData.report.candidate_metrics.action_accuracy_pct} unit="%" />
                    <MetricCompare label="ID Grounding" base={evalData.report.base_metrics.id_grounding_pct} cand={evalData.report.candidate_metrics.id_grounding_pct} unit="%" />
                    <MetricCompare label="Budget Check" base={evalData.report.base_metrics.budget_compliance_pct} cand={evalData.report.candidate_metrics.budget_compliance_pct} unit="%" />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif-display text-lg">Exact Responses &amp; Raw JSON Inspector</h3>
                    <div className="flex gap-1.5">
                      {(["judged", "candidate_wins", "all"] as const).map((f) => (
                        <button
                          key={f}
                          onClick={() => setEvalFilter(f)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                            evalFilter === f ? "bg-[#1a1816] text-white border-[#1a1816]" : "bg-white border-[#d8cfc2]"
                          }`}
                        >
                          {f === "judged" ? "Judge Scored (30)" : f === "candidate_wins" ? "Candidate Wins" : "All 100"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {evalCasesFiltered.map((c) => {
                    const isOpen = expandedCase === c.id;
                    return (
                      <div key={c.id} className="rounded-xl bg-white border border-[#e4ddd2] overflow-hidden">
                        <button
                          onClick={() => setExpandedCase(isOpen ? null : c.id)}
                          className="w-full p-4 text-left flex flex-wrap items-center justify-between gap-2 hover:bg-[#fcfbf8] cursor-pointer"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono-id text-[10px] px-1.5 py-0.5 rounded bg-[#f1ebe1]">{c.id}</span>
                            <span className="text-xs font-semibold truncate">{c.query}</span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px]">
                            {c.judge && (
                              <span className={`px-2 py-0.5 rounded-full font-semibold ${
                                c.judge.winner === "candidate"
                                  ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                                  : c.judge.winner === "tie"
                                    ? "bg-stone-100 text-stone-700"
                                    : "bg-rose-50 text-rose-900 border border-rose-200"
                              }`}>
                                Judge: {c.judge.winner} ({c.judge.base_score} → {c.judge.candidate_score}/5)
                              </span>
                            )}
                            <span>{isOpen ? "▲" : "▼"}</span>
                          </div>
                        </button>
                        {isOpen && (
                          <div className="p-4 border-t border-[#efeae0] bg-[#faf8f4] space-y-3 text-xs">
                            {c.judge && (
                              <div className="rounded-lg bg-white border border-[#e4ddd2] p-3">
                                <strong>Judge Rationale:</strong> {c.judge.rationale}
                              </div>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div className="rounded-lg bg-white border border-[#e4ddd2] p-3 space-y-1.5">
                                <div className="font-semibold text-[#5c554d]">
                                  Untuned BASE · action={c.base.action} · schema={String(c.base.full_schema)} · grounded={c.base.grounded}
                                </div>
                                <pre className="text-[10px] font-mono-id bg-[#f6f3ee] p-2 rounded overflow-x-auto max-h-56 whitespace-pre-wrap">
                                  {c.base.raw_output}
                                </pre>
                              </div>
                              <div className="rounded-lg bg-white border border-emerald-300 p-3 space-y-1.5">
                                <div className="font-semibold text-emerald-900">
                                  {evalData.report!.candidate_model} · action={c.candidate.action} · schema={String(c.candidate.full_schema)} · grounded={c.candidate.grounded}
                                </div>
                                <pre className="text-[10px] font-mono-id bg-[#f6f3ee] p-2 rounded overflow-x-auto max-h-56 whitespace-pre-wrap">
                                  {c.candidate.raw_output}
                                </pre>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="rounded-xl bg-white border border-[#e4ddd2] p-6 text-sm text-[#6d645b]">
                Evaluation report not loaded yet for {activeStore?.name}.
              </div>
            )}
          </div>
        )}
        {/* TAB 7: INSTALL & ROLLOUT */}
        {activeTab === "install" && (
          <InstallTab
            slug={activeSlug}
            store={activeStore}
            promotedModel={promotedModel}
            onFlash={flash}
          />
        )}

        {/* TAB 8: ANALYTICS */}
        {activeTab === "analytics" && (
          <AnalyticsTab
            slug={activeSlug}
            store={activeStore}
            onNavigateInstall={() => setActiveTab("install")}
          />
        )}
      </main>

      {/* CSV Import Dry-Run Preview Modal */}
      <CsvImportModal
        open={Boolean(csvModal)}
        title={csvModal?.kind === "catalog" ? "Import Catalog CSV" : "Import Policies & Docs CSV"}
        filename={csvModal?.filename || ""}
        result={csvModal?.result || null}
        applying={csvApplying}
        onCancel={() => setCsvModal(null)}
        onConfirm={confirmCsvImport}
      />

      {/* Right-Side Storefront Test Agent Drawer */}
      <ChatDrawer
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        store={activeStore}
        promotedModel={promotedModel}
      />
    </div>
  );
}

function MetricCompare({ label, base, cand, unit }: { label: string; base?: number; cand?: number; unit: string }) {
  const delta = typeof cand === "number" && typeof base === "number" ? Number((cand - base).toFixed(1)) : 0;
  return (
    <div className="rounded-xl bg-[#faf8f4] border border-[#ebe4d8] p-3">
      <div className="text-[11px] text-[#6d645b]">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-lg font-bold text-[#1a1816]">{cand ?? "—"}{unit}</span>
        <span className={`text-[11px] font-semibold ${delta > 0 ? "text-emerald-700" : delta < 0 ? "text-rose-700" : "text-[#7b7267]"}`}>
          {delta > 0 ? `+${delta}` : delta}{unit}
        </span>
      </div>
      <div className="text-[10px] text-[#83796f]">Base: {base ?? "—"}{unit}</div>
    </div>
  );
}
