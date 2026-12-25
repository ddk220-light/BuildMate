import { useEffect, useRef, useState } from "react";
import { addToCart, fmtPrice, goToCheckout, openProduct } from "./commerce";
import type { ChatResp, MountApi, RecCard } from "./types";

interface Msg {
  id: string;
  role: "user" | "assistant";
  content: string;
  resp?: ChatResp;
  error?: string;
}

function loadHistory(slug: string): Msg[] {
  try {
    const raw = sessionStorage.getItem(`bm_chat_${slug}`);
    return raw ? (JSON.parse(raw) as Msg[]).slice(-30) : [];
  } catch {
    return [];
  }
}

export function ClassicChat({ api, active }: { api: MountApi; active: boolean }) {
  const { cfg } = api;
  const [messages, setMessages] = useState<Msg[]>(() => loadHistory(cfg.slug));
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [carted, setCarted] = useState<Record<string, "adding" | "added">>({});
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const expert = cfg.mode === "gift" ? "gift expert" : "product expert";

  useEffect(() => {
    try {
      sessionStorage.setItem(`bm_chat_${cfg.slug}`, JSON.stringify(messages.filter((m) => !m.error).slice(-30)));
    } catch {
      /* storage may be blocked */
    }
  }, [messages, cfg.slug]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  useEffect(() => {
    if (active) window.setTimeout(() => inputRef.current?.focus(), 120);
  }, [active]);

  async function send(text: string) {
    const trimmed = text.trim().slice(0, 600);
    if (!trimmed || loading) return;
    const u: Msg = { id: `u-${Date.now()}`, role: "user", content: trimmed };
    const next = [...messages.filter((m) => !m.error), u];
    setMessages(next);
    setInput("");
    setLoading(true);
    setSlow(false);
    api.track("chat_message", { role: "user", text: trimmed, mode: "chat", client: true });
    const t = window.setTimeout(() => setSlow(true), 4000);
    try {
      const res = await fetch(`${api.base}/api/studio/stores/${encodeURIComponent(cfg.slug)}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ctx: api.ctx(),
          messages: next.slice(-12).map((m) => ({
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
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || (res.status === 429 ? "Too many messages — try again soon." : "Something went wrong."));
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: "assistant", content: data.message, resp: data as ChatResp }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, role: "assistant", content: "", error: err instanceof Error ? err.message : "Request failed" },
      ]);
    } finally {
      window.clearTimeout(t);
      setLoading(false);
      setSlow(false);
    }
  }

  async function onAdd(rec: RecCard) {
    setCarted((c) => ({ ...c, [rec.product_id]: "adding" }));
    const r = await addToCart(api, rec);
    setCarted((c) => {
      const n = { ...c };
      if (r === "demo" || r === "cart") n[rec.product_id] = "added";
      else delete n[rec.product_id];
      return n;
    });
  }

  const lastUserIdx = messages.map((m) => m.role).lastIndexOf("user");

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto bm-scroll bm-paper px-4 py-4 space-y-4" aria-live="polite">
        {messages.length === 0 && (
          <div className="space-y-4 bm-rise">
            <div className="border-l-2 pl-3 py-0.5" style={{ borderColor: "var(--bm-accent)" }}>
              <p className="text-[15px] leading-relaxed text-[#2a2520]">{cfg.greeting}</p>
            </div>
            <div className="flex flex-col items-start gap-2">
              {cfg.starters.map((s, i) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="bm-rise text-left text-[13px] px-3.5 py-2 rounded-2xl bg-white border border-[#e3ddd3] text-[#2a2520] hover:border-[var(--bm-accent)] hover:text-[var(--bm-accent)] transition-colors cursor-pointer shadow-[0_1px_0_rgba(0,0,0,0.03)]"
                  style={{ animationDelay: `${80 + i * 60}ms` }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, idx) =>
          m.role === "user" ? (
            <div key={m.id} className="flex justify-end bm-rise">
              <div
                className="max-w-[82%] px-3.5 py-2 rounded-2xl rounded-br-md text-[14px] leading-snug text-white shadow-sm"
                style={{ backgroundColor: "var(--bm-accent)" }}
              >
                {m.content}
              </div>
            </div>
          ) : m.error ? (
            <div key={m.id} className="bm-rise rounded-xl bg-[#fff4f2] border border-[#f3cfc8] px-3.5 py-2.5 text-[13px] text-[#8a2c1f]">
              {m.error}
              {idx === messages.length - 1 && lastUserIdx >= 0 && (
                <button
                  type="button"
                  className="ml-2 underline font-semibold cursor-pointer"
                  onClick={() => {
                    const lastUser = messages[lastUserIdx];
                    setMessages((prev) => prev.slice(0, lastUserIdx));
                    void send(lastUser.content);
                  }}
                >
                  Retry
                </button>
              )}
            </div>
          ) : (
            <div key={m.id} className="space-y-2.5 bm-rise">
              <div className="border-l-2 pl-3 py-0.5" style={{ borderColor: "var(--bm-accent)" }}>
                <p className="text-[14px] leading-relaxed text-[#2a2520] whitespace-pre-line">{m.resp?.message || m.content}</p>
                {m.resp?.clarifying_question && m.resp.clarifying_question !== m.resp.message && (
                  <p className="mt-1.5 text-[14px] font-semibold text-[#1f1b17]">{m.resp.clarifying_question}</p>
                )}
              </div>
              {m.resp && m.resp.recommendations.length > 0 && (
                <div className="space-y-2">
                  {m.resp.recommendations.map((rec, i) => {
                    const state = carted[rec.product_id];
                    return (
                      <div key={rec.product_id} className="rounded-2xl bg-white border border-[#e7e1d7] p-2.5 flex gap-3 shadow-[0_6px_18px_-12px_rgba(0,0,0,0.25)]">
                        <button
                          type="button"
                          onClick={() => openProduct(api, rec, i + 1)}
                          className="shrink-0 w-[68px] h-[68px] rounded-xl overflow-hidden bg-[#f3efe8] cursor-pointer"
                          aria-label={`View ${rec.title}`}
                        >
                          {rec.image_url && <img src={rec.image_url} alt="" className="w-full h-full object-cover" loading="lazy" />}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => openProduct(api, rec, i + 1)}
                              className="text-left text-[13px] font-semibold text-[#1f1b17] leading-snug line-clamp-2 hover:underline cursor-pointer"
                            >
                              {rec.title}
                            </button>
                            <span className="text-[13px] font-bold whitespace-nowrap tabular-nums" style={{ color: "var(--bm-accent)" }}>
                              {fmtPrice(rec.currency_symbol || cfg.currency_symbol, rec.price_min, rec.price_max)}
                            </span>
                          </div>
                          {rec.why_it_fits && <p className="text-[12px] text-[#625a50] mt-0.5 line-clamp-2 leading-snug">{rec.why_it_fits}</p>}
                          <div className="flex items-center gap-1.5 mt-2">
                            <button
                              type="button"
                              disabled={!rec.available || state === "adding"}
                              onClick={() => (state === "added" ? goToCheckout(api) : onAdd(rec))}
                              className="text-[12px] font-semibold px-3 py-1.5 rounded-full text-white disabled:opacity-50 cursor-pointer transition-transform active:scale-95"
                              style={{ backgroundColor: state === "added" ? "#1f1b17" : "var(--bm-accent)" }}
                            >
                              {!rec.available ? "Sold out" : state === "adding" ? "Adding…" : state === "added" ? "Added ✓ · Checkout →" : "Add to cart"}
                            </button>
                            <button
                              type="button"
                              onClick={() => openProduct(api, rec, i + 1)}
                              className="text-[12px] font-semibold px-3 py-1.5 rounded-full border border-[#ddd5c9] text-[#2a2520] hover:bg-[#f6f2ec] cursor-pointer"
                            >
                              View
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {m.resp && m.resp.quick_replies.length > 0 && idx === messages.length - 1 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {m.resp.quick_replies.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      disabled={loading}
                      onClick={() => send(qr)}
                      className="text-[12px] px-3 py-1.5 rounded-full border bg-white text-[#3a332c] hover:text-[var(--bm-accent)] hover:border-[var(--bm-accent)] cursor-pointer disabled:opacity-50 border-[#ddd5c9]"
                    >
                      {qr}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        )}

        {loading && (
          <div className="flex items-center gap-2.5 text-[13px] text-[#625a50] bm-rise">
            <span className="flex gap-1" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <span key={i} className="bm-dot w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "var(--bm-accent)", animationDelay: `${i * 140}ms` }} />
              ))}
            </span>
            {slow ? `Waking up the ${expert}… first replies can take ~20s` : "Looking through the catalog…"}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
        className="px-3 pt-3 pb-2 bg-white border-t border-[#ece6dc]"
      >
        <div className="flex items-center gap-2 rounded-full border border-[#ddd5c9] bg-[#fbfaf7] pl-4 pr-1.5 py-1.5 focus-within:border-[var(--bm-accent)] transition-colors">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={cfg.mode === "gift" ? "Who are you shopping for?" : "Ask about parts, specs, compatibility…"}
            className="flex-1 min-w-0 bg-transparent text-[14px] text-[#1f1b17] placeholder:text-[#9a9187] outline-none"
            disabled={loading}
            maxLength={600}
            aria-label="Message"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="w-9 h-9 rounded-full grid place-items-center text-white disabled:opacity-35 cursor-pointer transition-transform active:scale-90"
            style={{ backgroundColor: "var(--bm-accent)" }}
            aria-label="Send"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
