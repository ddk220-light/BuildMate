import { useEffect, useRef, useState } from "react";
import GiftBuilder from "../gift/GiftBuilder";
import { isGiftSlug } from "../gift/types";
import type { StoreSummary } from "../types";

interface RecCard {
  product_id: string;
  title: string;
  url: string;
  checkout_url?: string | null;
  image_url: string | null;
  currency_symbol: string;
  price_min: number;
  price_max: number;
  available: boolean;
  why_it_fits: string;
  customization_or_spec_note: string;
  variant_tip: string | null;
}

interface ChatResp {
  action: "clarify" | "recommend" | "answer_policy" | "no_match";
  message: string;
  clarifying_question: string | null;
  quick_replies: string[];
  recommendations: RecCard[];
  meta: {
    model: string;
    latency_ms: number;
    hallucinated_ids_dropped: string[];
    ucp_enriched: boolean;
    raw_valid_json: boolean;
  };
}

interface Msg {
  id: string;
  role: "user" | "assistant";
  content: string;
  resp?: ChatResp;
  error?: string;
}

const STARTERS: Record<string, string[]> = {
  zocivoci: [
    "Anniversary photo lamp for my wife under ₹1500",
    "Photo lamp with Bluetooth speaker under ₹2000",
    "Does the RGB lamp come with a remote?",
    "Custom caricature with light for friend under ₹1200",
  ],
  lemonade: [
    "Custom paper embosser for books under ₹2500",
    "Personalised gift for my boss under ₹1500",
    "What is the character limit on paper embossers?",
    "Monogrammed drinkware for housewarming under ₹1200",
  ],
  confetti: [
    "Birthday gift box for best friend under ₹1500",
    "Romantic anniversary hamper under ₹2000",
    "Which cities get 24-hour delivery?",
    "Corporate gift box under ₹2500",
  ],
  robocraze: [
    "400 point breadboard for Arduino under ₹150",
    "5mm LEDs and resistor kit under ₹200",
    "What resistor do I use with a 5mm LED on 5V?",
    "Male to female jumper wires for Raspberry Pi Pico",
  ],
  pimoroni: [
    "Mini breadboard for Raspberry Pi Pico under £5",
    "3mm or 10mm LED pack under £5",
    "Do you ship internationally from the UK?",
    "What resistor do I need for an LED on 3.3V?",
  ],
};

function fmtPrice(sym: string, min: number, max: number) {
  const f = (n: number) => (sym === "£" ? `£${n.toFixed(2)}` : `₹${Math.round(n).toLocaleString("en-IN")}`);
  return min === max ? f(min) : `${f(min)}–${f(max)}`;
}

export function ChatDrawer({
  open,
  onClose,
  store,
  promotedModel,
}: {
  open: boolean;
  onClose: () => void;
  store: StoreSummary | null;
  promotedModel: string;
}) {
  const [selectedModel, setSelectedModel] = useState(promotedModel);
  const [useLiveUcp, setUseLiveUcp] = useState(true);
  const [classicMode, setClassicMode] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [warmup, setWarmup] = useState(false);
  const [showTrace, setShowTrace] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const isGiftStore = isGiftSlug(store?.slug);

  useEffect(() => {
    if (store) {
      setSelectedModel(promotedModel || store.adapter_name);
      setMessages([]);
      setShowTrace(null);
      setClassicMode(false);
    }
  }, [store?.slug, promotedModel]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  if (!open || !store) return null;

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading || !store) return;
    const u: Msg = { id: `u-${Date.now()}`, role: "user", content: trimmed };
    const next = [...messages, u];
    setMessages(next);
    setInput("");
    setLoading(true);
    setWarmup(false);
    const t = window.setTimeout(() => setWarmup(true), 4000);
    try {
      const res = await fetch(`/api/studio/stores/${store.slug}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: selectedModel,
          useLiveUcp,
          messages: next.map((m) => ({
            role: m.role,
            content:
              m.role === "assistant" && m.resp
                ? JSON.stringify({
                    action: m.resp.action,
                    message: m.resp.message,
                    recommendations: m.resp.recommendations.map((r) => ({ product_id: r.product_id })),
                  })
                : m.content,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", content: data.message, resp: data as ChatResp },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: "",
          error: err instanceof Error ? err.message : "Request failed",
        },
      ]);
    } finally {
      window.clearTimeout(t);
      setLoading(false);
      setWarmup(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Subtle backdrop */}
      <div className="fixed inset-0 bg-black/25 backdrop-blur-[1px]" onClick={onClose} />

      {/* Right-side storefront chatbot pop-up */}
      <aside className="relative z-10 w-full max-w-[460px] h-full bg-white shadow-2xl flex flex-col border-l border-[#e4ddd2]">
        {/* Header */}
        <div
          className="px-5 py-4 text-white flex items-start justify-between gap-3 shrink-0"
          style={{ backgroundColor: store.accent }}
        >
          <div>
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] opacity-90 font-semibold">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              Live Store Agent Simulator
            </div>
            <h2 className="text-lg font-bold mt-0.5">{store.name} Assistant</h2>
            <p className="text-xs opacity-90">{store.domain} · {store.clean_offers_count} SKUs</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white text-sm font-bold cursor-pointer"
            aria-label="Close test chatbot"
          >
            ✕
          </button>
        </div>

        {/* Mode switch for gift stores (defaults to visual Gift Builder) */}
        {isGiftStore && (
          <div className="px-4 py-2 bg-[#faf8f4] border-b border-[#e4ddd2] flex items-center justify-between gap-2 text-xs shrink-0">
            <span className="text-[#5c554d] font-medium">
              {classicMode ? "Classic text chat" : "Visual Gift Builder"}
            </span>
            <button
              type="button"
              onClick={() => setClassicMode((v) => !v)}
              className="px-2.5 py-1 rounded-full border border-[#d8cfc2] bg-white text-[11px] font-semibold text-[#1a1816] hover:bg-[#f3eee6] cursor-pointer transition-colors"
            >
              {classicMode ? "Gift Builder" : "Classic chat"}
            </button>
          </div>
        )}

        {isGiftStore && !classicMode ? (
          <div className="flex-1 min-h-0">
            <GiftBuilder
              compact
              apiBase="/api"
              slug={store.slug}
              storeMeta={{
                name: store.name,
                currency_symbol: store.currency_symbol,
                accent: store.accent,
              }}
              ctx={{ source: "studio_test" }}
            />
          </div>
        ) : (
        <>
        {/* Model + UCP controls */}
        <div className="px-4 py-2.5 bg-[#faf8f4] border-b border-[#e4ddd2] flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[#5c554d] font-medium">Model:</span>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="bg-white border border-[#d8cfc2] rounded-md px-2 py-1 font-mono-id text-[11px] font-semibold text-[#1a1816] focus:outline-none cursor-pointer"
            >
              <option value={promotedModel}>{promotedModel} (Promoted)</option>
              {promotedModel !== store.adapter_name && (
                <option value={store.adapter_name}>{store.adapter_name} (Fine-Tuned)</option>
              )}
              {promotedModel !== "base" && <option value="base">base (Untuned Qwen3-4B)</option>}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setUseLiveUcp((v) => !v)}
              className={`px-2 py-1 rounded-md border font-medium cursor-pointer transition-colors ${
                useLiveUcp
                  ? "bg-[#1a1816] text-white border-[#1a1816]"
                  : "bg-white text-[#5c554d] border-[#d8cfc2]"
              }`}
            >
              UCP {useLiveUcp ? "ON" : "OFF"}
            </button>
            {messages.length > 0 && (
              <button
                onClick={() => setMessages([])}
                className="px-2 py-1 rounded-md border border-[#d8cfc2] bg-white text-[#5c554d] hover:text-[#1a1816] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#fcfbf8]">
          {messages.length === 0 ? (
            <div className="space-y-4 pt-2">
              <div className="rounded-xl bg-white border border-[#e4ddd2] p-4 text-sm text-[#3c3630] leading-relaxed shadow-xs">
                Hi! I’m simulating the live <strong>{store.name}</strong> shopping assistant using{" "}
                <code className="font-mono-id text-xs bg-[#f3eee6] px-1.5 py-0.5 rounded">{selectedModel}</code>.
                Any edits or uploaded policy docs you saved in the Studio are included live in my context!
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#7b7267] mb-2">
                  Quick test prompts
                </p>
                <div className="space-y-2">
                  {(STARTERS[store.slug] || []).map((q) => (
                    <button
                      key={q}
                      onClick={() => send(q)}
                      className="w-full text-left text-xs px-3.5 py-2.5 rounded-xl bg-white border border-[#e4ddd2] hover:border-[#1a1816] text-[#2a2520] transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={m.role === "user" ? "flex justify-end" : "space-y-2.5"}>
                {m.role === "user" ? (
                  <div
                    className="max-w-[85%] px-3.5 py-2.5 rounded-2xl rounded-br-sm text-white text-xs sm:text-sm leading-relaxed"
                    style={{ backgroundColor: store.accent }}
                  >
                    {m.content}
                  </div>
                ) : m.error ? (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-900">
                    <strong>Error:</strong> {m.error}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="rounded-2xl rounded-tl-sm bg-white border border-[#e4ddd2] p-3.5 space-y-2 shadow-xs">
                      {m.resp && (
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span className="uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-[#f3eee6] text-[#4c453e]">
                            {m.resp.action}
                          </span>
                          <button
                            onClick={() => setShowTrace(showTrace === m.id ? null : m.id)}
                            className="font-mono-id text-[#7b7267] hover:text-[#1a1816] underline cursor-pointer"
                          >
                            {m.resp.meta.model} · {(m.resp.meta.latency_ms / 1000).toFixed(1)}s
                          </button>
                        </div>
                      )}
                      <p className="text-xs sm:text-sm text-[#1a1816] leading-relaxed whitespace-pre-line">
                        {m.resp?.message || m.content}
                      </p>
                      {m.resp?.clarifying_question && (
                        <div className="rounded-lg bg-[#faf8f4] border border-[#e4ddd2] px-3 py-2 text-xs font-semibold text-[#1a1816]">
                          {m.resp.clarifying_question}
                        </div>
                      )}
                      {m.resp && showTrace === m.id && (
                        <div className="rounded-lg bg-[#1a1816] text-[#e7e1d7] p-2.5 text-[10px] font-mono-id space-y-0.5">
                          <div>json_ok={String(m.resp.meta.raw_valid_json)} | ucp={String(m.resp.meta.ucp_enriched)}</div>
                          <div>dropped_ids={m.resp.meta.hallucinated_ids_dropped.length || "0"}</div>
                        </div>
                      )}
                    </div>

                    {/* Product Cards */}
                    {m.resp && m.resp.recommendations.length > 0 && (
                      <div className="space-y-2">
                        {m.resp.recommendations.map((rec) => (
                          <div
                            key={rec.product_id}
                            className="rounded-xl bg-white border border-[#e4ddd2] p-3 flex gap-3 shadow-xs"
                          >
                            {rec.image_url ? (
                              <img
                                src={rec.image_url}
                                alt={rec.title}
                                className="w-16 h-16 rounded-lg object-cover bg-[#f3eee6] shrink-0"
                              />
                            ) : (
                              <div className="w-16 h-16 rounded-lg bg-[#f3eee6] shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <div className="text-xs font-semibold text-[#1a1816] leading-snug line-clamp-2">
                                  {rec.title}
                                </div>
                                <span className="text-xs font-bold whitespace-nowrap" style={{ color: store.accent }}>
                                  {fmtPrice(rec.currency_symbol, rec.price_min, rec.price_max)}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#5c554d] mt-1 line-clamp-2">{rec.why_it_fits}</p>
                              {rec.customization_or_spec_note && (
                                <p className="text-[10px] text-[#474039] mt-1 bg-[#faf8f4] rounded px-2 py-1 border border-[#ebe5da]">
                                  {rec.customization_or_spec_note}
                                </p>
                              )}
                              <div className="flex items-center gap-2 mt-2">
                                {rec.checkout_url && (
                                  <a
                                    href={rec.checkout_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[10px] font-semibold px-2.5 py-1 rounded-full text-white"
                                    style={{ backgroundColor: store.accent }}
                                  >
                                    Checkout ↗
                                  </a>
                                )}
                                <a
                                  href={rec.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10px] font-semibold px-2.5 py-1 rounded-full border border-[#d8cfc2] text-[#1a1816] hover:bg-[#f3eee6]"
                                >
                                  View item ↗
                                </a>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Quick reply chips */}
                    {m.resp && m.resp.quick_replies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {m.resp.quick_replies.map((qr) => (
                          <button
                            key={qr}
                            disabled={loading}
                            onClick={() => send(qr)}
                            className="text-[11px] px-2.5 py-1 rounded-full border border-[#d8cfc2] bg-white text-[#4c453e] hover:border-[#1a1816] cursor-pointer disabled:opacity-50"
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
            <div className="text-xs text-[#5c554d] bg-white border border-[#e4ddd2] rounded-xl px-3.5 py-2.5 w-fit flex items-center gap-2">
              <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: store.accent }} />
              {warmup ? "Waking up Modal Multi-LoRA GPU (~15–30s cold start)…" : "Thinking with live catalog & docs…"}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="p-3 bg-white border-t border-[#e4ddd2] flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask ${store.name} assistant anything…`}
            className="flex-1 text-sm border border-[#d8cfc2] rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#1a1816]"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-40 cursor-pointer"
            style={{ backgroundColor: store.accent }}
          >
            Send
          </button>
        </form>
        </>
        )}
      </aside>
    </div>
  );
}
