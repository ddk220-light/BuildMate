import { useEffect, useSyncExternalStore, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import css from "./widget.css?inline";
import { ClassicChat } from "./ClassicChat";
import { toShadowCss } from "./shadowCss";
import type { AppHandle, MountApi } from "./types";

// Gift stores render the Gift Builder (src/gift/GiftBuilder.tsx, owned by the Gift Builder sub-agent).
// import.meta.glob resolves to {} when the file doesn't exist yet, so the widget falls back to classic chat.
interface GiftBuilderProps {
  apiBase: string;
  slug: string;
  storeMeta: { name: string; currency_symbol: string; accent: string };
  ctx?: { site_key?: string; bm_sid?: string; bm_vid?: string; page_url?: string; source?: string };
  onEvent?: (e: { type: string; props?: Record<string, unknown> }) => void;
  compact?: boolean;
}
const giftModules = import.meta.glob("../src/gift/GiftBuilder.tsx", { eager: true }) as Record<
  string,
  { default?: ComponentType<GiftBuilderProps> }
>;
const GiftBuilder: ComponentType<GiftBuilderProps> | null = Object.values(giftModules)[0]?.default ?? null;
export const HAS_GIFT_BUILDER = Boolean(GiftBuilder);

const GIFT_EVENT_MAP: Record<string, string> = { intake: "gift_intake", react: "gift_react", choose: "gift_choose" };

// Tiny external store so the loader can open/close before React has rendered.
let isOpen = false;
const listeners = new Set<() => void>();
function setOpen(v: boolean) {
  isOpen = v;
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function Panel({ api }: { api: MountApi }) {
  const open = useSyncExternalStore(subscribe, () => isOpen);
  const { cfg } = api;
  const gift = cfg.mode === "gift" && GiftBuilder;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    setOpen(false);
    api.onClose();
  }

  if (!open) return null;
  const side = api.position === "left" ? "sm:left-4" : "sm:right-4";

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={`${cfg.name} ${cfg.mode === "gift" ? "gift finder" : "product expert"}`}
      className={`bm-root bm-panel-in fixed inset-0 sm:inset-auto sm:top-4 sm:bottom-4 ${side} sm:w-[410px] z-[2147483001] flex flex-col bg-white sm:rounded-[22px] overflow-hidden shadow-[0_30px_80px_-20px_rgba(20,16,12,0.45),0_0_0_1px_rgba(20,16,12,0.06)]`}
      style={{ ["--bm-accent" as string]: api.accent, ["--bm-font" as string]: api.font }}
    >
      <header className="relative shrink-0 px-4 pt-4 pb-3 bg-white">
        <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: "var(--bm-accent)" }} />
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--bm-accent)" }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "var(--bm-accent)" }} />
              {cfg.mode === "gift" ? "Gift finder" : "Product expert"}
            </div>
            <h2 className="mt-0.5 text-[19px] font-bold leading-tight text-[#1f1b17] truncate">{cfg.name}</h2>
          </div>
          <button
            type="button"
            onClick={close}
            className="shrink-0 w-9 h-9 rounded-full grid place-items-center text-[#4a433c] bg-[#f4f0ea] hover:bg-[#ebe5dc] cursor-pointer transition-colors"
            aria-label="Close assistant"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </header>

      <div className="flex flex-col flex-1 min-h-0 border-t border-[#ece6dc]">
        {gift && GiftBuilder ? (
          <div className="flex-1 min-h-0 overflow-y-auto bm-scroll">
            <GiftBuilder
              apiBase={api.base}
              slug={cfg.slug}
              storeMeta={{ name: cfg.name, currency_symbol: cfg.currency_symbol, accent: api.accent }}
              ctx={api.ctx()}
              compact
              onEvent={(e) => {
                if (!e || !e.type) return;
                const type = GIFT_EVENT_MAP[e.type] || e.type;
                if (type === "checkout_click" && window.BuildMateDemo?.checkout) {
                  api.track(type, { mode: "gift", ...(e.props || {}) });
                  window.BuildMateDemo.checkout();
                  return;
                }
                api.track(type, { mode: "gift", ...(e.props || {}) });
              }}
            />
          </div>
        ) : (
          <ClassicChat api={api} active={open} />
        )}
      </div>

      <footer className="shrink-0 px-4 pb-2.5 pt-1 bg-white flex items-center justify-between gap-2 text-[11px] text-[#8a8177]">
        <span className="flex items-center gap-1.5">
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
          </svg>
          {cfg.privacy_notice}
        </span>
        <span className="font-semibold tracking-wide text-[#b3aaa0]">BuildMate</span>
      </footer>
    </div>
  );
}

function mount(api: MountApi): AppHandle {
  const host = document.createElement("buildmate-assistant");
  host.setAttribute("style", "all:initial;position:fixed;top:0;left:0;width:0;height:0;z-index:2147483001;");
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = toShadowCss(css);
  shadow.appendChild(style);
  const el = document.createElement("div");
  shadow.appendChild(el);
  createRoot(el).render(<Panel api={api} />);
  return {
    open: () => setOpen(true),
    close: () => setOpen(false),
  };
}

window.__BuildMateApp = { mount };
