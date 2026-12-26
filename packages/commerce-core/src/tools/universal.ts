// Universal tools (declared for every store/skill). Vertical-agnostic: they only read
// offers, normalized specs, policy chunks, fulfillment config and session constraints.
import type {
  Json,
  JsonValue,
  LoadedStore,
  Offer,
  ProductSpecs,
  SessionState,
  Tool,
  ToolContext,
  ToolResult,
  ToolWarning,
} from "../contracts.ts";
import { formatMoney, stem, stemSet, tokenize, trimText } from "../text.ts";

const ok = (data: Json, warnings: ToolWarning[] = [], truncated = false): ToolResult => ({ ok: true, data, warnings, truncated });
const fail = (error: string): ToolResult => ({ ok: false, data: {}, warnings: [], error });

const HIDDEN_SPEC_KEYS = new Set(["summary", "export_flags"]);

/** Exported helper: resolve exact ID, case-insensitive ID, or fuzzy product title (>=0.6 stemmed token recall). */
export function resolveOffer(store: LoadedStore, idOrQuery: string): Offer | null {
  const raw = String(idOrQuery || "").trim();
  if (!raw) return null;
  const exact = store.offersById.get(raw);
  if (exact) return exact;
  const low = raw.toLowerCase();
  for (const o of store.offers) {
    if (o.product_id.toLowerCase() === low) return o;
  }
  const qtoks = tokenize(raw).map(stem);
  if (!qtoks.length) return null;
  let best: { o: Offer; recall: number; score: number } | null = null;
  for (const o of store.offers) {
    const tset = stemSet(o.title);
    const matched = qtoks.filter((t) => tset.has(t)).length;
    const recall = matched / qtoks.length;
    if (recall < 0.6) continue;
    const score = textScore(store, o, qtoks);
    if (!best || recall > best.recall || (recall === best.recall && score > best.score)) {
      best = { o, recall, score };
    }
  }
  return best ? best.o : null;
}

function matchingDependency(store: LoadedStore, o: Offer): string | null {
  const rules = store.rules?.dependency_rules || [];
  if (!rules.length) return null;
  const sp = specOf(store, o.product_id);
  const titleLow = o.title.toLowerCase();
  for (const r of rules) {
    let hit = false;
    if (r.when_spec && Object.keys(r.when_spec).length > 0) {
      hit = Object.entries(r.when_spec).every(([k, v]) => sp[k] === v);
    } else if (r.when_title_keywords && r.when_title_keywords.length > 0) {
      hit = r.when_title_keywords.some((kw) => titleLow.includes(kw.toLowerCase()));
    }
    if (hit) return r.requires_label;
  }
  return null;
}

function isUnrequestedAccessory(store: LoadedStore, o: Offer, queryLow: string): boolean {
  const sp = specOf(store, o.product_id);
  if (sp.role === "accessory" || sp.role === "addon" || sp.role === "consumable") {
    const titleLow = o.title.toLowerCase();
    const accWords = store.rules?.accessory_title_keywords || [];
    const askedAcc = accWords.some((kw) => queryLow.includes(kw.toLowerCase()) && titleLow.includes(kw.toLowerCase()));
    return !askedAcc;
  }
  const accWords = store.rules?.accessory_title_keywords || [];
  if (!accWords.length) return false;
  const titleLow = o.title.toLowerCase();
  return accWords.some((kw) => {
    const k = kw.toLowerCase();
    return titleLow.includes(k) && !queryLow.includes(k);
  });
}

function specOf(store: LoadedStore, id: string): ProductSpecs {
  return store.specs[id] || {};
}

function asStrArray(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => String(x)).filter(Boolean);
  if (typeof v === "string" && v.trim()) return [v.trim()];
  return [];
}

function specToText(v: JsonValue): string {
  if (v === null || v === undefined) return "";
  if (Array.isArray(v)) return v.map((x) => specToText(x)).join(", ");
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

/** Destination constraint (country) from session, if any. */
export function destinationOf(session: SessionState): { country: string | null; postal_code: string | null } {
  const c = [...session.constraints].reverse().find((x) => x.type === "destination");
  const v = (c?.value || {}) as any;
  return { country: v.country ? String(v.country).toUpperCase() : null, postal_code: v.postal_code ? String(v.postal_code) : null };
}

export function exportBlocked(store: LoadedStore, id: string, country: string | null): string | null {
  const f = store.manifest.fulfillment;
  if (!country || country === f.ship_from_country.toUpperCase()) return null;
  const intl = f.international;
  if (!intl) return "store has not published international shipping";
  if (!intl.allowed) return "store does not ship internationally";
  if (intl.countries && intl.countries.length && !intl.countries.map((c) => c.toUpperCase()).includes(country) && !intl.countries.includes("*")) {
    return `store does not ship to ${country}`;
  }
  const flags = asStrArray(specOf(store, id).export_flags);
  const blocked = (intl.blocked_flags || []).filter((b) => flags.includes(b));
  return blocked.length ? `cannot ship ${blocked.join(", ")} items internationally` : null;
}

function keySpecs(store: LoadedStore, id: string, max = 6): Json {
  const s = specOf(store, id);
  const out: Json = {};
  let n = 0;
  for (const [k, v] of Object.entries(s)) {
    if (HIDDEN_SPEC_KEYS.has(k) || v === null || v === "" || (Array.isArray(v) && v.length === 0)) continue;
    out[k] = Array.isArray(v) ? (v as JsonValue[]).slice(0, 4) : v;
    if (++n >= max) break;
  }
  return out;
}

function optionSummary(o: Offer, maxVals = 5): Json[] {
  return o.options.slice(0, 3).map((op) => ({ name: op.name, values: op.values.slice(0, maxVals) }));
}

function compactItem(store: LoadedStore, o: Offer): Json {
  const s = specOf(store, o.product_id);
  const item: Json = {
    id: o.product_id,
    title: trimText(o.title, 80),
    price: o.price_min,
  };
  if (o.price_max > o.price_min) item.price_max = o.price_max;
  if (s.summary) item.summary = trimText(String(s.summary), 110);
  const ks = keySpecs(store, o.product_id);
  if (Object.keys(ks).length) item.specs = ks;
  const opts = optionSummary(o);
  if (opts.length) item.options = opts;
  const reqBase = matchingDependency(store, o);
  if (reqBase) item.requires_base = reqBase;
  return item;
}

// ---------------- filters ----------------
interface Filter {
  attr: string;
  op: "=" | "!=" | ">=" | "<=";
  value: string;
}

function parseFilter(raw: string): Filter | null {
  const m = String(raw).match(/^\s*([A-Za-z0-9_.\-]+)\s*(!=|>=|<=|=|:)\s*(.+?)\s*$/);
  if (!m) return null;
  return { attr: m[1], op: (m[2] === ":" ? "=" : m[2]) as Filter["op"], value: m[3] };
}

/** +1 match, -1 contradiction, 0 unknown */
function evalFilter(spec: ProductSpecs, f: Filter): number {
  const v = spec[f.attr];
  if (v === undefined || v === null || v === "") return 0;
  const want = f.value.toLowerCase();
  if (f.op === ">=" || f.op === "<=") {
    const n = Number(Array.isArray(v) ? v[0] : v);
    const w = Number(want);
    if (!Number.isFinite(n) || !Number.isFinite(w)) return 0;
    return (f.op === ">=" ? n >= w : n <= w) ? 1 : -1;
  }
  let match: boolean;
  if (typeof v === "boolean") match = String(v) === want || (want === "yes" && v) || (want === "no" && !v);
  else if (typeof v === "number") match = Number(want) === v;
  else if (Array.isArray(v)) match = v.some((x) => String(x).toLowerCase() === want || String(x).toLowerCase().includes(want));
  else match = String(v).toLowerCase() === want || String(v).toLowerCase().includes(want);
  return f.op === "=" ? (match ? 1 : -1) : match ? -1 : 1;
}

function matchesKeyword(store: LoadedStore, o: Offer, kw: string): boolean {
  const k = stem(kw.toLowerCase().trim());
  if (!k) return false;
  const s = specOf(store, o.product_id);
  const hay = stemSet(`${o.title} ${o.tags.join(" ")} ${specToText(s.summary ?? "")} ${Object.values(s).map(specToText).join(" ")}`);
  const parts = k.split(/\s+/).map(stem);
  return parts.every((p) => hay.has(p));
}

function textScore(store: LoadedStore, o: Offer, qtoks: string[]): number {
  if (qtoks.length === 0) return 0.1;
  const s = specOf(store, o.product_id);
  const title = stemSet(o.title);
  const tags = stemSet(o.tags.join(" "));
  const specTxt = stemSet(Object.entries(s).map(([k, v]) => `${k.replace(/_/g, " ")} ${specToText(v)}`).join(" "));
  const desc = stemSet((o.description_text || "").slice(0, 600));
  let sc = 0;
  for (const t of qtoks) {
    if (title.has(t)) sc += 3;
    else if (tags.has(t)) sc += 2;
    else if (specTxt.has(t)) sc += 1.5;
    else if (desc.has(t)) sc += 0.7;
  }
  return sc / qtoks.length;
}

export const searchCatalog: Tool = {
  declaration: {
    name: "search_catalog",
    version: "1.1",
    skill_tags: ["universal"],
    description:
      "WHEN TO CALL: Always search before naming or pitching products. Returns in-stock items (primary items ranked ahead of unrequested accessories), query_coverage showing matched vs. missing terms, and sold_out_matches when an asked variant is unavailable. Use filters on spec attributes (e.g. 'color=blue', 'size<=10') and exclude rejected keywords.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "What to look for, in the catalog's language (English)." },
        max_price: { type: "number", description: "Budget ceiling in store currency." },
        min_price: { type: "number", description: "Price floor in store currency." },
        filters: { type: "array", items: { type: "string" }, description: "Spec filters like 'attr=value', 'attr!=value', 'attr>=n', 'attr<=n'." },
        exclude: { type: "array", items: { type: "string" }, description: "Keywords/kinds to exclude (e.g. things the shopper does not want)." },
        group_by: { type: "string", description: "Optional spec attribute to group results by (for exploring directions)." },
        limit: { type: "integer", description: "Max items (default 8, max 12)." },
      },
      required: ["query"],
    },
  },
  run(args: Json, ctx: ToolContext): ToolResult {
    const { store, session } = ctx;
    const query = String(args.query || "");
    const queryLow = query.toLowerCase();
    const rawQtoks = tokenize(query).map(stem);
    const qtoks = [...new Set(rawQtoks)];
    const synMap = store.rules?.search_synonyms || {};
    const synToks: string[] = [];
    for (const [k, vals] of Object.entries(synMap)) {
      if (qtoks.includes(stem(k))) {
        for (const v of vals || []) {
          for (const st of tokenize(String(v)).map(stem)) {
            if (!qtoks.includes(st) && !synToks.includes(st)) synToks.push(st);
          }
        }
      }
    }
    const maxP = typeof args.max_price === "number" && args.max_price > 0 ? args.max_price : null;
    const minP = typeof args.min_price === "number" && args.min_price > 0 ? args.min_price : null;
    const filters = asStrArray(args.filters).map(parseFilter).filter((f): f is Filter => !!f);
    const exclude = asStrArray(args.exclude);
    const limit = Math.max(1, Math.min(12, Number(args.limit) || 8));
    const dest = destinationOf(session);
    const rejected = new Set(session.rejected);
    const liked = new Set(session.liked);

    let exportExcluded = 0;
    const scored: { o: Offer; sc: number; cov: number; acc: boolean; over: boolean }[] = [];
    const soldOutScored: { o: Offer; sc: number; matched: Set<string> }[] = [];
    const matchedInStock = new Set<string>();
    const offerTokenSet = (o: Offer) => {
      const s = specOf(store, o.product_id);
      return stemSet(`${o.title} ${o.tags.join(" ")} ${Object.entries(s).filter(([k]) => !HIDDEN_SPEC_KEYS.has(k)).map(([k, v]) => `${k.replace(/_/g, " ")} ${specToText(v)}`).join(" ")}`);
    };
    const offerTitleTokenSet = (o: Offer) => stemSet(o.title);

    for (const o of store.offers) {
      if (rejected.has(o.product_id)) continue;
      if (exclude.some((kw) => matchesKeyword(store, o, kw))) continue;
      const spec = specOf(store, o.product_id);
      let fScore = 0;
      let contradicted = false;
      for (const f of filters) {
        const r = evalFilter(spec, f);
        if (r < 0) {
          contradicted = true;
          break;
        }
        fScore += r > 0 ? 1.5 : -0.4;
      }
      if (contradicted) continue;
      const baseSc = textScore(store, o, qtoks);
      const synSc = synToks.length ? textScore(store, o, synToks) * 0.45 : 0;
      const relSc = baseSc + synSc + fScore;
      const tset = qtoks.length ? offerTokenSet(o) : null;
      const titleSet = qtoks.length ? offerTitleTokenSet(o) : null;
      const hitToks = qtoks.filter((t) => tset && tset.has(t));
      const titleHitToks = qtoks.filter((t) => titleSet && titleSet.has(t));
      const cov = qtoks.length ? hitToks.length / qtoks.length : 1;

      if (!o.available) {
        if (qtoks.length > 0 && relSc >= 1.2) soldOutScored.push({ o, sc: relSc, matched: new Set(titleHitToks.length ? titleHitToks : hitToks) });
        continue;
      }
      if (exportBlocked(store, o.product_id, dest.country)) {
        exportExcluded++;
        continue;
      }
      if (minP !== null && o.price_min < minP) continue;
      let over = false;
      if (maxP !== null && o.price_min > maxP) {
        if (o.price_min > maxP * 1.25) continue;
        over = true;
      }
      let sc = relSc;
      if (liked.has(o.product_id)) sc += 1;
      if (qtoks.length > 0 && sc <= 0.05 && filters.length === 0) continue;
      if (!over) {
        if (qtoks.length <= 1 || titleHitToks.length >= 2) {
          for (const ht of titleHitToks) matchedInStock.add(ht);
        }
      }
      scored.push({ o, sc, cov, acc: isUnrequestedAccessory(store, o, queryLow), over });
    }

    // Sort: (1) relevance + coverage, (2) primary ahead of unrequested accessory when within 0.6, (3) fair lower price
    scored.sort((a, b) => {
      const sDiff = b.sc + b.cov * 0.5 - (a.sc + a.cov * 0.5);
      if (Math.abs(sDiff) > 0.6) return sDiff;
      if (a.acc !== b.acc) return a.acc ? 1 : -1;
      if (Math.abs(b.sc - a.sc) > 0.08) return b.sc - a.sc;
      return a.o.price_min - b.o.price_min;
    });

    const inBudget = scored.filter((x) => !x.over);
    const near = scored.filter((x) => x.over).slice(0, 3);
    const items = inBudget.slice(0, limit).map((x) => compactItem(store, x.o));

    // Query coverage diff: matched vs. missing terms
    const matchedTerms = qtoks.filter((t) => matchedInStock.has(t));
    const missingTerms = qtoks.filter((t) => !matchedInStock.has(t) && t.length >= 3);

    // Suppress noisy SOLD_OUT_MATCHES when exact in-stock items already satisfy the query
    const bestInStockSc = inBudget.length ? Math.max(...inBudget.map((x) => x.sc)) : 0;
    const filteredSoldOut = soldOutScored.filter((x) => {
      if (inBudget.length === 0) return true;
      if (missingTerms.some((mt) => x.matched.has(mt))) return true;
      if (x.sc > bestInStockSc + 0.35) return true;
      return false;
    });
    filteredSoldOut.sort((a, b) => b.sc - a.sc);
    const soldOutTop = filteredSoldOut.slice(0, 5);

    const data: Json = { items, total_matches: inBudget.length };
    if (missingTerms.length > 0 && qtoks.length > 0) {
      data.query_coverage = { matched_terms: matchedTerms, missing_terms: missingTerms };
    }
    if (near.length) data.near_budget = near.map((x) => ({ ...compactItem(store, x.o), over_budget_by: Math.round((x.o.price_min - (maxP || 0)) * 100) / 100 }));
    if (soldOutTop.length) {
      // Intentionally omit product id so sold-out items are NEVER added to known_ids whitelist.
      data.sold_out_matches = soldOutTop.map(({ o }) => ({ title: trimText(o.title, 80), price: o.price_min }));
    }

    const groupBy = typeof args.group_by === "string" && args.group_by.trim() ? args.group_by.trim() : null;
    if (groupBy) {
      const groups = new Map<string, Json[]>();
      for (const x of inBudget) {
        const vals = asStrArray(specOf(store, x.o.product_id)[groupBy]).slice(0, 2);
        for (const v of vals) {
          const key = v.toLowerCase();
          if (!groups.has(key)) groups.set(key, []);
          const arr = groups.get(key)!;
          if (arr.length < 3 && !arr.some((it) => (it as any).id === x.o.product_id)) arr.push(compactItem(store, x.o));
        }
      }
      data.groups = [...groups.entries()]
        .filter(([, arr]) => arr.length >= 2)
        .slice(0, 4)
        .map(([k, arr]) => ({ [groupBy]: k, items: arr }));
    }

    const warnings: ToolWarning[] = [];
    if (soldOutTop.length > 0) {
      const names = soldOutTop.slice(0, 4).map(({ o }) => trimText(o.title, 55)).join("; ");
      warnings.push({
        severity: "advisory",
        code: "SOLD_OUT_MATCHES",
        message: `Matching items currently sold out online: ${names}. Do NOT claim another in-stock item is one of these exact variants; acknowledge EVERY missing variant explicitly and offer an honest alternative naming its real color/attribute, or follow the store's unmet-request policy.`,
      });
    }
    if (items.length === 0) {
      warnings.push({ severity: "advisory", code: "NO_MATCH", message: "No in-stock items matched. Try fewer filters/keywords, or acknowledge it isn't showing in the online catalog right now and pivot/follow the store's unmet-request policy.", fix_candidates: near.map((x) => x.o.product_id) });
    }
    if (exportExcluded > 0) {
      warnings.push({ severity: "advisory", code: "EXPORT_FILTERED", message: `${exportExcluded} items were hidden because they cannot ship to ${dest.country}.` });
    }
    return ok(data, warnings, inBudget.length > limit);
  },
};

export const getProductDetails: Tool = {
  declaration: {
    name: "get_product_details",
    version: "1.1",
    skill_tags: ["universal"],
    description: "WHEN TO CALL: Use before stating exact dimensions, weights, materials, options, or specs not already shown in search results. Accepts up to 5 product ids (or exact titles) and returns all options/variants, normalized specs, and description excerpt.",
    parameters: {
      type: "object",
      properties: { ids: { type: "array", items: { type: "string" }, description: "Product ids from search results." } },
      required: ["ids"],
    },
  },
  run(args: Json, ctx: ToolContext): ToolResult {
    const ids = asStrArray(args.ids).slice(0, 5);
    if (!ids.length) return fail("ids is required");
    const warnings: ToolWarning[] = [];
    const products: Json[] = [];
    for (const rawId of ids) {
      const o = resolveOffer(ctx.store, rawId);
      if (!o) {
        warnings.push({ severity: "critical", code: "UNKNOWN_ID", message: `Product ${rawId} does not exist in this store — use real ids from search_catalog.`, about: [rawId] });
        continue;
      }
      const id = o.product_id;
      if (!o.available) warnings.push({ severity: "critical", code: "OUT_OF_STOCK", message: `${trimText(o.title, 60)} is out of stock.`, about: [id] });
      const s = specOf(ctx.store, id);
      products.push({
        id,
        title: o.title,
        price: o.price_min,
        price_max: o.price_max,
        in_stock: o.available,
        options: o.options.map((op) => ({ name: op.name, values: op.values.slice(0, 12) })),
        specs: Object.fromEntries(Object.entries(s).filter(([k]) => k !== "summary")),
        summary: s.summary ?? null,
        description: trimText(o.description_text || "", 420),
      });
    }
    return ok({ products }, warnings);
  },
};

export const checkDeliveryAndFees: Tool = {
  declaration: {
    name: "check_delivery_and_fees",
    version: "1.0",
    skill_tags: ["universal"],
    description:
      "Check cart-level delivery: per-item ETA (standard/express incl. preparation days), shipping fee, free-shipping threshold, cash-on-delivery eligibility, international/export blocks, and whether a deadline can be met.",
    parameters: {
      type: "object",
      properties: {
        product_ids: { type: "array", items: { type: "string" }, description: "Product ids in the intended cart." },
        qtys: { type: "array", items: { type: "integer" }, description: "Quantities aligned with product_ids (default 1)." },
        postal_code: { type: "string", description: "Destination postal/PIN/ZIP code if known." },
        country: { type: "string", description: "Destination ISO country code if known (e.g. IN, GB, US, DE)." },
        city: { type: "string", description: "Destination city if known." },
        deadline_days: { type: "integer", description: "Days until the item must arrive, if the shopper has a deadline." },
      },
      required: ["product_ids"],
    },
  },
  run(args: Json, ctx: ToolContext): ToolResult {
    const { store, session } = ctx;
    const f = store.manifest.fulfillment;
    const sym = store.manifest.currency_symbol;
    const ids = asStrArray(args.product_ids);
    if (!ids.length) return fail("product_ids is required");
    const qtys = Array.isArray(args.qtys) ? (args.qtys as JsonValue[]).map((q) => Math.max(1, Number(q) || 1)) : [];
    const dest = destinationOf(session);
    const country = (typeof args.country === "string" && args.country ? args.country : dest.country || f.ship_from_country).toUpperCase();
    const postal = typeof args.postal_code === "string" && args.postal_code ? args.postal_code.trim() : dest.postal_code;
    const city = typeof args.city === "string" ? args.city.trim().toLowerCase() : "";
    const deadlineArg = typeof args.deadline_days === "number" ? args.deadline_days : null;
    const deadlineC = [...session.constraints].reverse().find((c) => c.type === "deadline");
    const deadline = deadlineArg ?? (deadlineC ? Number((deadlineC.value as any).days) : null);
    const domestic = country === f.ship_from_country.toUpperCase();
    const warnings: ToolWarning[] = [];

    let subtotal = 0;
    let prep = 0;
    const perItem: Json[] = [];
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      const o = store.offersById.get(id);
      if (!o) {
        warnings.push({ severity: "critical", code: "UNKNOWN_ID", message: `Product ${id} does not exist.`, about: [id] });
        continue;
      }
      const qty = qtys[i] || 1;
      subtotal += o.price_min * qty;
      const p = Number(specOf(store, id).prep_days) || 0;
      prep = Math.max(prep, p);
      const blocked = exportBlocked(store, id, country);
      if (blocked) warnings.push({ severity: "critical", code: "EXPORT_BLOCKED", message: `${trimText(o.title, 60)}: ${blocked}.`, about: [id] });
      perItem.push({ id, qty, unit_price: o.price_min, prep_days: p, ships: !blocked });
    }

    let std: number | null = domestic ? f.domestic.standard_days : f.international?.allowed ? f.international.days ?? null : null;
    let exp: number | null = domestic ? f.domestic.express_days ?? null : null;
    let codRoute = true;
    let postalFound: boolean | null = null;
    if (domestic && postal && store.postalTable) {
      const row = store.postalTable[postal];
      postalFound = !!row;
      if (row) {
        exp = row[0];
        std = row[1];
        codRoute = row[2] !== null;
      } else {
        warnings.push({ severity: "advisory", code: "POSTAL_UNKNOWN", message: `Postal code ${postal} not found in delivery table; using default estimates.` });
      }
    }
    const stdTotal = std !== null ? std + prep : null;
    const expTotal = exp !== null ? exp + prep : null;

    const freeOver = domestic ? f.domestic.free_shipping_over ?? null : null;
    const shipFee = domestic ? (freeOver !== null && subtotal >= freeOver ? 0 : f.domestic.shipping_fee ?? 0) : null;

    let codEligible = false;
    const codReasons: string[] = [];
    if (f.cod && f.cod.enabled && domestic) {
      codEligible = true;
      if (f.cod.max_cart != null && subtotal > f.cod.max_cart) {
        codEligible = false;
        codReasons.push(`cart total ${formatMoney(sym, subtotal)} is above the COD limit of ${formatMoney(sym, f.cod.max_cart)}`);
      }
      for (const id of ids) {
        const o = store.offersById.get(id);
        if (!o) continue;
        const hit = (f.cod.excluded_keywords || []).find((k) => o.title.toLowerCase().includes(k.toLowerCase()));
        if (hit) {
          codEligible = false;
          codReasons.push(`COD is not available for ${trimText(o.title, 50)}`);
        }
        if (f.cod.max_cart != null && o.price_min > f.cod.max_cart) {
          codEligible = false;
        }
      }
      if (!codRoute) {
        codEligible = false;
        codReasons.push(`COD not serviceable for postal code ${postal}`);
      }
    } else if (f.cod && !f.cod.enabled) {
      codReasons.push("store does not offer cash on delivery");
    } else if (!domestic) {
      codReasons.push("cash on delivery is only for domestic orders");
    } else {
      codReasons.push("store has not published cash-on-delivery terms");
    }

    let sameDay: Json | null = null;
    if (f.same_day && city && f.same_day.cities.map((c) => c.toLowerCase()).includes(city)) {
      sameDay = { available: true, label: f.same_day.label ?? "same-day delivery", fee: f.same_day.fee ?? null, cutoff: f.same_day.cutoff ?? null };
    }

    let deadlineOk: Json | null = null;
    if (deadline !== null && Number.isFinite(deadline)) {
      const sOk = stdTotal !== null && stdTotal <= deadline;
      const eOk = expTotal !== null && expTotal <= deadline;
      deadlineOk = { deadline_days: deadline, standard_ok: sOk, express_ok: eOk, same_day_ok: !!sameDay };
      if (!sOk && !eOk && !sameDay) {
        warnings.push({ severity: "critical", code: "DEADLINE_MISS", message: `No shipping option arrives within ${deadline} days (standard ${stdTotal ?? "?"}d, express ${expTotal ?? "n/a"}d incl. ${prep}d preparation).` });
      } else if (!sOk && eOk) {
        warnings.push({ severity: "advisory", code: "EXPRESS_NEEDED", message: `Only express (${expTotal}d${f.domestic.express_fee ? `, +${formatMoney(sym, f.domestic.express_fee)}` : ""}) meets the ${deadline}-day deadline.` });
      }
    }

    const data: Json = {
      destination: { country, postal_code: postal ?? null, city: city || null, domestic, postal_found: postalFound },
      subtotal: Math.round(subtotal * 100) / 100,
      currency: store.manifest.currency,
      shipping_fee: shipFee,
      free_shipping_over: freeOver,
      eta_days: { standard: stdTotal, express: expTotal, preparation: prep },
      express_fee: domestic ? f.domestic.express_fee ?? null : null,
      cod: { eligible: codEligible, fee: f.cod?.fee ?? null, reasons: codReasons },
      same_day: sameDay,
      deadline: deadlineOk,
      items: perItem,
    };
    if (!domestic && f.international?.note) data.international_note = f.international.note;
    return ok(data, warnings);
  },
};

const POLICY_SYNONYMS: Record<string, string[]> = {
  cod: ["cash", "delivery", "payment"],
  cash: ["cod", "payment"],
  return: ["refund", "replacement", "exchange"],
  refund: ["return", "replacement"],
  damage: ["damaged", "defect", "faulty", "broken", "replacement"],
  damaged: ["damage", "defect", "faulty", "replacement"],
  broken: ["damage", "defect", "faulty", "replacement"],
  faulty: ["defect", "damage", "warranty", "replacement"],
  warranty: ["guarantee", "defect", "repair"],
  ship: ["shipping", "delivery", "dispatch"],
  shipping: ["delivery", "dispatch", "courier"],
  deliver: ["delivery", "shipping", "dispatch"],
  delivery: ["shipping", "dispatch"],
  express: ["fast", "next", "same", "shipping"],
  international: ["overseas", "abroad", "worldwide", "export", "country"],
  europe: ["international", "eu", "overseas"],
  invoice: ["gst", "vat", "tax", "bill"],
  bulk: ["wholesale", "quantity", "discount", "corporate"],
  cancel: ["cancellation", "modify"],
};

function basePolicyTopic(topic: string): string {
  return String(topic || "").replace(/\s*\(part\s+\d+\)\s*$/i, "").trim().toLowerCase();
}

function buildStorePolicySummary(store: LoadedStore): Json {
  const f = store.manifest.fulfillment;
  const r = store.rules;
  const summary: Json = {
    domestic_standard_days: f.domestic.standard_days,
    domestic_express_days: f.domestic.express_days ?? null,
    domestic_express_fee: f.domestic.express_fee ?? null,
    domestic_shipping_fee: f.domestic.shipping_fee ?? null,
    free_shipping_over: f.domestic.free_shipping_over ?? null,
    cod_enabled: f.cod?.enabled ?? null,
    cod_fee: f.cod?.fee ?? null,
    cod_max_cart: f.cod?.max_cart ?? null,
    cod_excluded_keywords: (f.cod?.excluded_keywords || []) as JsonValue,
    international_allowed: f.international?.allowed ?? null,
    international_blocked_flags: (f.international?.blocked_flags || []) as JsonValue,
  };
  if (r) {
    if (r.return_window_days !== undefined) summary.return_window_days = r.return_window_days;
    if (r.return_notes) summary.return_notes = r.return_notes;
    if (r.faulty_item_instructions) summary.faulty_item_instructions = r.faulty_item_instructions;
    if (r.warranty_tiers?.length) {
      summary.warranty_tiers = r.warranty_tiers.map((t) => ({
        label: t.label,
        coverage: t.coverage_label,
        duration_days: t.duration_days,
        covers_defects: t.covers_defects,
        covers_wear_and_tear: t.covers_wear_and_tear ?? false,
      }));
    }
  }
  return summary;
}

export function rankPolicies(store: LoadedStore, question: string, limit = 3): { id: string; topic: string; text: string; score: number }[] {
  const base = tokenize(question).map(stem);
  const toks = new Set(base);
  for (const t of base) for (const s of POLICY_SYNONYMS[t] || []) toks.add(stem(s));
  const asksLimitOrWindow = /\b(window|time|timeframe|how long|days|limit|max|cap|eligib|threshold|fee|charge|cost|cod|cash|return|refund|fault|damage|broken|warranty|shipping|deliver)\b/i.test(question);
  const scored = store.policies.map((p) => {
    const topic = stemSet(p.topic);
    const text = stemSet(p.text);
    let sc = 0;
    for (const t of toks) {
      if (topic.has(t)) sc += base.includes(t) ? 3.2 : 1.5;
      else if (text.has(t)) sc += base.includes(t) ? 1.0 : 0.5;
    }
    if (asksLimitOrWindow && /\b(\d+\s*(day|days|week|weeks|month|months|year|years|hour|hours)|₹\s*[\d,]+|\$\s*[\d,]+|£\s*[\d,]+|€\s*[\d,]+)\b/i.test(`${p.topic} ${p.text}`)) {
      sc += 1.4;
    }
    if (asksLimitOrWindow && /\b(window|limit|maximum|above|not available|free replacement|contact|photos?)\b/i.test(`${p.topic} ${p.text}`)) {
      sc += 0.8;
    }
    return { id: p.id, topic: p.topic, text: p.text, score: sc };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

export const lookupPolicy: Tool = {
  declaration: {
    name: "lookup_policy",
    version: "1.1",
    skill_tags: ["universal"],
    description:
      "WHEN TO CALL: ALWAYS call BEFORE answering any shipping, delivery, payment, COD, return, refund, cancellation, warranty, invoice, or faulty-item question — ESPECIALLY when the shopper pushes you to confirm an exception or limit. Automatically returns complete multi-part policy rules plus store_policy_summary with exact structured limits.",
    parameters: {
      type: "object",
      properties: { question: { type: "string", description: "The policy question in plain English." } },
      required: ["question"],
    },
  },
  run(args: Json, ctx: ToolContext): ToolResult {
    const q = String(args.question || "");
    if (!q.trim()) return fail("question is required");
    const topHits = rankPolicies(ctx.store, q, 4).filter((h) => h.score > 0);
    // Expand sibling (part N) chunks for top matches so split rules are never truncated!
    const picked = new Map<string, { id: string; topic: string; text: string }>();
    const expandedBases = new Set<string>();
    for (const h of topHits) {
      if (picked.size >= 6) break;
      const bKey = basePolicyTopic(h.topic);
      if (/\(part\s+\d+\)\s*$/i.test(h.topic) && !expandedBases.has(bKey) && expandedBases.size < 2) {
        expandedBases.add(bKey);
        const siblings = ctx.store.policies.filter((p) => basePolicyTopic(p.topic) === bKey);
        for (const s of siblings) {
          if (picked.size >= 6) break;
          picked.set(s.id, { id: s.id, topic: s.topic, text: s.text });
        }
      } else {
        picked.set(h.id, { id: h.id, topic: h.topic, text: h.text });
      }
    }
    const passages = [...picked.values()];
    const warnings: ToolWarning[] = [];
    if (!topHits.length || topHits[0].score < 2) {
      warnings.push({ severity: "advisory", code: "NO_POLICY_FOUND", message: "No clearly matching policy found. Do not guess; say you're not certain and suggest contacting the store or follow the store's unmet-request policy." });
    }
    return ok({ passages, store_policy_summary: buildStorePolicySummary(ctx.store) }, warnings);
  },
};

export const compareProducts: Tool = {
  declaration: {
    name: "compare_products",
    version: "1.1",
    skill_tags: ["universal"],
    description: "WHEN TO CALL: Use when comparing 2–4 candidate products side by side on price and normalized spec attributes; highlights attributes that differ.",
    parameters: {
      type: "object",
      properties: {
        ids: { type: "array", items: { type: "string" }, description: "2–4 product ids." },
        attributes: { type: "array", items: { type: "string" }, description: "Optional spec attributes to focus on." },
      },
      required: ["ids"],
    },
  },
  run(args: Json, ctx: ToolContext): ToolResult {
    const ids = [...new Set(asStrArray(args.ids).slice(0, 4).map((x) => resolveOffer(ctx.store, x)?.product_id).filter((x): x is string => !!x))];
    if (ids.length < 2) return fail("need at least 2 valid product ids");
    const want = asStrArray(args.attributes);
    const keys = new Set<string>(want);
    if (!want.length) for (const id of ids) for (const k of Object.keys(specOf(ctx.store, id))) if (!HIDDEN_SPEC_KEYS.has(k)) keys.add(k);
    const rows: Json[] = [{ attribute: "price", values: Object.fromEntries(ids.map((id) => [id, formatMoney(ctx.store.manifest.currency_symbol, ctx.store.offersById.get(id)!.price_min)])) }];
    const differing: string[] = [];
    for (const k of keys) {
      const vals = ids.map((id) => specToText(specOf(ctx.store, id)[k] ?? null) || "—");
      if (vals.every((v) => v === "—")) continue;
      const differs = new Set(vals).size > 1;
      if (differs) differing.push(k);
      if (want.length || differs) rows.push({ attribute: k, values: Object.fromEntries(ids.map((id, i) => [id, trimText(vals[i], 60)])) });
      if (rows.length >= 10) break;
    }
    return ok({ ids, titles: Object.fromEntries(ids.map((id) => [id, trimText(ctx.store.offersById.get(id)!.title, 70)])), rows, differing });
  },
};

export const UNIVERSAL_TOOLS: Tool[] = [searchCatalog, getProductDetails, checkDeliveryAndFees, lookupPolicy, compareProducts];
