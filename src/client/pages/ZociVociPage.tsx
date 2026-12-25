import { useEffect, useRef, useState } from "react";

interface ZociOption {
  name: string;
  values: string[];
}

interface HydratedRecommendation {
  product_id: string;
  title: string;
  url: string;
  checkout_url?: string | null;
  image_url: string | null;
  currency: string;
  price_min: number;
  price_max: number;
  available: boolean;
  product_kind: string;
  options: ZociOption[];
  variant_count: number;
  why_it_fits: string;
  customization_needed: string;
  variant_tip: string | null;
}

interface AdvisorMeta {
  model: string;
  latency_ms: number;
  candidate_count: number;
  retrieved_ids: string[];
  hallucinated_ids_dropped: string[];
  ucp_enriched: boolean;
  parsed_budget_max: number | null;
  parsed_kind: string | null;
  raw_valid_json: boolean;
}

interface AdvisorResponse {
  action: "clarify" | "recommend" | "answer_policy" | "no_match";
  message: string;
  clarifying_question: string | null;
  quick_replies: string[];
  recommendations: HydratedRecommendation[];
  meta: AdvisorMeta;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  response?: AdvisorResponse;
  error?: string;
}

interface StatusInfo {
  store: string;
  domain: string;
  catalog_count: number;
  ollama_connected: boolean;
  default_model: string;
  available_models: Array<{ name: string; size_gb: number }>;
}

const STARTER_PROMPTS = [
  {
    label: "Anniversary under ₹1,500",
    prompt: "I need an anniversary photo lamp for my wife under ₹1500",
    tag: "Photo Lamps",
  },
  {
    label: "Lamp with BT Speaker",
    prompt: "Show me personalized photo lamps with a Bluetooth speaker under ₹2000",
    tag: "Music + Glow",
  },
  {
    label: "Lit Caricature for Friend",
    prompt: "Custom wooden caricature with light add-on for my best friend's birthday under ₹1200",
    tag: "Caricatures",
  },
  {
    label: "Housewarming Nameplate",
    prompt: "Suggest a customized acrylic nameplate for a new home entrance under ₹2500",
    tag: "Home Decor",
  },
  {
    label: "RGB Remote Question",
    prompt: "Does the RGB photo lamp come with a remote, and what is Engraving vs UV Print?",
    tag: "Options & FAQ",
  },
  {
    label: "Not Sure Yet",
    prompt: "I need a personalized gift for someone special",
    tag: "Guided Pick",
  },
];

function formatInr(min: number, max: number): string {
  const fmt = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
  return min === max ? fmt(min) : `${fmt(min)} – ${fmt(max)}`;
}

function actionBadge(action: AdvisorResponse["action"]) {
  switch (action) {
    case "recommend":
      return { label: "Curated Picks", cls: "bg-amber-100 text-amber-900 border-amber-300/70" };
    case "clarify":
      return { label: "Quick Question", cls: "bg-stone-200/80 text-stone-800 border-stone-300" };
    case "answer_policy":
      return { label: "Store Guide", cls: "bg-emerald-50 text-emerald-900 border-emerald-200" };
    case "no_match":
      return { label: "Honest Check", cls: "bg-rose-50 text-rose-900 border-rose-200" };
  }
}

export function ZociVociPage() {
  const [status, setStatus] = useState<StatusInfo | null>(null);
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [useLiveUcp, setUseLiveUcp] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [openTraceId, setOpenTraceId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/zocivoci/status")
      .then((r) => r.json())
      .then((data: StatusInfo) => {
        setStatus(data);
        setSelectedModel(data.default_model || "");
      })
      .catch(() => setStatus(null));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/zocivoci/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: selectedModel || undefined,
          useLiveUcp,
          messages: nextHistory.map((m) => ({
            role: m.role,
            content:
              m.role === "assistant" && m.response
                ? JSON.stringify({
                    action: m.response.action,
                    message: m.response.message,
                    clarifying_question: m.response.clarifying_question,
                    recommendations: m.response.recommendations.map((r) => ({
                      product_id: r.product_id,
                      why_it_fits: r.why_it_fits,
                    })),
                  })
                : m.content,
          })),
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload?.error?.message || `HTTP ${res.status}`);
      }

      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: payload.message,
        response: payload as AdvisorResponse,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: "",
          error: err instanceof Error ? err.message : "Failed to reach local Zoci Voci advisor",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setMessages([]);
    setOpenTraceId(null);
  }

  return (
    <div
      className="min-h-[calc(100vh-4.2rem)] relative overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse 80% 50% at 15% 0%, rgba(229, 169, 82, 0.16), transparent 60%), radial-gradient(ellipse 60% 45% at 90% 10%, rgba(168, 74, 50, 0.08), transparent 55%), #FAF6F0",
        fontFamily: "'DM Sans', system-ui, sans-serif",
        color: "#1E1612",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Atelier Header Strip */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 pb-6 border-b border-[#E6D9C5]">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#9A5B1F] font-semibold mb-2">
              <span className="w-2 h-2 rounded-full bg-[#C97A2B] shadow-[0_0_10px_#C97A2B]" />
              Zoci Voci Personal Gift Concierge
            </div>
            <h1
              className="text-3xl sm:text-4xl font-normal tracking-tight text-[#1E1612]"
              style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}
            >
              Find a customized gift that actually fits.
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#5E5046] max-w-2xl">
              Grounded in{" "}
              <span className="font-semibold text-[#1E1612]">
                {status ? `${status.catalog_count} real Zoci Voci items` : "the Zoci Voci catalog"}
              </span>{" "}
              — photo lamps, caricatures, acrylic nameplates &amp; collages, powered by your locally trained model.
            </p>
          </div>

          {/* Model & Live UCP Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 bg-white/85 backdrop-blur border border-[#E2D4BE] rounded-full px-3.5 py-1.5 shadow-sm">
              <span
                className={`w-2 h-2 rounded-full ${
                  status?.ollama_connected ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              <label htmlFor="zv-model" className="text-xs font-medium text-[#6C5D52]">
                Model
              </label>
              <select
                id="zv-model"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="text-xs font-semibold text-[#1E1612] bg-transparent focus:outline-none cursor-pointer"
              >
                {(status?.available_models || []).length > 0 ? (
                  status!.available_models.map((m) => (
                    <option key={m.name} value={m.name}>
                      {m.name} ({m.size_gb} GB)
                    </option>
                  ))
                ) : (
                  <option value={selectedModel || "zocivoci-advisor"}>
                    {selectedModel || "zocivoci-advisor"}
                  </option>
                )}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setUseLiveUcp((v) => !v)}
              title="Enrich recommended items with live Shopify UCP checkout links and real-time stock"
              className={`text-xs font-medium px-3.5 py-1.5 rounded-full border transition-all cursor-pointer ${
                useLiveUcp
                  ? "bg-[#1E1612] text-[#FAF6F0] border-[#1E1612]"
                  : "bg-white/80 text-[#5E5046] border-[#E2D4BE] hover:border-[#C97A2B]"
              }`}
            >
              {useLiveUcp ? "Live Shopify UCP: ON" : "Live Shopify UCP: OFF"}
            </button>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-medium px-3.5 py-1.5 rounded-full border border-[#E2D4BE] bg-white/75 text-[#5E5046] hover:text-[#1E1612] hover:border-[#1E1612] transition-colors cursor-pointer"
              >
                New Search
              </button>
            )}
          </div>
        </div>

        {/* Main Chat Surface */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Concierge Conversation Column */}
          <div className="lg:col-span-8 flex flex-col bg-white/85 backdrop-blur-sm border border-[#E6D9C5] rounded-2xl shadow-[0_12px_40px_rgba(30,22,18,0.06)] overflow-hidden">
            <div className="p-5 sm:p-6 min-h-[460px] max-h-[68vh] overflow-y-auto space-y-6">
              {messages.length === 0 ? (
                <div className="py-4 space-y-6">
                  <div className="rounded-xl bg-[#FAF6F0] border border-[#EAE0CF] p-5">
                    <p
                      className="text-lg text-[#1E1612] mb-1.5"
                      style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}
                    >
                      Tell me who you’re gifting to, the occasion, or your budget.
                    </p>
                    <p className="text-sm text-[#6C5D52]">
                      Ask for 3 tailored picks (e.g., <em>&ldquo;anniversary lamp with Bluetooth speaker under ₹2,000&rdquo;</em>)
                      or ask about photo uploads, engraving vs. UV print, RGB remotes, and India delivery timelines.
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8E7B6B] mb-3">
                      Try a Real Shopper Prompt
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {STARTER_PROMPTS.map((sp) => (
                        <button
                          key={sp.label}
                          type="button"
                          onClick={() => sendMessage(sp.prompt)}
                          className="group text-left p-4 rounded-xl border border-[#E6D9C5] bg-white hover:border-[#C97A2B] hover:bg-[#FFFBF4] transition-all shadow-[0_2px_8px_rgba(30,22,18,0.03)] cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-sm font-semibold text-[#1E1612] group-hover:text-[#9A5B1F]">
                              {sp.label}
                            </span>
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F5EDE0] text-[#7D5A36]">
                              {sp.tag}
                            </span>
                          </div>
                          <p className="text-xs text-[#6C5D52] line-clamp-2">{sp.prompt}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className={msg.role === "user" ? "flex justify-end" : "space-y-4"}>
                    {msg.role === "user" ? (
                      <div className="max-w-[82%] rounded-2xl rounded-br-sm px-4 py-3 bg-[#1E1612] text-[#FAF6F0] text-sm leading-relaxed shadow-sm">
                        {msg.content}
                      </div>
                    ) : msg.error ? (
                      <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
                        <span className="font-semibold">Advisor error:</span> {msg.error}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="rounded-2xl rounded-tl-sm bg-[#FAF6F0] border border-[#E8DEC8] p-4 sm:p-5 space-y-3">
                          {msg.response && (
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                                  actionBadge(msg.response.action).cls
                                }`}
                              >
                                {actionBadge(msg.response.action).label}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenTraceId(openTraceId === msg.id ? null : msg.id)
                                }
                                className="text-[11px] text-[#8E7B6B] hover:text-[#1E1612] underline underline-offset-2 cursor-pointer"
                              >
                                {msg.response.meta.model} · {(msg.response.meta.latency_ms / 1000).toFixed(1)}s ·{" "}
                                {msg.response.meta.hallucinated_ids_dropped.length === 0
                                  ? "100% grounded"
                                  : `${msg.response.meta.hallucinated_ids_dropped.length} dropped`}
                              </button>
                            </div>
                          )}

                          <p className="text-sm sm:text-[15px] leading-relaxed text-[#261C17]">
                            {msg.response?.message || msg.content}
                          </p>

                          {msg.response?.clarifying_question && (
                            <div className="rounded-xl bg-white border border-[#E6D9C5] px-4 py-3 text-sm font-medium text-[#1E1612]">
                              {msg.response.clarifying_question}
                            </div>
                          )}

                          {/* Grounding Trace Drawer */}
                          {msg.response && openTraceId === msg.id && (
                            <div className="rounded-lg bg-[#1E1612] text-[#E6D9C5] p-3 text-xs font-mono space-y-1">
                              <div>
                                model={msg.response.meta.model} | latency={msg.response.meta.latency_ms}ms | json_ok=
                                {String(msg.response.meta.raw_valid_json)}
                              </div>
                              <div>
                                candidates={msg.response.meta.candidate_count} | budget_max=
                                {msg.response.meta.parsed_budget_max ?? "none"} | kind=
                                {msg.response.meta.parsed_kind ?? "any"} | live_ucp=
                                {String(msg.response.meta.ucp_enriched)}
                              </div>
                              <div>
                                hallucinated_ids_dropped=
                                {msg.response.meta.hallucinated_ids_dropped.length === 0
                                  ? "none"
                                  : msg.response.meta.hallucinated_ids_dropped.join(", ")}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Hydrated Product Recommendation Cards */}
                        {msg.response && msg.response.recommendations.length > 0 && (
                          <div className="grid grid-cols-1 gap-3.5">
                            {msg.response.recommendations.map((rec, idx) => (
                              <div
                                key={rec.product_id}
                                className="group rounded-2xl bg-white border border-[#E6D9C5] hover:border-[#C97A2B] transition-all overflow-hidden shadow-[0_4px_16px_rgba(30,22,18,0.05)] flex flex-col sm:flex-row"
                              >
                                <div className="sm:w-36 sm:min-w-36 h-44 sm:h-auto bg-[#F5EDE0] relative overflow-hidden shrink-0">
                                  {rec.image_url ? (
                                    <img
                                      src={rec.image_url}
                                      alt={rec.title}
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                      loading="lazy"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-xs text-[#8E7B6B]">
                                      Zoci Voci
                                    </div>
                                  )}
                                  <span className="absolute top-2.5 left-2.5 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#1E1612]/85 text-[#FAF6F0]">
                                    Option {idx + 1}
                                  </span>
                                </div>

                                <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                                  <div>
                                    <div className="flex items-start justify-between gap-3">
                                      <h3 className="text-sm sm:text-[15px] font-semibold text-[#1E1612] leading-snug">
                                        {rec.title}
                                      </h3>
                                      <span className="text-sm font-bold text-[#9A5B1F] whitespace-nowrap">
                                        {formatInr(rec.price_min, rec.price_max)}
                                      </span>
                                    </div>

                                    <p className="mt-1.5 text-xs sm:text-sm text-[#4A3D35] leading-relaxed">
                                      {rec.why_it_fits}
                                    </p>

                                    <div className="mt-2.5 space-y-1.5 text-xs">
                                      <div className="flex items-start gap-1.5 text-[#5E5046]">
                                        <span className="font-semibold text-[#1E1612] shrink-0">
                                          To customize:
                                        </span>
                                        <span>{rec.customization_needed}</span>
                                      </div>
                                      {rec.variant_tip && (
                                        <div className="flex items-start gap-1.5 text-[#7D5A36] bg-[#FFF8EC] border border-[#F2DFBE] rounded-lg px-2.5 py-1.5">
                                          <span className="font-semibold shrink-0">Variant tip:</span>
                                          <span>{rec.variant_tip}</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1E8D9]">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span
                                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                                          rec.available
                                            ? "bg-emerald-50 text-emerald-800"
                                            : "bg-stone-100 text-stone-600"
                                        }`}
                                      >
                                        {rec.available ? "In stock" : "Check stock"}
                                      </span>
                                      {rec.options.slice(0, 1).map((opt) => (
                                        <span
                                          key={opt.name}
                                          className="text-[11px] px-2 py-0.5 rounded-full bg-[#F5EDE0] text-[#6C5D52]"
                                        >
                                          {opt.values.length} {opt.name.toLowerCase()} options
                                        </span>
                                      ))}
                                    </div>

                                    <div className="flex items-center gap-2">
                                      {rec.checkout_url && (
                                        <a
                                          href={rec.checkout_url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#C97A2B] text-white hover:bg-[#AD651F] transition-colors"
                                        >
                                          Quick Checkout ↗
                                        </a>
                                      )}
                                      <a
                                        href={rec.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-[#1E1612] text-[#FAF6F0] hover:bg-[#3A2B23] transition-colors"
                                      >
                                        Customize on Zoci Voci ↗
                                      </a>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Quick-reply chips */}
                        {msg.response && msg.response.quick_replies.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {msg.response.quick_replies.map((qr) => (
                              <button
                                key={qr}
                                type="button"
                                disabled={loading}
                                onClick={() => sendMessage(qr)}
                                className="text-xs font-medium px-3 py-1.5 rounded-full border border-[#DECBAE] bg-white text-[#5E4632] hover:border-[#C97A2B] hover:bg-[#FFF8EC] transition-colors cursor-pointer disabled:opacity-50"
                              >
                                {qr}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}

              {loading && (
                <div className="flex items-center gap-2.5 text-sm text-[#7D5A36] bg-[#FAF6F0] border border-[#E8DEC8] rounded-xl px-4 py-3 w-fit">
                  <span className="inline-block w-2 h-2 rounded-full bg-[#C97A2B] animate-ping" />
                  Searching Zoci Voci catalog &amp; checking customization options…
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-4 border-t border-[#E6D9C5] bg-[#FAF6F0]/90 flex items-center gap-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask e.g. 'Anniversary photo lamp for husband under ₹1500' or 'Does RGB have a remote?'"
                className="flex-1 bg-white border border-[#DECBAE] rounded-xl px-4 py-3 text-sm text-[#1E1612] placeholder:text-[#9C8B7D] focus:outline-none focus:border-[#C97A2B] focus:ring-2 focus:ring-[#C97A2B]/20"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-5 py-3 rounded-xl bg-[#1E1612] text-[#FAF6F0] text-sm font-semibold hover:bg-[#3A2B23] disabled:opacity-40 transition-colors cursor-pointer shrink-0"
              >
                Send
              </button>
            </form>
          </div>

          {/* Right Boutique Cheat-Sheet Sidebar */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl bg-white/80 border border-[#E6D9C5] p-5 space-y-3">
              <h2
                className="text-base text-[#1E1612]"
                style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}
              >
                What This Advisor Knows
              </h2>
              <ul className="space-y-2.5 text-xs text-[#5E5046] leading-relaxed">
                <li className="flex gap-2">
                  <span className="text-[#C97A2B] font-bold">01</span>
                  <span>
                    <strong className="text-[#1E1612]">637 real Zoci Voci SKUs</strong> — lamps, caricatures,
                    nameplates, photo frames, diaries &amp; clocks with verified INR prices.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="text-[#C97A2B] font-bold">02</span>
                  <span>
                    <strong className="text-[#1E1612]">Zero hallucinated links</strong> — every product ID is
                    checked against retrieved catalog offers before rendering.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="text-[#C97A2B] font-bold">03</span>
                  <span>
                    <strong className="text-[#1E1612]">Real customization nuances</strong> — Warm Light vs. RGB
                    (No Remote) vs. BT Speaker, Engraving vs. HD UV Print, and Caricature light add-ons.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="text-[#C97A2B] font-bold">04</span>
                  <span>
                    <strong className="text-[#1E1612]">Live Model A/B toggle</strong> — switch between your
                    RTX 5090 fine-tuned <code className="font-mono">zocivoci-advisor</code> and{" "}
                    <code className="font-mono">zocivoci-base</code> anytime.
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-[#1E1612] text-[#FAF6F0] p-5 space-y-2.5">
              <div className="text-[11px] uppercase tracking-[0.18em] text-[#E5A952] font-semibold">
                Shopify UCP Ready
              </div>
              <p className="text-xs text-[#D8CAB8] leading-relaxed">
                Toggle <strong>Live Shopify UCP</strong> above to fetch real-time availability and direct{" "}
                <code className="font-mono text-[#E5A952]">checkout_url</code> cart permalinks straight from{" "}
                <code className="font-mono">zocivoci.com/api/ucp/mcp</code>.
              </p>
              <a
                href="/.well-known/ucp"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs font-medium text-[#E5A952] hover:underline pt-1"
              >
                Inspect /.well-known/ucp profile ↗
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default ZociVociPage;
