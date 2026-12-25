// Onboard ONE public US Shopify cookware store into research/studio-data/<slug>/
// Produces store_meta.json, offers.json, knowledge_docs.json in the same format family as
// pipeline/studio/ingest_all_stores.mjs (robocraze etc.).
//
// Usage:
//   node pipeline/commerce/ingest_us_store.mjs                # try candidates in order, ingest first valid
//   node pipeline/commerce/ingest_us_store.mjs --probe        # only probe candidates, write nothing
//   node pipeline/commerce/ingest_us_store.mjs --domain fromourplace.com
//
// Polite: custom UA, ~350ms between requests, max 4 product pages.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..");
const OUT_ROOT = join(ROOT, "research", "studio-data");
const UA = "BuildMate-ModelStudioIngest/1.0 (+https://github.com/ddk220-light/BuildMate)";
const DELAY_MS = 350;
const MAX_PAGES = 4;
const MAX_DOCS = 40;
const MAX_CHUNK = 400;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Ordered candidates. `cookwareTypes` = product_type values counted as cookware for the
// "mostly cookware" check (case-insensitive regex on product_type + title).
const CANDIDATES = [
  { domain: "madeincookware.com", slug: "madein", name: "Made In" },
  { domain: "carawayhome.com", slug: "caraway", name: "Caraway" },
  { domain: "greatjonesgoods.com", slug: "greatjones", name: "Great Jones" },
  {
    domain: "fromourplace.com",
    slug: "ourplace",
    name: "Our Place",
    tagline: "Non-toxic ceramic nonstick, titanium & cast iron cookware, sets, bakeware & Wonder Oven appliances",
  },
  { domain: "hexclad.com", slug: "hexclad", name: "HexClad" },
  { domain: "misen.com", slug: "misen", name: "Misen" },
];

// Cookware-ish classification (pans, pots, sets, bakeware, knives, utensils, cooking appliances).
const COOKWARE_RE =
  /\b(cookware|pan|pans|skillet|pot|pots|wok|dutch|braiser|saucepan|saute|griddle|grill pan|roast(ing)?|bakeware|ovenware|baking|sheet|lid|lids|knife|knives|cutlery|utensil|spatula|spoon|steamer|oven|cooker|tagine|set)\b/i;
// Off-vertical categories we drop from the cookware offer set (tableware / textiles / apparel).
const OFF_VERTICAL_TYPE_RE = /^(dinnerware|table linen|t-shirt|merchandise|apparel)$/i;
const OFF_VERTICAL_TITLE_RE = /\b(glasses|plates|bowls?|mugs?|carafe|napkins?|apron|t-?shirt|hoodie|hat)\b/i;
// Non-product / placeholder items.
const NOISE_TITLE_RE =
  /\b(gift\s*card|e-?gift|shipping\s*protection|route\s*protection|package\s*protection|warranty|extend|insurance|test\s*product|do\s*not\s*buy|sample|swatch|donation|tip)\b/i;
const NOISE_TYPE_RE = /^(gift cards?|protection|insurance|shipping)$/i;

// ---------------------------------------------------------------------------------------
// HTTP
// ---------------------------------------------------------------------------------------
async function get(url, accept = "application/json", timeoutMs = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: { "User-Agent": UA, Accept: accept },
    });
    const text = await res.text();
    return { status: res.status, ok: res.ok, url: res.url, text };
  } catch (e) {
    return { status: 0, ok: false, url, text: "", error: e.message };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchProducts(domain) {
  const all = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const r = await get(`https://${domain}/products.json?limit=250&page=${page}`);
    if (!r.ok) {
      if (page === 1) return { ok: false, status: r.status, error: r.error || r.text.slice(0, 120), products: [] };
      break;
    }
    let batch = [];
    try {
      batch = JSON.parse(r.text).products || [];
    } catch {
      if (page === 1) return { ok: false, status: r.status, error: "non-JSON body", products: [] };
      break;
    }
    all.push(...batch);
    if (batch.length < 250) break;
    await sleep(DELAY_MS);
  }
  return { ok: true, status: 200, products: all };
}

// ---------------------------------------------------------------------------------------
// Text helpers
// ---------------------------------------------------------------------------------------
function decodeEntities(s) {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&lsquo;|&#8217;/g, "'")
    .replace(/&ldquo;|&rdquo;|&#8220;|&#8221;/g, '"')
    .replace(/&ndash;|&#8211;/g, "–")
    .replace(/&mdash;|&#8212;/g, "—")
    .replace(/&deg;|&#176;/g, "°")
    .replace(/&reg;/g, "®")
    .replace(/&trade;/g, "™")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function stripHtmlFlat(html) {
  if (!html) return "";
  return decodeEntities(
    html
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function isCookwareProduct(p) {
  return COOKWARE_RE.test(`${p.product_type || ""} ${p.title || ""}`);
}

function isOffVertical(p) {
  return OFF_VERTICAL_TYPE_RE.test((p.product_type || "").trim()) || OFF_VERTICAL_TITLE_RE.test(p.title || "");
}

function noiseReason(p) {
  const title = p.title || "";
  const type = (p.product_type || "").trim();
  if (NOISE_TYPE_RE.test(type) || NOISE_TITLE_RE.test(title)) return "non_product";
  const prices = (p.variants || []).map((v) => Number(v.price)).filter(Number.isFinite);
  if (!prices.length || Math.max(...prices) <= 0) return "zero_price";
  if (/^bundles?$/i.test(type) && !(p.body_html || "").trim()) return "bundle_placeholder";
  return null;
}

// ---------------------------------------------------------------------------------------
// Offers
// ---------------------------------------------------------------------------------------
function toOffer(p, cfg, collectionsByHandle) {
  const variants = p.variants || [];
  const prices = variants.map((v) => Number(v.price)).filter((n) => Number.isFinite(n) && n > 0);
  const options = (p.options || [])
    .filter((o) => !(o.name === "Title" && (o.values || []).length === 1 && /default title/i.test(o.values[0])))
    .filter((o) => o.name !== "Title")
    .map((o) => ({ name: o.name, values: o.values || [] }));
  const tags = Array.isArray(p.tags) ? p.tags : String(p.tags || "").split(",").map((t) => t.trim()).filter(Boolean);
  return {
    retailer: cfg.slug,
    vertical: "cookware",
    product_id: String(p.id),
    handle: p.handle,
    title: p.title,
    url: `https://${cfg.domain}/products/${p.handle}`,
    vendor: p.vendor || cfg.name,
    product_type: p.product_type || "",
    currency: "USD",
    price_min: Math.min(...prices),
    price_max: Math.max(...prices),
    available: variants.some((v) => v.available === true),
    variant_count: variants.length,
    options,
    collections: (collectionsByHandle.get(p.handle) || []).slice(0, 6),
    tags,
    image_url: p.images?.[0]?.src || null,
    description_text: stripHtmlFlat(p.body_html).slice(0, 1500),
  };
}

async function fetchCollectionsIndex(domain, productHandles) {
  // handle -> [collection handles]; polite & capped.
  const map = new Map();
  const r = await get(`https://${domain}/collections.json?limit=250`);
  if (!r.ok) return map;
  let cols = [];
  try {
    cols = JSON.parse(r.text).collections || [];
  } catch {
    return map;
  }
  const useful = cols
    .filter((c) => (c.products_count ?? 1) > 0 && (c.products_count ?? 0) <= 250)
    .filter((c) => !/^(all|frontpage|all-products|sale-all|gift-?cards?)$/i.test(c.handle))
    .slice(0, 40);
  for (const c of useful) {
    await sleep(DELAY_MS);
    const cr = await get(`https://${domain}/collections/${c.handle}/products.json?limit=250`);
    if (!cr.ok) continue;
    let prods = [];
    try {
      prods = JSON.parse(cr.text).products || [];
    } catch {
      continue;
    }
    for (const p of prods) {
      if (!productHandles.has(p.handle)) continue;
      if (!map.has(p.handle)) map.set(p.handle, []);
      map.get(p.handle).push(c.handle);
    }
  }
  return map;
}

// ---------------------------------------------------------------------------------------
// Knowledge docs (policy crawl → atomic chunks, verbatim text only)
// ---------------------------------------------------------------------------------------
// budget = max chunks taken from the page; sectionCap = max chunks per heading section.
const POLICY_PAGES = [
  { path: "/policies/shipping-policy", label: "Shipping", kind: "shipping", budget: 99, sectionCap: 99 },
  { path: "/policies/refund-policy", label: "Returns", kind: "refund", budget: 99, sectionCap: 99 },
  { path: "/pages/warranty", label: "Warranty", kind: "warranty", budget: 14, sectionCap: 3 },
  { path: "/pages/shipping", label: "Shipping", kind: "shipping_page", budget: 6, sectionCap: 2 },
  { path: "/pages/returns", label: "Returns", kind: "returns_page", budget: 6, sectionCap: 2 },
  { path: "/pages/faq", label: "FAQ", kind: "faq", budget: 15, sectionCap: 2 },
  { path: "/pages/faqs", label: "FAQ", kind: "faq", budget: 15, sectionCap: 2 },
  { path: "/policies/terms-of-service", label: "Terms of Sale", kind: "tos", budget: 2, sectionCap: 2 },
];
const OFF_VERTICAL_SECTION_RE = /\b(glass products|ceramic products|dinnerware|loyalty|points|dirty dishes club|rice cooker|dream cooker|microwave)\b/i;

// Short descriptive labels for topics (metadata only — chunk content stays verbatim).
const TOPIC_RULES = [
  [/within (\d+) days of your order/i, (m) => `${m[1]}-day return window`],
  [/own return label|begin a return|start a return/i, () => "how to ship a return"],
  [/gift with purchase/i, () => "gift-with-purchase items"],
  [/partner or third party/i, () => "third-party purchases"],
  [/grills and grill carts/i, () => "grills, final-sale items & country of purchase"],
  [/refund will be issued/i, () => "refund processing"],
  [/store credit|business days for your bank/i, () => "refund timing & store credit"],
  [/original shipping fees/i, () => "shipping fees not refunded"],
  [/consumer protection laws/i, () => "statutory rights"],
  [/free standard ground shipping applies to orders over \$(\d+)/i, (m) => `free ground shipping over $${m[1]}`],
  [/How long does this warranty last/i, () => "duration"],
  [/^The Warranty period for ([A-Z][\w ]{2,40}?) is limited/, (m) => `duration (${m[1]})`],
  [/What does this warranty cover/i, () => "coverage"],
  [/Proof of purchase|Warranty Claim form/i, () => "how to file"],
  [/repair, replace or refund/i, () => "remedies"],
  [/same make, color and model|reserves the right to repair or replace/i, () => "replacement terms"],
  [/does not cover any damages due to/i, () => "exclusions"],
  [/Prices are subject to change/i, () => "price changes & taxes"],
  [/subject to availability/i, () => "availability"],
  [/accurate as possible/i, () => "accuracy of descriptions"],
];
function describeChunk(content) {
  const hits = [];
  for (const [re, fn] of TOPIC_RULES) {
    const m = content.match(re);
    if (m) hits.push({ at: m.index ?? 0, label: fn(m) });
  }
  hits.sort((a, b) => a.at - b.at);
  const labels = [...new Set(hits.map((h) => h.label))].slice(0, 2);
  return labels.length ? labels.join(" & ") : null;
}

// Relevance for a cookware shopping assistant.
const RELEVANT_RE =
  /\b(oven|induction|dishwasher|nonstick|non-stick|ptfe|pfas|teflon|titanium|cast iron|ceramic|stainless|carbon steel|material|made of|temperature|°f|warranty|lifetime|year|return|refund|exchange|ship|shipping|deliver|order|price|pricing|tax|cancel|damaged|defect|stovetop|utensil|care|season|sticking|set|size)\b/gi;
const LEGAL_SKIP_RE =
  /\b(arbitration|class action|jury|intellectual property|indemnif|governing law|disclaimer of implied|limitation of liability|privacy|sweepstakes|contests?|user content|license|severability|copyright|third-party links|termination|electronic communications)\b/i;

function extractMainHtml(html, path) {
  let body = html;
  if (path.startsWith("/policies/")) {
    const i = html.indexOf("shopify-policy__body");
    if (i < 0) return null;
    const end = html.indexOf("</main>", i);
    body = html.slice(html.lastIndexOf("<", i), end > 0 ? end : i + 300000);
  } else {
    const m = html.match(/<main[\s\S]*?<\/main>/i);
    if (!m) return null;
    body = m[0];
  }
  return body
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<form[\s\S]*?<\/form>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
}

// HTML → ordered blocks [{heading:boolean, text}]
function htmlToBlocks(html) {
  const marked = html
    .replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi, (_, t) => `\n§H§${stripHtmlFlat(t)}\n`)
    .replace(/<button[^>]*>([\s\S]*?)<\/button>/gi, (_, t) => `\n§H§${stripHtmlFlat(t)}\n`)
    .replace(/<li[^>]*>/gi, "\n• ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|summary|details|section|ul|ol)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  const lines = decodeEntities(marked)
    .split(/\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l && l !== "•" && l !== "§H§");
  const blocks = [];
  for (const line of lines) {
    if (line.startsWith("§H§")) {
      blocks.push({ heading: true, text: line.slice(3).trim() });
    } else if (line.length <= 60 && !/[.:;,!?]$/.test(line) && !line.startsWith("•") && /^[A-Z0-9"“(]/.test(line)) {
      // short title-ish line, e.g. "Returns", "Refunds (if applicable)", "General Warranty Exclusions"
      blocks.push({ heading: true, text: line });
    } else {
      blocks.push({ heading: false, text: line });
    }
  }
  return blocks;
}

function splitSentences(text) {
  const raw = (text.match(/[^.!?]+(?:[.!?]+["”')\]]*|$)\s*/g) || [text]).map((x) => x.trim()).filter(Boolean);
  // keep a question sentence glued to the sentence that answers it
  const parts = [];
  for (let i = 0; i < raw.length; i++) {
    if (/\?$/.test(raw[i]) && i + 1 < raw.length && (raw[i] + " " + raw[i + 1]).length <= MAX_CHUNK) {
      parts.push(`${raw[i]} ${raw[i + 1]}`);
      i++;
    } else parts.push(raw[i]);
  }
  const out = [];
  for (const s of parts) {
    if (s.length <= MAX_CHUNK) {
      out.push(s);
      continue;
    }
    // hard split at word boundary
    let rest = s;
    while (rest.length > MAX_CHUNK) {
      let cut = rest.lastIndexOf(" ", MAX_CHUNK - 1);
      if (cut < 200) cut = MAX_CHUNK - 1;
      out.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) out.push(rest);
  }
  return out;
}

// Pack a section's paragraphs into ≤MAX_CHUNK chunks, breaking at paragraph then sentence.
function packSection(paragraphs) {
  // Keep short sub-questions (e.g. "How long does this warranty last?") attached to their answer.
  const merged = [];
  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i];
    if (p.length <= 120 && /\?$/.test(p) && i + 1 < paragraphs.length) {
      paragraphs[i + 1] = `${p} ${paragraphs[i + 1]}`;
      continue;
    }
    merged.push(p);
  }
  paragraphs = merged;
  const units = [];
  for (const p of paragraphs) {
    if (p.length <= MAX_CHUNK) units.push({ text: p, para: true });
    else for (const s of splitSentences(p)) units.push({ text: s, para: false });
  }
  const chunks = [];
  let cur = "";
  for (const u of units) {
    const sep = cur ? (u.para ? "\n" : " ") : "";
    if ((cur + sep + u.text).length <= MAX_CHUNK) cur += sep + u.text;
    else {
      if (cur) chunks.push(cur);
      cur = u.text;
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
}

function blocksToSections(blocks, label) {
  const sections = [];
  let cur = { heading: null, paragraphs: [] };
  for (const b of blocks) {
    if (b.heading) {
      if (cur.paragraphs.length) sections.push(cur);
      else if (cur.heading && b.text) {
        // consecutive headings: keep the more specific (latest) one but remember parent
        cur = { heading: b.text, parent: cur.heading, paragraphs: [] };
        continue;
      }
      cur = { heading: b.text, parent: null, paragraphs: [] };
    } else {
      cur.paragraphs.push(b.text);
    }
  }
  if (cur.paragraphs.length) sections.push(cur);
  return sections.map((s) => ({ ...s, label }));
}

function slugify(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

async function buildKnowledgeDocs(cfg) {
  const crawled = [];
  const seenContent = new Set();
  const docs = [];
  const fetchedPages = [];
  for (const pg of POLICY_PAGES) {
    await sleep(DELAY_MS);
    const r = await get(`https://${cfg.domain}${pg.path}`, "text/html,application/xhtml+xml");
    fetchedPages.push({ path: pg.path, status: r.status });
    if (!r.ok) continue;
    // Shopify redirects missing policies to "/" sometimes; require same path.
    if (!new URL(r.url).pathname.startsWith(pg.path)) continue;
    const main = extractMainHtml(r.text, pg.path);
    if (!main) continue;
    const blocks = htmlToBlocks(main);
    const sections = blocksToSections(blocks, pg.label);
    const sourceUrl = `https://${cfg.domain}${pg.path}`;

    // Build candidate chunks per section, with relevance score.
    const cands = [];
    sections.forEach((s, si) => {
      const heading = s.heading || null;
      const all = `${heading || ""} ${s.paragraphs.join(" ")}`;
      if (OFF_VERTICAL_SECTION_RE.test(heading || "")) return;
      if (pg.kind === "tos" || pg.kind === "warranty") {
        if (LEGAL_SKIP_RE.test(heading || "") || (pg.kind === "tos" && LEGAL_SKIP_RE.test(all.slice(0, 300)))) return;
      }
      let score = (all.match(RELEVANT_RE) || []).length / Math.max(1, Math.sqrt(all.length / 400));
      if (
        pg.kind === "faq" &&
        !/wonder oven/i.test(heading || "") &&
        /\b(ship|shipping|order|warranty|manufactured|made of|non-toxic|teflon|forever chemicals|discount|induction|go in the oven|oven-safe|dishwasher)\b/i.test(heading || "")
      )
        score += 3;
      if (process.env.DEBUG_DOCS) console.log(`  [score] ${pg.kind} ${score.toFixed(2)} ${heading}`);
      const chunks = packSection(s.paragraphs).filter((c) => c.length >= 40 || s.paragraphs.length === 1);
      // Cap very long sections (keep the first 3 chunks — they carry the substance).
      const kept = chunks.slice(0, pg.sectionCap);
      cands.push({ si, heading, parent: s.parent, score: score / Math.sqrt(Math.max(1, kept.length)), chunks: kept });
    });

    // Select sections by relevance within page budget (whole-section granularity), keep doc order.
    let budget = pg.budget;
    const chosen = new Set();
    const order = pg.kind === "shipping" || pg.kind === "refund" ? cands : [...cands].sort((a, b) => b.score - a.score);
    for (const c of order) {
      if (c.score <= 0 && pg.kind !== "shipping" && pg.kind !== "refund") continue;
      const fresh = c.chunks.filter((t) => !seenContent.has(t.replace(/\s+/g, " ").toLowerCase()));
      if (!fresh.length) continue;
      if (fresh.length > budget) continue;
      budget -= fresh.length;
      chosen.add(c.si);
      c.fresh = fresh;
      fresh.forEach((t) => seenContent.add(t.replace(/\s+/g, " ").toLowerCase()));
      if (budget <= 0) break;
    }
    for (const c of cands) {
      if (!chosen.has(c.si)) continue;
      const head = c.heading && c.heading.toLowerCase() !== pg.label.toLowerCase() ? c.heading : null;
      c.fresh.forEach((content, idx) => {
        const base = head ? `${pg.label} – ${head}` : `${pg.label}`;
        const phrase = describeChunk(content);
        let topic;
        if (phrase) topic = head ? `${base}: ${phrase}` : `${pg.label} – ${phrase}`;
        else topic = c.fresh.length > 1 || !head ? `${base} (part ${idx + 1})` : base;
        docs.push({
          id: `${cfg.slug}-${slugify(pg.label)}-${slugify(head || "general")}-${idx + 1}`,
          topic,
          source: "policy_crawl",
          source_url: sourceUrl,
          content,
        });
      });
    }
    crawled.push({ path: pg.path, sections: sections.length, chosen: chosen.size });
  }
  // Ensure unique topics and ids
  const topicCount = new Map();
  for (const d of docs) topicCount.set(d.topic, (topicCount.get(d.topic) || 0) + 1);
  const topicSeen = new Map();
  for (const d of docs) {
    if (topicCount.get(d.topic) > 1) {
      const n = (topicSeen.get(d.topic) || 0) + 1;
      topicSeen.set(d.topic, n);
      d.topic = `${d.topic} (part ${n})`;
    }
  }
  const idCount = new Map();
  for (const d of docs) {
    const n = (idCount.get(d.id) || 0) + 1;
    idCount.set(d.id, n);
    if (n > 1) d.id = `${d.id}-${n}`;
  }
  return { docs: docs.slice(0, MAX_DOCS), crawled, fetchedPages };
}

// ---------------------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------------------
async function probe(c) {
  const res = await fetchProducts(c.domain);
  if (!res.ok) return { ...c, ok: false, reason: `HTTP ${res.status}${res.error ? ` (${res.error})` : ""}`, res };
  const prods = res.products;
  const cook = prods.filter((p) => isCookwareProduct(p) && !isOffVertical(p) && !noiseReason(p));
  const share = prods.length ? cook.length / prods.length : 0;
  const ok = prods.length >= 40 && cook.length >= 40 && share >= 0.5;
  return {
    ...c,
    ok,
    reason: `${prods.length} products, ${cook.length} cookware-ish (${Math.round(share * 100)}%)`,
    res,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const probeOnly = args.includes("--probe");
  const di = args.indexOf("--domain");
  const list = di >= 0 ? CANDIDATES.filter((c) => c.domain === args[di + 1]) : CANDIDATES;
  if (!list.length) throw new Error("unknown --domain");

  const report = [];
  let chosen = null;
  for (const c of list) {
    const r = await probe(c);
    report.push({ domain: c.domain, ok: r.ok, reason: r.reason });
    console.log(`[probe] ${c.domain}: ${r.ok ? "OK" : "skip"} — ${r.reason}`);
    if (r.ok && !chosen) {
      chosen = r;
      if (!probeOnly) break;
    }
    await sleep(DELAY_MS);
  }
  if (probeOnly) return;
  if (!chosen) {
    console.log("ALL CANDIDATES FAILED");
    console.log(JSON.stringify(report, null, 2));
    process.exit(2);
  }

  const cfg = chosen;
  const raw = chosen.res.products;

  // Verify store currency via /meta.json (public Shopify endpoint).
  await sleep(DELAY_MS);
  const meta = await get(`https://${cfg.domain}/meta.json`);
  let shopCurrency = null;
  try {
    shopCurrency = JSON.parse(meta.text).currency || null;
  } catch {}
  if (shopCurrency && shopCurrency !== "USD") throw new Error(`Store currency is ${shopCurrency}, not USD`);

  const dropped = { non_product: [], zero_price: [], bundle_placeholder: [], off_vertical: [] };
  const keep = [];
  for (const p of raw) {
    const nr = noiseReason(p);
    if (nr) {
      dropped[nr].push(p.title);
      continue;
    }
    if (isOffVertical(p)) {
      dropped.off_vertical.push(p.title);
      continue;
    }
    keep.push(p);
  }

  const handles = new Set(keep.map((p) => p.handle));
  const colMap = await fetchCollectionsIndex(cfg.domain, handles);
  const offers = keep.map((p) => toOffer(p, cfg, colMap));

  const { docs, crawled, fetchedPages } = await buildKnowledgeDocs(cfg);

  const outDir = join(OUT_ROOT, cfg.slug);
  mkdirSync(outDir, { recursive: true });
  const prices = offers.flatMap((o) => [o.price_min, o.price_max]);
  const storeMeta = {
    slug: cfg.slug,
    name: cfg.name,
    domain: cfg.domain,
    vertical: "cookware",
    currency: "USD",
    currency_symbol: "$",
    tagline: cfg.tagline || `${cfg.name} cookware`,
    connector: "Shopify /products.json + policy crawl",
    ingested_at: new Date().toISOString(),
    raw_products_fetched: raw.length,
    clean_offers_count: offers.length,
    in_stock_count: offers.filter((o) => o.available).length,
    knowledge_docs_count: docs.length,
    price_range: { min: Math.min(...prices), max: Math.max(...prices) },
    dropped_counts: Object.fromEntries(Object.entries(dropped).map(([k, v]) => [k, v.length])),
  };
  writeFileSync(join(outDir, "store_meta.json"), JSON.stringify(storeMeta, null, 2));
  writeFileSync(join(outDir, "offers.json"), JSON.stringify(offers, null, 2));
  writeFileSync(join(outDir, "knowledge_docs.json"), JSON.stringify(docs, null, 2));

  console.log("\n=== SUMMARY ===");
  console.log(`domain=${cfg.domain} slug=${cfg.slug} shop_currency=${shopCurrency}`);
  console.log(
    `raw=${raw.length} clean=${offers.length} in_stock=${storeMeta.in_stock_count} docs=${docs.length} price=$${storeMeta.price_range.min}–$${storeMeta.price_range.max}`,
  );
  console.log("dropped:", JSON.stringify(dropped));
  console.log("collections tagged on", offers.filter((o) => o.collections.length).length, "offers");
  console.log("policy pages:", JSON.stringify(fetchedPages), JSON.stringify(crawled));
  console.log("\nSample titles:");
  const core = offers.filter((o) => /\b(pan|pot|set|wok|skillet|duo|trio|knife|bakeware|griddle)\b/i.test(o.title));
  const sample = [...core, ...offers.filter((o) => !core.includes(o))];
  const step = Math.max(1, Math.floor(core.length / 15));
  const picks = core.length >= 15 ? core.filter((_, i) => i % step === 0).slice(0, 15) : sample.slice(0, 15);
  for (const o of picks)
    console.log(`  ${o.title} — $${o.price_min}${o.price_max !== o.price_min ? `–$${o.price_max}` : ""}${o.available ? "" : " (OOS)"}`);
  console.log("\nDoc topics:");
  for (const d of docs) console.log(`  [${d.content.length}] ${d.topic}`);
  console.log(`\nWrote ${outDir}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
