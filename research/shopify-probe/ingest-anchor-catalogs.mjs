import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SNAPSHOT_ROOT = join(__dirname, "..", "catalog-snapshots", "2026-12-22");
const UA = "BuildMate-CatalogIngest/0.1 (+https://github.com/ddk220-light/BuildMate)";
const DELAY_MS = 350;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function stripHtml(html) {
  if (!html) return "";
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|div|h[1-6]|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function fetchAllCollections(domain) {
  const all = [];
  for (let page = 1; page <= 15; page++) {
    const data = await fetchJson(`https://${domain}/collections.json?limit=250&page=${page}`);
    const batch = data.collections || [];
    all.push(...batch);
    if (batch.length < 250) break;
    await sleep(DELAY_MS);
  }
  return all;
}

async function fetchAllProducts(domain, maxPages = 10) {
  const all = [];
  for (let page = 1; page <= maxPages; page++) {
    const data = await fetchJson(`https://${domain}/products.json?limit=250&page=${page}`);
    const batch = data.products || [];
    all.push(...batch);
    if (batch.length < 250) break;
    await sleep(DELAY_MS);
  }
  return all;
}

async function fetchCollectionProducts(domain, handle, maxPages = 6) {
  const all = [];
  for (let page = 1; page <= maxPages; page++) {
    const data = await fetchJson(`https://${domain}/collections/${handle}/products.json?limit=250&page=${page}`);
    const batch = data.products || [];
    all.push(...batch);
    if (batch.length < 250) break;
    await sleep(DELAY_MS);
  }
  return all;
}

function extractGiftSignals(title, text, tags) {
  const combined = `${title}\n${text}\n${tags.join(" ")}`;
  const lower = combined.toLowerCase();

  // Photo count mentions (e.g. "4 photos", "set of 7", "up to 10 pictures")
  const photoMatches = [...combined.matchAll(/(\d{1,2})\s*(?:photos?|pictures?|images?|pics?)/gi)].map((m) => Number(m[1]));
  const requiresPhoto = /\b(photo|picture|image|collage|upload|send your photo|caricature|portrait)\b/i.test(combined);
  const requiresText = /\b(name|caption|message|quote|engrav|monogram|initial|date|custom text|personalised text|personalized text)\b/i.test(combined);
  const leadTimeMatch = combined.match(/(\d+\s*(?:-|to)\s*\d+|\d+)\s*(?:working\s*|business\s*)?days?\b/i);
  const sizeMatch = combined.match(/\b(\d+(?:\.\d+)?\s*(?:x|×)\s*\d+(?:\.\d+)?\s*(?:inch|inches|in|cm|mm)|\d+(?:\.\d+)?\s*(?:inch|inches|cm))\b/i);

  const occasions = [];
  for (const occ of ["anniversary", "birthday", "wedding", "valentine", "couple", "family", "mother", "father", "friend", "housewarming", "corporate", "diwali", "rakhi", "christmas"]) {
    if (lower.includes(occ)) occasions.push(occ);
  }

  let productKind = "other";
  if (/lamp|light|led|neon|nightlight/i.test(title)) productKind = "lamp";
  else if (/frame|collage|canvas|wall/i.test(title)) productKind = "frame_wall_decor";
  else if (/name\s*plate|nameplate/i.test(title)) productKind = "nameplate";
  else if (/caricature|bobblehead/i.test(title)) productKind = "caricature";
  else if (/diary|notebook|journal|planner/i.test(title)) productKind = "stationery";
  else if (/clock|watch/i.test(title)) productKind = "clock";
  else if (/keychain|mug|bottle|cushion|pillow|hamper|box/i.test(title)) productKind = "keepsake_accessory";

  return {
    product_kind: productKind,
    requires_photo: requiresPhoto,
    photo_count_hints: [...new Set(photoMatches)].slice(0, 4),
    requires_text_or_engraving: requiresText,
    dimensions_hint: sizeMatch ? sizeMatch[0] : null,
    lead_time_hint: leadTimeMatch ? leadTimeMatch[0] : null,
    occasions,
  };
}

function extractElectronicsSignals(title, text, tags) {
  const combined = `${title}\n${text}\n${tags.join(" ")}`;
  const lower = combined.toLowerCase();

  let componentClass = "other";
  if (/breadboard/i.test(title)) componentClass = "breadboard";
  else if (/ws2812|neopixel|rgb\s*led|led\s*strip|led\s*matrix|led\b/i.test(title)) componentClass = "led";
  else if (/resistor|potentiometer|trimpot/i.test(title)) componentClass = "resistor";
  else if (/jumper|dupont|hookup\s*wire|breadboard\s*wire/i.test(title)) componentClass = "jumper_wire";
  else if (/kit|starter|assortment|pack/i.test(title)) componentClass = "kit_assortment";
  else if (/power\s*supply|mb102/i.test(title)) componentClass = "power_module";

  const tiePointsMatch = combined.match(/\b(170|400|830|840|1660|3220)\s*(?:tie[- ]?points?|points?|holes?)\b/i);
  const voltages = [...new Set([...combined.matchAll(/\b(1\.8|2\.0|2\.2|3\.0|3\.2|3\.3|5|9|12|24)\s*v(?:dc|olts?)?\b/gi)].map((m) => `${m[1]}V`))].slice(0, 6);
  const ledDiameterMatch = combined.match(/\b(3|5|8|10)\s*mm\b/i);
  const resistorOhms = [...new Set([...combined.matchAll(/\b(\d+(?:\.\d+)?)\s*(k|m)?\s*(?:ohm|ohms|Ω)\b/gi)].map((m) => `${m[1]}${(m[2] || "").toUpperCase()}Ω`))].slice(0, 6);
  const wattageMatch = combined.match(/\b(1\/4|0\.25|1\/2|0\.5|1|2|5)\s*w(?:att)?\b/i);
  const jumperGender = [];
  if (/male\s*to\s*male|m\s*-\s*m\b|m2m/i.test(combined)) jumperGender.push("M-M");
  if (/male\s*to\s*female|m\s*-\s*f\b|m2f/i.test(combined)) jumperGender.push("M-F");
  if (/female\s*to\s*female|f\s*-\s*f\b|f2f/i.test(combined)) jumperGender.push("F-F");

  return {
    component_class: componentClass,
    is_addressable_led: /ws2812|neopixel|sk6812|apa102/i.test(combined),
    tie_points: tiePointsMatch ? Number(tiePointsMatch[1]) : null,
    led_diameter_mm: componentClass === "led" && ledDiameterMatch ? Number(ledDiameterMatch[1]) : null,
    voltages_mentioned: voltages,
    resistor_values_mentioned: resistorOhms,
    wattage_hint: wattageMatch ? wattageMatch[0] : null,
    jumper_gender: jumperGender,
    is_pack_or_kit: /\b(pack of|set of|kit|assortment|combo|pcs|pieces)\b/i.test(lower),
  };
}

function normalizeShopifyProduct(p, { retailer, domain, vertical, currency, matchedCollections = [] }) {
  const variants = Array.isArray(p.variants) ? p.variants : [];
  const prices = variants.map((v) => Number(v.price)).filter((n) => Number.isFinite(n));
  const anyAvailable = variants.some((v) => v.available === true);
  const tags = Array.isArray(p.tags)
    ? p.tags
    : typeof p.tags === "string"
      ? p.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [];
  const descriptionText = stripHtml(p.body_html || "");
  const verticalSignals =
    vertical === "gifts"
      ? extractGiftSignals(p.title || "", descriptionText, tags)
      : extractElectronicsSignals(p.title || "", descriptionText, tags);

  return {
    retailer,
    vertical,
    product_id: String(p.id),
    handle: p.handle,
    title: p.title,
    url: `https://${domain}/products/${p.handle}`,
    vendor: p.vendor || retailer,
    product_type: p.product_type || "",
    currency,
    price_min: prices.length ? Math.min(...prices) : null,
    price_max: prices.length ? Math.max(...prices) : null,
    available: anyAvailable,
    variant_count: variants.length,
    options: (p.options || []).map((o) => ({ name: o.name, values: o.values || [] })),
    variants: variants.map((v) => ({
      variant_id: String(v.id),
      sku: v.sku || null,
      title: v.title,
      price: Number(v.price),
      compare_at_price: v.compare_at_price ? Number(v.compare_at_price) : null,
      available: Boolean(v.available),
    })),
    collections: matchedCollections,
    tags,
    image_url: p.images?.[0]?.src || null,
    image_count: p.images?.length || 0,
    description_text: descriptionText,
    retrieved_at: new Date().toISOString(),
    vertical_signals: verticalSignals,
  };
}

function isNoiseProduct(p) {
  const t = (p.title || "").toLowerCase();
  return /\btest\s*order\b|\bdo\s*not\s*buy\b|\bshipping\s*fee\b|\bextra\s*charge\b/.test(t);
}

async function ingestZociVoci() {
  const dir = join(SNAPSHOT_ROOT, "zocivoci");
  mkdirSync(dir, { recursive: true });

  const collections = await fetchAllCollections("zocivoci.com");
  const rawProducts = await fetchAllProducts("zocivoci.com", 10);
  const filtered = rawProducts.filter((p) => !isNoiseProduct(p));

  const offers = filtered.map((p) =>
    normalizeShopifyProduct(p, {
      retailer: "zocivoci",
      domain: "zocivoci.com",
      vertical: "gifts",
      currency: "INR",
    })
  );

  const kindCounts = {};
  let photoReq = 0;
  let textReq = 0;
  let leadHint = 0;
  let multiVariant = 0;
  let inStock = 0;
  for (const o of offers) {
    kindCounts[o.vertical_signals.product_kind] = (kindCounts[o.vertical_signals.product_kind] || 0) + 1;
    if (o.vertical_signals.requires_photo) photoReq++;
    if (o.vertical_signals.requires_text_or_engraving) textReq++;
    if (o.vertical_signals.lead_time_hint) leadHint++;
    if (o.variant_count > 1) multiVariant++;
    if (o.available) inStock++;
  }

  const summary = {
    retailer: "zocivoci",
    domain: "zocivoci.com",
    vertical: "gifts",
    retrieved_at: new Date().toISOString(),
    collections_count: collections.length,
    raw_products_count: rawProducts.length,
    filtered_offers_count: offers.length,
    in_stock_count: inStock,
    multi_variant_count: multiVariant,
    customization_audit: {
      requires_photo_count: photoReq,
      requires_text_or_engraving_count: textReq,
      lead_time_mentioned_count: leadHint,
      by_product_kind: kindCounts,
    },
    price_range_inr: {
      min: Math.min(...offers.map((o) => o.price_min).filter((n) => n !== null)),
      max: Math.max(...offers.map((o) => o.price_max).filter((n) => n !== null)),
    },
  };

  writeFileSync(join(dir, "raw-products.json"), JSON.stringify(rawProducts, null, 2));
  writeFileSync(join(dir, "collections.json"), JSON.stringify(collections, null, 2));
  writeFileSync(join(dir, "offers-normalized.json"), JSON.stringify(offers, null, 2));
  writeFileSync(join(dir, "summary.json"), JSON.stringify(summary, null, 2));
  return summary;
}

async function ingestRobocraze() {
  const dir = join(SNAPSHOT_ROOT, "robocraze");
  mkdirSync(dir, { recursive: true });

  const collections = await fetchAllCollections("robocraze.com");
  const targetKeywords = /(breadboard|led|resistor|jumper|wire|prototyp|passive|starter|basic\s*component|electronic\s*component)/i;
  const matchedCollections = collections.filter((c) =>
    targetKeywords.test(`${c.title || ""} ${c.handle || ""}`)
  );

  // Pull from matched collections (cap at 15 most relevant collections to stay polite & focused)
  const sortedCollections = matchedCollections
    .sort((a, b) => (a.products_count || 0) - (b.products_count || 0))
    .filter((c) => (c.products_count || 0) > 0 && (c.products_count || 0) <= 600);

  const byId = new Map();
  const collectionMap = new Map();
  const fetchedCollections = [];

  for (const c of sortedCollections.slice(0, 15)) {
    try {
      const prods = await fetchCollectionProducts("robocraze.com", c.handle, 3);
      fetchedCollections.push({ handle: c.handle, title: c.title, fetched: prods.length });
      for (const p of prods) {
        const id = String(p.id);
        if (!byId.has(id)) {
          byId.set(id, p);
          collectionMap.set(id, []);
        }
        collectionMap.get(id).push(c.handle);
      }
      await sleep(DELAY_MS);
    } catch (err) {
      fetchedCollections.push({ handle: c.handle, title: c.title, error: String(err.message) });
    }
  }

  // Keep only breadboard / LED / resistor / jumper / prototyping-relevant items
  const relevantRegex = /\b(breadboard|led|ws2812|neopixel|resistor|potentiometer|jumper|dupont|hookup\s*wire|mb102|alligator)\b/i;
  const rawScoped = [...byId.values()].filter((p) => !isNoiseProduct(p) && relevantRegex.test(`${p.title} ${(p.tags || []).join(" ")}`));

  const offers = rawScoped.map((p) =>
    normalizeShopifyProduct(p, {
      retailer: "robocraze",
      domain: "robocraze.com",
      vertical: "electronics",
      currency: "INR",
      matchedCollections: collectionMap.get(String(p.id)) || [],
    })
  );

  const classCounts = {};
  let inStock = 0;
  let withVoltage = 0;
  let withTiePoints = 0;
  let withOhms = 0;
  let withGender = 0;
  for (const o of offers) {
    classCounts[o.vertical_signals.component_class] = (classCounts[o.vertical_signals.component_class] || 0) + 1;
    if (o.available) inStock++;
    if (o.vertical_signals.voltages_mentioned.length > 0) withVoltage++;
    if (o.vertical_signals.tie_points) withTiePoints++;
    if (o.vertical_signals.resistor_values_mentioned.length > 0) withOhms++;
    if (o.vertical_signals.jumper_gender.length > 0) withGender++;
  }

  const summary = {
    retailer: "robocraze",
    domain: "robocraze.com",
    vertical: "electronics",
    retrieved_at: new Date().toISOString(),
    total_store_collections: collections.length,
    matched_collections: fetchedCollections,
    deduped_candidates_fetched: byId.size,
    scoped_offers_count: offers.length,
    in_stock_count: inStock,
    spec_extraction_audit: {
      by_component_class: classCounts,
      with_voltage_mentioned: withVoltage,
      with_breadboard_tie_points: withTiePoints,
      with_resistor_ohms: withOhms,
      with_jumper_gender: withGender,
    },
    price_range_inr: offers.length
      ? {
          min: Math.min(...offers.map((o) => o.price_min).filter((n) => n !== null)),
          max: Math.max(...offers.map((o) => o.price_max).filter((n) => n !== null)),
        }
      : null,
  };

  writeFileSync(join(dir, "raw-products-scoped.json"), JSON.stringify(rawScoped, null, 2));
  writeFileSync(join(dir, "collections.json"), JSON.stringify(collections, null, 2));
  writeFileSync(join(dir, "offers-normalized.json"), JSON.stringify(offers, null, 2));
  writeFileSync(join(dir, "summary.json"), JSON.stringify(summary, null, 2));
  return summary;
}

async function main() {
  console.log("Ingesting Zoci Voci (full catalog)...");
  const zv = await ingestZociVoci();
  console.log("Zoci Voci done:", JSON.stringify(zv, null, 2));

  console.log("\nIngesting Robocraze (breadboard/LED/resistor/jumper scoped collections)...");
  const rc = await ingestRobocraze();
  console.log("Robocraze done:", JSON.stringify(rc, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
