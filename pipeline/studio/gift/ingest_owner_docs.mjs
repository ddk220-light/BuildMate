// Ingest Zoci Voci owner-provided knowledge (policies, sales guide, Telepathy KB, relationship collections,
// blogs, pincode delivery times) into the studio data + store profile used by the Gift Builder.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..", "..");
const SLUG = "zocivoci";
const DATA_DIR = join(ROOT, "research", "studio-data", SLUG);
const OWNER_DIR = join(ROOT, "research", "zocivoci-owner-docs");
const EXTRACTED = join(OWNER_DIR, "extracted");
const RAW = join(OWNER_DIR, "Zoci Voci Chat Bot");

function sectionsByHeading(md) {
  const out = [];
  let cur = { title: "_preamble", lines: [] };
  for (const line of md.split(/\r?\n/)) {
    const m = line.match(/^##\s+(.*)$/);
    if (m) {
      out.push(cur);
      cur = { title: m[1].trim(), lines: [] };
    } else {
      cur.lines.push(line);
    }
  }
  out.push(cur);
  return out.map((s) => ({ title: s.title, text: s.lines.join("\n").trim() }));
}

function pick(sections, title) {
  return sections.find((s) => s.title.toLowerCase() === title.toLowerCase())?.text || "";
}

function doc(id, topic, content, source_url = "https://zocivoci.com/policies") {
  return { id: `${SLUG}-owner-${id}`, topic, source: "owner_upload", source_url, content: content.trim().slice(0, 24000) };
}

// ---------- 1. Policies ----------
const policiesMd = readFileSync(join(EXTRACTED, "Policies.md"), "utf-8");
const pol = sectionsByHeading(policiesMd);
const supportRaw = pick(pol, "Support");
const sameDayRaw = pick(pol, "Same day personalized gifts in Ahmedabad").split(/Last updated:/)[0].trim();
const shippingPolicy = ["Delivery Estimates", "Standard Delivery (Free)", "Express Delivery (+₹99)", "Cash on Delivery (COD) (+₹300)", "Delivery Timelines"]
  .map((t) => `${t}:\n${pick(pol, t)}`)
  .join("\n\n");
const intlA = pick(pol, "International Shipping");
const intlB = (policiesMd.match(/International Shipping:[^\n]+/) || [""])[0];

const policyDocs = [
  doc("returns", "Returns & free replacement policy (official)", `${pick(pol, "Return Policy")}\n\nWe do not accept returns. Damaged, defective, design, craftsmanship or light-related issues get a FREE replacement within 7 days of delivery.`),
  doc("warranty", "1-year warranty & support contacts (official)", `${pick(pol, "Warranty & Support")}\n\nSupport channels:\n${supportRaw}`),
  doc("shipping", "Shipping, Express (+₹99) & COD (+₹300) rules (official)", `${pick(pol, "Shipping & Delivery time")}\n\n${shippingPolicy}`),
  doc(
    "personalized",
    "Personalized orders: timelines, approvals & cancellation (official)",
    `${pick(pol, "Shipping & Delivery time").split("Personalized products:")[1] || ""}\n\n${pick(pol, "Personalized Products")}`
  ),
  doc("sameday", "Same-day delivery in Ahmedabad (official)", sameDayRaw),
  doc("international", "International shipping (official)", `${intlA}\n\n${intlB}`),
];

// ---------- 2. Sales assistant guide ----------
const salesMd = readFileSync(join(EXTRACTED, "Sales assistance.md"), "utf-8");
const salesDoc = doc("sales-guide", "Sales assistant guide: gift consultant framework (owner)", salesMd, "https://zocivoci.com");

// ---------- 3. Telepathy Lamps KB (chunked) ----------
const kbMd = readFileSync(join(EXTRACTED, "Telepathy Lamps - Knowledge Base.md"), "utf-8");
const kbSections = sectionsByHeading(kbMd);
const kbDocs = [];
let buf = [];
let bufTitle = "Telepathy Lamps – platform overview";
let part = 1;
const flush = () => {
  const content = buf.join("\n").trim();
  if (content.length > 200) {
    kbDocs.push(doc(`telepathy-${String(kbDocs.length + 1).padStart(2, "0")}`, `${bufTitle}${part > 1 ? ` (part ${part})` : ""}`, content, "https://zocivoci.com/collections/telepathy-lamps"));
  }
  buf = [];
};
for (const s of kbSections) {
  const isProductStart = /Complete Product Knowledge Base|^Document \d+/i.test(s.title);
  if (isProductStart && buf.length) {
    flush();
    part = 1;
    bufTitle = s.title.replace(/^Document \d+$/i, "Telepathy Lamps").replace(/–\s*Complete Product Knowledge Base/i, "– product guide");
  }
  const block = `### ${s.title}\n${s.text}`;
  if (buf.join("\n").length + block.length > 5500) {
    flush();
    part += 1;
  }
  buf.push(block);
}
flush();

// ---------- 4. Relationship-wise recommended collections ----------
const rel = JSON.parse(readFileSync(join(EXTRACTED, "Relationship wise product recommendations.json"), "utf-8"));
const relRows = Object.values(rel)[0];
const offers = JSON.parse(readFileSync(join(DATA_DIR, "offers.json"), "utf-8"));
const idByHandle = new Map(offers.map((o) => [String(o.url || "").split("/products/")[1]?.split(/[?#]/)[0], String(o.product_id)]));
const offerIds = new Set(offers.map((o) => String(o.product_id)));
const recipientKeyMap = { wife: ["wife"], husband: ["husband"], "girlfriend/boyfriend": ["girlfriend", "boyfriend", "partner"], dad: ["dad"], mom: ["mom"], sister: ["sister"], brother: ["brother"] };

async function fetchCollectionIds(handle) {
  const ids = [];
  for (let page = 1; page <= 3; page++) {
    const res = await fetch(`https://zocivoci.com/collections/${handle}/products.json?limit=250&page=${page}`, { headers: { "User-Agent": "BuildMate-Studio/1.0" } });
    if (!res.ok) break;
    const j = await res.json();
    const prods = j.products || [];
    for (const p of prods) if (offerIds.has(String(p.id))) ids.push(String(p.id));
    if (prods.length < 250) break;
  }
  return ids;
}

const recipient_boosts = {};
const relLines = [];
for (const row of relRows) {
  const label = String(row[0] || "").trim();
  const keys = recipientKeyMap[label.toLowerCase()] || [label.toLowerCase()];
  const ids = [];
  const links = row.slice(1).filter(Boolean);
  for (const url of links) {
    const coll = url.match(/\/collections\/([^/?#]+)/);
    const prod = url.match(/\/products\/([^/?#]+)/);
    if (coll) {
      const got = await fetchCollectionIds(coll[1]);
      ids.push(...got);
      relLines.push(`- ${label}: collection ${url} (${got.length} products)`);
    } else if (prod) {
      const pid = idByHandle.get(prod[1]);
      if (pid) ids.push(pid);
      relLines.push(`- ${label}: featured product ${url}`);
    }
  }
  const uniq = [...new Set(ids)];
  for (const k of keys) recipient_boosts[k] = [...new Set([...(recipient_boosts[k] || []), ...uniq])];
}
const relDoc = doc(
  "recipient-collections",
  "Recipient-wise recommended collections (owner)",
  `Owner-curated starting points by relationship:\n${relLines.join("\n")}\n\nFor girlfriend/boyfriend (especially long-distance), Telepathy Voicy and Telepathy friendship lamps are owner favourites.`,
  "https://zocivoci.com/collections"
);

// ---------- 5. Blog / gift guides ----------
const blogs = JSON.parse(readFileSync(join(EXTRACTED, "Blogs - Zoci Voci.json"), "utf-8"));
const blogRows = Object.values(blogs)[0].slice(1);
const blogLines = blogRows
  .filter((r) => r[7] && /done/i.test(String(r[6] || "done")))
  .map((r) => {
    const url = String(r[7]).replace(/^https?:\/\/[^/]+/, "https://zocivoci.com");
    return `- ${String(r[3] || r[2]).trim()} — ${url}`;
  })
  .slice(0, 50);
const blogDoc = doc("gift-guides", "Gift guides & blog articles (owner)", `Helpful Zoci Voci gift guides to share when relevant:\n${blogLines.join("\n")}`, "https://zocivoci.com/blogs");

// ---------- 6. Pincode delivery table ----------
const pinCsv = readFileSync(join(RAW, "Pincode based delivery times.csv"), "utf-8").replace(/^\uFEFF/, "").split(/\r?\n/);
const pincodes = {};
for (const line of pinCsv.slice(1)) {
  if (!line.trim()) continue;
  const [pin, exp, std, cod] = line.split(",").map((x) => x.trim());
  if (!/^[1-9]\d{5}$/.test(pin)) continue;
  const n = (v) => (v && /^\d+$/.test(v) ? parseInt(v, 10) : null);
  pincodes[pin] = [n(exp), n(std), n(cod)];
}
writeFileSync(join(DATA_DIR, "pincodes.json"), JSON.stringify(pincodes), "utf-8");

// ---------- 7. Write knowledge docs (owner docs first, authoritative) ----------
const docsPath = join(DATA_DIR, "knowledge_docs.json");
const existing = JSON.parse(readFileSync(docsPath, "utf-8")).filter((d) => d.source !== "owner_upload");
const ownerDocs = [...policyDocs, salesDoc, relDoc, blogDoc, ...kbDocs];
writeFileSync(docsPath, JSON.stringify([...ownerDocs, ...existing], null, 2), "utf-8");

// ---------- 8. Store profile: owner guidance ----------
const profPath = join(DATA_DIR, "store_profile.json");
const profile = JSON.parse(readFileSync(profPath, "utf-8"));
profile.owner_notes =
  "Be a gifting consultant, not a salesperson. Golden rule: understand recipient, occasion, timeline (when it's needed) and the gift experience before recommending. Ask budget as 'around ₹1000, ₹2000, or something premium?'. Max 3 options: best match, alternative, premium upgrade only if it genuinely improves the gift. Always explain why it suits this recipient; lead with benefits, never 'bestseller'. Lamps: music lovers→Bluetooth speaker base; office/farewell/parents/minimal→warm white; bedroom/anniversary/wedding→RGB; colourful photos→HD UV print; elegant/wedding portraits→B&W engraving. No good photo→caricature, name lamp, Telepathy or Voicy lamp. Urgent→only items that arrive in time. Warm, confident, never pushy.";
profile.tone = "Warm, helpful, confident, professional and conversational; never scripted or pushy.";
profile.personalization_focus = "Handcrafted photo + text keepsakes (engraved/UV-printed lamps, caricatures, nameplates) with the right base/print variant for the recipient.";
profile.lead_time_note = "Free standard delivery; Express +₹99 on eligible PINs; COD +₹300 (not for LED nameplates, jewellery or items above ₹3,000). Personalized items are handcrafted (~1 day) before shipping; nameplate designs need same-day approval.";
profile.recipient_boosts = recipient_boosts;
profile.no_photo_alternatives = ["caricature", "name lamp", "telepathy", "voicy"];
profile.budget_chips = [1000, 2000];
profile.express_fee = 99;
profile.cod_fee = 300;
profile.cod_max_price = 3000;
writeFileSync(profPath, JSON.stringify(profile, null, 2), "utf-8");

console.log(
  JSON.stringify(
    {
      owner_docs: ownerDocs.length,
      policy_docs: policyDocs.map((d) => `${d.topic} (${d.content.length})`),
      kb_docs: kbDocs.map((d) => `${d.topic} (${d.content.length})`),
      recipient_boosts: Object.fromEntries(Object.entries(recipient_boosts).map(([k, v]) => [k, v.length])),
      blog_links: blogLines.length,
      pincodes: Object.keys(pincodes).length,
      total_docs: ownerDocs.length + existing.length,
    },
    null,
    1
  )
);
