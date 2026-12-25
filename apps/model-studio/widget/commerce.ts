import type { MountApi, RecCard } from "./types";

export function withUtm(url: string, campaign: string, sid: string): string {
  try {
    const u = new URL(url, location.href);
    u.searchParams.set("utm_source", "buildmate");
    u.searchParams.set("utm_medium", "assistant");
    u.searchParams.set("utm_campaign", campaign);
    if (sid && !sid.startsWith("eph-")) u.searchParams.set("bm_sid", sid);
    return u.toString();
  } catch {
    return url;
  }
}

function sameStore(url: string): boolean {
  try {
    const a = new URL(url, location.href).hostname.replace(/^www\./, "");
    return a === location.hostname.replace(/^www\./, "");
  } catch {
    return false;
  }
}

export function openProduct(api: MountApi, rec: Pick<RecCard, "product_id" | "title" | "url">, position: number) {
  const mode = api.cfg.mode;
  api.track("product_click", { product_id: rec.product_id, title: rec.title, position, mode });
  const demo = window.BuildMateDemo;
  if (demo?.openProduct) {
    demo.openProduct(rec.product_id);
    return;
  }
  const url = withUtm(rec.url, mode, api.ids().sid);
  if (sameStore(url)) window.location.href = url;
  else window.open(url, "_blank", "noopener");
}

export type CartResult = "demo" | "cart" | "opened" | "error";

/** Add to cart: demo storefront hook, Shopify AJAX cart on the store's own domain, else open the product page. */
export async function addToCart(api: MountApi, rec: RecCard): Promise<CartResult> {
  const props = { product_id: rec.product_id, title: rec.title, value: rec.price_min, source: "widget", mode: api.cfg.mode };
  const demo = window.BuildMateDemo;
  if (demo?.addToCart) {
    demo.addToCart(rec.product_id);
    api.track("add_to_cart", props);
    return "demo";
  }
  if (sameStore(rec.url)) {
    try {
      const handle = new URL(rec.url).pathname.split("/products/")[1]?.split(/[/?#]/)[0];
      if (!handle) throw new Error("no handle");
      const p = await fetch(`/products/${handle}.js`).then((r) => r.json());
      const v = (p.variants || []).find((x: { available: boolean }) => x.available) || p.variants?.[0];
      if (!v) throw new Error("no variant");
      const add = await fetch("/cart/add.js", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ items: [{ id: v.id, quantity: 1 }] }),
      });
      if (!add.ok) throw new Error(`cart ${add.status}`);
      const sid = api.ids().sid;
      if (sid && !sid.startsWith("eph-")) {
        await fetch("/cart/update.js", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ attributes: { buildmate_session: sid } }),
        }).catch(() => undefined);
      }
      api.track("add_to_cart", props);
      document.dispatchEvent(new CustomEvent("cart:refresh", { bubbles: true }));
      return "cart";
    } catch {
      openProduct(api, rec, 0);
      return "error";
    }
  }
  openProduct(api, rec, 0);
  return "opened";
}

export function goToCheckout(api: MountApi) {
  api.track("checkout_click", { mode: api.cfg.mode });
  const demo = window.BuildMateDemo;
  if (demo?.checkout) return demo.checkout();
  window.location.href = sameStore(location.href) ? "/checkout" : "/cart";
}

export function fmtPrice(sym: string, min: number, max: number): string {
  const f = (n: number) =>
    sym === "£" ? `£${n.toFixed(2)}` : sym === "$" ? `$${n.toFixed(2)}` : `${sym}${Math.round(n).toLocaleString("en-IN")}`;
  return min === max ? f(min) : `${f(min)}–${f(max)}`;
}
