import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// Demo storefront: a mock shop built from the store's real catalog, with the BuildMate widget installed exactly
// like a merchant would (a <script src="/widget.js" data-store data-key> tag). It never imports widget internals;
// it only talks to the public window.BuildMate API and exposes window.BuildMateDemo hooks for the widget.

interface StoreCfg {
  slug: string;
  name: string;
  domain: string;
  vertical: "gifts" | "electronics";
  accent: string;
  currency: string;
  currency_symbol: string;
  tagline: string;
  site_key?: string;
}

interface Product {
  product_id: string;
  title: string;
  url: string;
  price_min: number;
  price_max: number;
  available: boolean;
  image_url: string | null;
  description_text: string;
  options: { name: string; values: string[] }[];
  enriched: Record<string, any>;
}

interface CartLine {
  product_id: string;
  title: string;
  price: number;
  image_url: string | null;
  qty: number;
}

type View =
  | { name: "home" }
  | { name: "product"; id: string }
  | { name: "checkout" }
  | { name: "thanks"; order: string };

interface BuildMateApi {
  open: () => void;
  close: () => void;
  track: (type: string, props?: Record<string, unknown>) => void;
  setConsent: (v: boolean) => void;
  flush?: () => void;
  state?: () => { consent: boolean | null; variant: string; enabled: boolean; ids: { sid: string; vid: string } | null };
}

declare global {
  interface Window {
    BuildMate?: BuildMateApi;
    BuildMateDemo?: { addToCart?: (id: string) => void; openProduct?: (id: string) => void; checkout?: () => void };
  }
}

const DEMO_STORES = ["zocivoci", "lemonade", "confetti", "robocraze", "pimoroni"] as const;
const slug = (location.pathname.split("/").filter(Boolean)[1] || new URLSearchParams(location.search).get("store") || "zocivoci").toLowerCase();
const isTestMode = /[?&]bm_test=1/.test(location.search);
const CART_KEY = `bm_demo_cart_${slug}`;
const CONSENT_KEY = "bm_demo_consent";

const pending: ((b: BuildMateApi) => void)[] = [];
function bm(fn: (b: BuildMateApi) => void) {
  if (window.BuildMate) fn(window.BuildMate);
  else pending.push(fn);
}
let scriptInjected = false;
function installWidget(siteKey: string) {
  if (scriptInjected) return;
  scriptInjected = true;
  // Exactly what a merchant pastes before </body> (plus data-consent because this demo has its own cookie banner).
  const s = document.createElement("script");
  s.src = "/widget.js";
  s.async = true;
  s.dataset.store = slug;
  s.dataset.key = siteKey;
  s.dataset.consent = "required";
  s.onload = () => {
    while (pending.length && window.BuildMate) pending.shift()!(window.BuildMate);
  };
  document.body.appendChild(s);
}

function parseView(): View {
  const p = new URLSearchParams(location.search);
  const v = p.get("view");
  if (v === "product" && p.get("id")) return { name: "product", id: p.get("id")! };
  if (v === "checkout") return { name: "checkout" };
  if (v === "thanks" && p.get("order")) return { name: "thanks", order: p.get("order")! };
  return { name: "home" };
}

function viewUrl(v: View): string {
  const p = new URLSearchParams(location.search);
  ["view", "id", "order"].forEach((k) => p.delete(k));
  if (v.name === "product") {
    p.set("view", "product");
    p.set("id", v.id);
  } else if (v.name === "checkout") p.set("view", "checkout");
  else if (v.name === "thanks") {
    p.set("view", "thanks");
    p.set("order", v.order);
  }
  const qs = p.toString();
  return `${location.pathname}${qs ? `?${qs}` : ""}`;
}

function loadCart(): CartLine[] {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function DemoStore() {
  const [cfg, setCfg] = useState<StoreCfg | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [extra, setExtra] = useState<Record<string, Product>>({});
  const [query, setQuery] = useState("");
  const [view, setView] = useState<View>(parseView);
  const [cart, setCart] = useState<CartLine[]>(loadCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [consent, setConsentState] = useState<string | null>(() => {
    const forced = new URLSearchParams(location.search).get("consent");
    if (forced === "granted" || forced === "denied") return forced;
    return localStorage.getItem(CONSENT_KEY);
  });
  const [toast, setToast] = useState<string | null>(null);
  const firstView = useRef(true);

  const sym = cfg?.currency_symbol || "₹";
  const money = useCallback(
    (n: number) => (sym === "£" ? `£${n.toFixed(2)}` : `${sym}${Math.round(n).toLocaleString("en-IN")}`),
    [sym]
  );

  // Store config (public widget endpoint) + catalog
  useEffect(() => {
    fetch(`/api/widget/config/${slug}?demo=1`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`Store "${slug}" not found`))))
      .then((c: StoreCfg) => {
        setCfg(c);
        document.title = `${c.name} — Demo storefront`;
        document.body.classList.add(c.vertical === "gifts" ? "d-gifts" : "d-electronics");
        document.documentElement.style.setProperty("--d-accent", c.accent);
        if (c.site_key) installWidget(c.site_key);
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => {
      fetch(`/api/studio/stores/${slug}/catalog?pageSize=48&page=1${query ? `&q=${encodeURIComponent(query)}` : ""}`)
        .then((r) => r.json())
        .then((j) => setProducts(j.items || []))
        .catch(() => setProducts([]));
    }, query ? 250 : 0);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  // Consent banner -> BuildMate.setConsent (the widget stays usable either way)
  useEffect(() => {
    if (consent === "granted" || consent === "denied") bm((b) => b.setConsent(consent === "granted"));
  }, [consent]);

  const findProduct = useCallback(
    (id: string) => products.find((p) => p.product_id === id) || extra[id],
    [products, extra]
  );

  const ensureProduct = useCallback(
    async (id: string): Promise<Product | undefined> => {
      const hit = findProduct(id);
      if (hit) return hit;
      const j = await fetch(`/api/studio/stores/${slug}/catalog?pageSize=10&q=${encodeURIComponent(id)}`).then((r) => r.json());
      const p = (j.items || []).find((x: Product) => x.product_id === id);
      if (p) setExtra((e) => ({ ...e, [id]: p }));
      return p;
    },
    [findProduct]
  );

  const navigate = useCallback((v: View) => {
    history.pushState(null, "", viewUrl(v));
    setView(v);
    setCartOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const onPop = () => setView(parseView());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // SPA page views (the loader auto-tracks the first page view on load)
  useEffect(() => {
    if (firstView.current) {
      firstView.current = false;
      return;
    }
    bm((b) => b.track("page_view", { url: location.href, path: location.pathname + location.search, title: document.title }));
  }, [view]);

  const addLine = useCallback(
    async (id: string, opts: { track: boolean }) => {
      const p = await ensureProduct(id);
      if (!p) return;
      setCart((c) => {
        const ex = c.find((l) => l.product_id === id);
        if (ex) return c.map((l) => (l.product_id === id ? { ...l, qty: l.qty + 1 } : l));
        return [...c, { product_id: id, title: p.title, price: p.price_min, image_url: p.image_url, qty: 1 }];
      });
      if (opts.track) bm((b) => b.track("add_to_cart", { product_id: id, title: p.title, value: p.price_min, source: "storefront" }));
      setToast(`Added “${p.title.slice(0, 48)}” to cart`);
      window.setTimeout(() => setToast(null), 2600);
    },
    [ensureProduct]
  );

  // Hooks the widget uses on the demo host instead of the Shopify AJAX cart / real product URLs
  useEffect(() => {
    window.BuildMateDemo = {
      addToCart: (id) => void addLine(id, { track: false }), // the widget tracks its own add_to_cart
      openProduct: (id) => {
        void ensureProduct(id).then(() => navigate({ name: "product", id }));
      },
      checkout: () => navigate({ name: "checkout" }),
    };
  }, [addLine, ensureProduct, navigate]);

  const cartCount = cart.reduce((n, l) => n + l.qty, 0);
  const cartTotal = cart.reduce((n, l) => n + l.qty * l.price, 0);
  const gift = cfg?.vertical === "gifts";

  if (error) {
    return (
      <div className="min-h-screen grid place-items-center p-8 text-center">
        <div>
          <p className="text-lg font-semibold">{error}</p>
          <p className="text-sm text-black/60 mt-1">Try /demo/zocivoci, /demo/lemonade, /demo/confetti, /demo/robocraze or /demo/pimoroni.</p>
        </div>
      </div>
    );
  }
  if (!cfg) return <div className="min-h-screen grid place-items-center text-sm text-black/50">Loading storefront…</div>;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Demo disclaimer */}
      <div className="bg-[#1c1915] text-white text-[12px] px-4 py-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
        <a href="/" className="text-white/75 hover:text-white underline-offset-2 hover:underline font-medium">
          ← Studio
        </a>
        <span className="font-semibold tracking-wide uppercase text-[11px] px-2 py-0.5 rounded bg-white/15">Demo storefront — not the real store</span>
        {isTestMode && (
          <span className="font-semibold tracking-wide uppercase text-[10px] px-2 py-0.5 rounded bg-amber-400 text-[#1c1915]">
            Test session
          </span>
        )}
        <span className="text-white/75">
          Built from the real {cfg.domain} catalog to test the BuildMate install. Orders are simulated; nothing is charged or shipped.
        </span>
        <label className="inline-flex items-center gap-1.5 text-white/70 text-[11px]">
          <span>Store:</span>
          <select
            aria-label="Switch demo store"
            value={slug}
            onChange={(e) => {
              const next = e.target.value;
              location.href = `/demo/${next}${isTestMode ? "?bm_test=1" : ""}`;
            }}
            className="bg-white/10 border border-white/20 rounded px-2 py-0.5 text-white text-[11px] cursor-pointer"
          >
            {DEMO_STORES.map((s) => (
              <option key={s} value={s} className="text-[#1c1915]">
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 bg-[var(--d-paper)]/95 backdrop-blur border-b border-black/10">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center gap-5">
          <button type="button" onClick={() => navigate({ name: "home" })} className="flex items-center gap-2.5 cursor-pointer">
            <span className="w-8 h-8 rounded-full grid place-items-center text-white text-sm font-bold" style={{ backgroundColor: cfg.accent }}>
              {cfg.name.slice(0, 1)}
            </span>
            <span className="d-display text-xl sm:text-2xl leading-none">{cfg.name}</span>
          </button>
          <nav className="hidden md:flex items-center gap-5 text-sm text-black/70">
            <button type="button" className="hover:text-black cursor-pointer" onClick={() => navigate({ name: "home" })}>
              Shop all
            </button>
            <span>{gift ? "Occasions" : "Components"}</span>
            <span>{gift ? "Personalised" : "Kits"}</span>
          </nav>
          <div className="flex-1" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (view.name !== "home") navigate({ name: "home" });
            }}
            placeholder="Search products"
            className="hidden sm:block w-56 text-sm px-3.5 py-2 rounded-full border border-black/15 bg-white focus:outline-none focus:border-black/50"
          />
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative px-3.5 py-2 rounded-full border border-black/15 bg-white text-sm font-semibold cursor-pointer hover:border-black/40"
          >
            Cart
            {cartCount > 0 && (
              <span className="ml-2 inline-grid place-items-center min-w-5 h-5 px-1 rounded-full text-[11px] text-white" style={{ backgroundColor: cfg.accent }}>
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="flex-1">
        {view.name === "home" && (
          <>
            <section className="d-grain border-b border-black/10">
              <div className="max-w-6xl mx-auto px-5 py-12 sm:py-16 grid sm:grid-cols-[1.4fr_1fr] gap-8 items-end d-fade">
                <div>
                  <p className="d-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: cfg.accent }}>
                    {gift ? "Gifts, made personal" : "Parts for makers"}
                  </p>
                  <h1 className="d-display text-4xl sm:text-6xl leading-[1.02] mt-3">{cfg.tagline}</h1>
                </div>
                <div className="sm:justify-self-end max-w-sm">
                  <p className="text-sm text-black/65 leading-relaxed">
                    {gift
                      ? "Not sure what to pick? Tap “Find the perfect gift” and our assistant will shortlist ideas in seconds."
                      : "Stuck on a part or a spec? Tap “Ask our product expert” for answers grounded in this catalog."}
                  </p>
                  <button
                    type="button"
                    onClick={() => bm((b) => b.open())}
                    className="mt-4 px-5 py-2.5 rounded-full text-white text-sm font-semibold cursor-pointer hover:opacity-90"
                    style={{ backgroundColor: cfg.accent }}
                  >
                    {gift ? "Find the perfect gift" : "Ask our product expert"}
                  </button>
                </div>
              </div>
            </section>
            <section className="max-w-6xl mx-auto px-5 py-10">
              <div className="flex items-baseline justify-between mb-5">
                <h2 className="d-display text-2xl">{query ? `Results for “${query}”` : "Shop all"}</h2>
                <span className="d-mono text-xs text-black/50">{products.length} products</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8">
                {products.map((p, i) => (
                  <button
                    key={p.product_id}
                    type="button"
                    onClick={() => navigate({ name: "product", id: p.product_id })}
                    className="group text-left cursor-pointer d-fade"
                    style={{ animationDelay: `${Math.min(i, 12) * 30}ms` }}
                  >
                    <div className="aspect-square rounded-2xl overflow-hidden bg-white border border-black/5">
                      {p.image_url && (
                        <img src={p.image_url} alt={p.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
                      )}
                    </div>
                    <p className="mt-2.5 text-sm leading-snug line-clamp-2 group-hover:underline">{p.title}</p>
                    <p className="mt-1 text-sm font-semibold d-mono">
                      {money(p.price_min)}
                      {!p.available && <span className="ml-2 text-xs text-black/45 font-normal">Sold out</span>}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        {view.name === "product" && (
          <ProductView id={view.id} ensure={ensureProduct} money={money} accent={cfg.accent} onAdd={(id) => addLine(id, { track: true })} onBack={() => navigate({ name: "home" })} />
        )}

        {view.name === "checkout" && (
          <Checkout
            cart={cart}
            total={cartTotal}
            money={money}
            cfg={cfg}
            onBack={() => navigate({ name: "home" })}
            onPlace={() => {
              const order = `demo-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
              sessionStorage.setItem(`bm_demo_order_${order}`, JSON.stringify({ lines: cart, total: cartTotal }));
              setCart([]);
              navigate({ name: "thanks", order });
            }}
          />
        )}

        {view.name === "thanks" && <ThankYou order={view.order} money={money} cfg={cfg} onHome={() => navigate({ name: "home" })} />}
      </main>

      <footer className="border-t border-black/10 py-8 text-center text-xs text-black/50">
        Demo storefront for <span className="font-semibold">{cfg.name}</span> · real store at {cfg.domain} · powered by BuildMate
      </footer>

      {/* Cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/30" onClick={() => setCartOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl flex flex-col d-fade">
            <div className="px-5 h-16 flex items-center justify-between border-b border-black/10">
              <h3 className="d-display text-xl">Your cart</h3>
              <button type="button" onClick={() => setCartOpen(false)} className="text-sm text-black/60 hover:text-black cursor-pointer">
                Close
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 && <p className="text-sm text-black/55">Your cart is empty.</p>}
              {cart.map((l) => (
                <div key={l.product_id} className="flex gap-3">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-black/5 shrink-0">{l.image_url && <img src={l.image_url} alt="" className="w-full h-full object-cover" />}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm leading-snug line-clamp-2">{l.title}</p>
                    <div className="mt-1 flex items-center gap-2 text-xs">
                      <button type="button" className="w-6 h-6 rounded border border-black/15 cursor-pointer" onClick={() => setCart((c) => c.flatMap((x) => (x.product_id === l.product_id ? (x.qty > 1 ? [{ ...x, qty: x.qty - 1 }] : []) : [x])))}>
                        −
                      </button>
                      <span className="d-mono">{l.qty}</span>
                      <button type="button" className="w-6 h-6 rounded border border-black/15 cursor-pointer" onClick={() => setCart((c) => c.map((x) => (x.product_id === l.product_id ? { ...x, qty: x.qty + 1 } : x)))}>
                        +
                      </button>
                    </div>
                  </div>
                  <span className="text-sm font-semibold d-mono">{money(l.price * l.qty)}</span>
                </div>
              ))}
            </div>
            <div className="p-5 border-t border-black/10">
              <div className="flex justify-between text-sm font-semibold mb-3">
                <span>Subtotal</span>
                <span className="d-mono">{money(cartTotal)}</span>
              </div>
              <button
                type="button"
                disabled={!cart.length}
                onClick={() => navigate({ name: "checkout" })}
                className="w-full py-3 rounded-full text-white font-semibold disabled:opacity-40 cursor-pointer"
                style={{ backgroundColor: cfg.accent }}
              >
                Checkout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Cookie / consent banner (demo CMP) */}
      {!consent && (
        <div className="fixed left-4 bottom-4 z-50 max-w-sm bg-white rounded-2xl shadow-2xl border border-black/10 p-4 d-fade">
          <p className="text-sm font-semibold">Cookies & analytics</p>
          <p className="text-xs text-black/60 mt-1 leading-relaxed">
            This demo store asks for analytics consent, like a real store would. Declining keeps the assistant working but sends no tracking events.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className="px-3.5 py-1.5 rounded-full text-white text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: cfg.accent }}
              onClick={() => {
                localStorage.setItem(CONSENT_KEY, "granted");
                setConsentState("granted");
              }}
            >
              Accept analytics
            </button>
            <button
              type="button"
              className="px-3.5 py-1.5 rounded-full border border-black/15 text-xs font-semibold cursor-pointer"
              onClick={() => {
                localStorage.setItem(CONSENT_KEY, "denied");
                setConsentState("denied");
              }}
            >
              Decline
            </button>
          </div>
        </div>
      )}
      {consent && (
        <button
          type="button"
          className="fixed left-4 bottom-4 z-30 text-[11px] px-2.5 py-1 rounded-full bg-white/90 border border-black/10 text-black/55 hover:text-black cursor-pointer"
          onClick={() => {
            localStorage.removeItem(CONSENT_KEY);
            setConsentState(null);
          }}
          title="Change cookie preferences"
        >
          Cookies: {consent}
        </button>
      )}

      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#1c1915] text-white text-xs font-semibold shadow-xl d-fade">{toast}</div>
      )}
    </div>
  );
}

function ProductView({
  id,
  ensure,
  money,
  accent,
  onAdd,
  onBack,
}: {
  id: string;
  ensure: (id: string) => Promise<Product | undefined>;
  money: (n: number) => string;
  accent: string;
  onAdd: (id: string) => void;
  onBack: () => void;
}) {
  const [p, setP] = useState<Product | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    ensure(id).then((x) => {
      if (!live) return;
      setP(x || null);
      if (x) bm((b) => b.track("product_view", { product_id: x.product_id, title: x.title, value: x.price_min, source: "storefront" }));
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  const desc = useMemo(() => (p?.description_text || "").replace(/\s+/g, " ").trim().slice(0, 700), [p]);
  if (p === undefined) return <div className="max-w-6xl mx-auto px-5 py-16 text-sm text-black/50">Loading product…</div>;
  if (p === null) return <div className="max-w-6xl mx-auto px-5 py-16 text-sm">Product not found.</div>;
  const opts = (p.options || []).filter((o) => o.name !== "Title");
  return (
    <section className="max-w-6xl mx-auto px-5 py-8 d-fade">
      <button type="button" onClick={onBack} className="text-sm text-black/60 hover:text-black cursor-pointer">
        ← Back to shop
      </button>
      <div className="mt-5 grid md:grid-cols-2 gap-10">
        <div className="aspect-square rounded-3xl overflow-hidden bg-white border border-black/5">
          {p.image_url && <img src={p.image_url} alt={p.title} className="w-full h-full object-cover" />}
        </div>
        <div>
          <p className="d-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: accent }}>
            {p.enriched?.product_kind || "Product"}
          </p>
          <h1 className="d-display text-3xl sm:text-4xl leading-tight mt-2">{p.title}</h1>
          <p className="mt-3 text-2xl font-semibold d-mono">
            {money(p.price_min)}
            {p.price_max > p.price_min && <span className="text-base text-black/50"> – {money(p.price_max)}</span>}
          </p>
          {opts.length > 0 && (
            <div className="mt-5 space-y-3">
              {opts.slice(0, 2).map((o) => (
                <div key={o.name}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-black/55">{o.name}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {o.values.slice(0, 6).map((v, i) => (
                      <span key={v} className={`text-xs px-3 py-1.5 rounded-full border ${i === 0 ? "border-black" : "border-black/15"}`}>
                        {v}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!p.available}
              onClick={() => onAdd(p.product_id)}
              className="px-6 py-3 rounded-full text-white font-semibold disabled:opacity-40 cursor-pointer hover:opacity-90"
              style={{ backgroundColor: accent }}
            >
              {p.available ? "Add to cart" : "Sold out"}
            </button>
            <button type="button" onClick={() => bm((b) => b.open())} className="px-5 py-3 rounded-full border border-black/20 font-semibold text-sm cursor-pointer hover:border-black/50">
              Ask the assistant about this
            </button>
          </div>
          {desc && <p className="mt-6 text-sm leading-relaxed text-black/70">{desc}</p>}
          <p className="mt-4 text-xs text-black/45 d-mono">product id {p.product_id}</p>
        </div>
      </div>
    </section>
  );
}

function Checkout({
  cart,
  total,
  money,
  cfg,
  onBack,
  onPlace,
}: {
  cart: CartLine[];
  total: number;
  money: (n: number) => string;
  cfg: StoreCfg;
  onBack: () => void;
  onPlace: () => void;
}) {
  const started = useRef(false);
  useEffect(() => {
    if (started.current || !cart.length) return;
    started.current = true;
    bm((b) => b.track("checkout_started", { value: total, currency: cfg.currency, product_ids: cart.map((l) => l.product_id), source: "storefront" }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <section className="max-w-3xl mx-auto px-5 py-10 d-fade">
      <button type="button" onClick={onBack} className="text-sm text-black/60 hover:text-black cursor-pointer">
        ← Continue shopping
      </button>
      <h1 className="d-display text-3xl mt-4">Checkout</h1>
      <p className="text-sm text-black/55 mt-1">Simulated checkout — no personal details are collected and no payment is taken.</p>
      <div className="mt-6 rounded-2xl bg-white border border-black/10 divide-y divide-black/5">
        {cart.length === 0 && <p className="p-5 text-sm text-black/55">Your cart is empty.</p>}
        {cart.map((l) => (
          <div key={l.product_id} className="p-4 flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg overflow-hidden bg-black/5 shrink-0">{l.image_url && <img src={l.image_url} alt="" className="w-full h-full object-cover" />}</div>
            <p className="flex-1 text-sm line-clamp-2">
              {l.title} <span className="text-black/45">× {l.qty}</span>
            </p>
            <span className="text-sm font-semibold d-mono">{money(l.price * l.qty)}</span>
          </div>
        ))}
        <div className="p-4 flex justify-between font-semibold">
          <span>Total</span>
          <span className="d-mono">{money(total)}</span>
        </div>
      </div>
      <button
        type="button"
        disabled={!cart.length}
        onClick={onPlace}
        className="mt-6 w-full py-3.5 rounded-full text-white font-semibold disabled:opacity-40 cursor-pointer hover:opacity-90"
        style={{ backgroundColor: cfg.accent }}
      >
        Place demo order
      </button>
    </section>
  );
}

function ThankYou({ order, money, cfg, onHome }: { order: string; money: (n: number) => string; cfg: StoreCfg; onHome: () => void }) {
  const data = useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem(`bm_demo_order_${order}`) || "null") as { lines: CartLine[]; total: number } | null;
    } catch {
      return null;
    }
  }, [order]);
  useEffect(() => {
    if (!data) return;
    const flag = `bm_demo_tracked_${order}`;
    if (sessionStorage.getItem(flag)) return;
    sessionStorage.setItem(flag, "1");
    // The same call a non-Shopify merchant puts on their thank-you page
    bm((b) =>
      b.track("purchase", {
        order_id: order,
        value: data.total,
        currency: cfg.currency,
        product_ids: data.lines.map((l) => l.product_id),
        source: "demo_thankyou",
      })
    );
  }, [data, order, cfg.currency]);
  return (
    <section className="max-w-2xl mx-auto px-5 py-16 text-center d-fade">
      <div className="w-14 h-14 rounded-full mx-auto grid place-items-center text-white text-2xl" style={{ backgroundColor: cfg.accent }}>
        ✓
      </div>
      <h1 className="d-display text-4xl mt-5">Thank you!</h1>
      <p className="text-sm text-black/60 mt-2">
        Demo order <span className="d-mono font-semibold">{order}</span> {data ? `· ${money(data.total)}` : ""}
      </p>
      <p className="text-xs text-black/45 mt-1">The purchase event was sent to BuildMate analytics (if analytics consent was given).</p>
      <button type="button" onClick={onHome} className="mt-8 px-6 py-3 rounded-full border border-black/20 font-semibold text-sm cursor-pointer hover:border-black/50">
        Back to the store
      </button>
    </section>
  );
}
