// Store + locale loading (vertical-agnostic).
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { LoadedStore, LocalePack, Offer, PolicyChunk, StoreManifest, StoreRules } from "./contracts.ts";

export const PKG_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const REPO_ROOT = resolve(PKG_ROOT, "..", "..");
export const STORES_ROOT = join(REPO_ROOT, "research", "commerce-data", "stores");

function readJson<T>(p: string): T {
  return JSON.parse(readFileSync(p, "utf-8").replace(/^\uFEFF/, "")) as T;
}

function resolveData(p: string, storeDir: string): string {
  if (isAbsolute(p)) return p;
  const fromRepo = join(REPO_ROOT, p);
  if (existsSync(fromRepo)) return fromRepo;
  return join(storeDir, p);
}

const storeCache = new Map<string, LoadedStore>();

export function loadStore(slug: string): LoadedStore {
  const cached = storeCache.get(slug);
  if (cached) return cached;
  const dir = join(STORES_ROOT, slug);
  const manifest = readJson<StoreManifest>(join(dir, "manifest.json"));
  const rawOffers = readJson<any[]>(resolveData(manifest.data.offers, dir));
  const offers: Offer[] = rawOffers.map((o) => ({
    product_id: String(o.product_id),
    title: String(o.title || ""),
    url: o.url,
    vendor: o.vendor,
    currency: o.currency || manifest.currency,
    price_min: Number(o.price_min) || 0,
    price_max: Number(o.price_max ?? o.price_min) || 0,
    available: o.available !== false,
    options: (o.options || []).filter((x: any) => x && x.name && x.name !== "Title"),
    tags: o.tags || [],
    image_url: o.image_url ?? null,
    description_text: o.description_text || "",
  }));
  const specsPath = resolveData(manifest.data.specs, dir);
  const specs = existsSync(specsPath) ? readJson<LoadedStore["specs"]>(specsPath) : {};
  const polPath = resolveData(manifest.data.policies, dir);
  const policies = existsSync(polPath) ? readJson<PolicyChunk[]>(polPath) : [];
  let postalTable: LoadedStore["postalTable"] = null;
  if (manifest.fulfillment.postal_table) {
    const pp = resolveData(manifest.fulfillment.postal_table, dir);
    if (existsSync(pp)) postalTable = readJson(pp);
  }
  const rulesPath = manifest.data.rules ? resolveData(manifest.data.rules, dir) : join(dir, "rules.json");
  const rules = existsSync(rulesPath) ? readJson<StoreRules>(rulesPath) : null;
  const store: LoadedStore = {
    manifest,
    offers,
    offersById: new Map(offers.map((o) => [o.product_id, o])),
    specs,
    policies,
    postalTable,
    rules,
  };
  storeCache.set(slug, store);
  return store;
}

export function loadLocale(code: string): LocalePack {
  return readJson<LocalePack>(join(PKG_ROOT, "locales", `${code}.json`));
}
