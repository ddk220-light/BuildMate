// Store onboarding: builds research/commerce-data/stores/<slug>/{manifest.json, specs.json, policy_chunks.json}
// - specs: skill-pack-driven attribute extraction (gemini-helium) or mapping from existing tags
// - policies: atomic <= 400-char chunks
// Usage: node packages/commerce-core/scripts/onboard_store.mjs [slug ...]   (default: all)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { callGeminiInteraction, extractJsonSafe, getUsageSummary } from "../../../pipeline/studio/gemma/gemini_client.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PKG = resolve(__dirname, "..");
const ROOT = resolve(PKG, "..", "..");
const SRC = join(ROOT, "research", "studio-data");
const OUT = join(ROOT, "research", "commerce-data", "stores");
const rj = (p) => JSON.parse(readFileSync(p, "utf-8").replace(/^\uFEFF/, ""));

const UNIVERSAL_EXTRACT = [
  { name: "summary", type: "string", description: "<= 18 words: what it is and who/what it's best for (benefit first)" },
  { name: "role", type: "string", description: "primary | accessory | consumable | addon | kit" },
  { name: "pack_qty", type: "number", description: "number of units in one purchase (1 unless it's a pack/set of identical units)" },
  { name: "prep_days", type: "number", description: "extra made-to-order preparation days before shipping (0 if ready to ship)" },
  { name: "export_flags", type: "string[]", description: "subset of: lithium_battery, fragile, perishable, liquid, sharp_blade, oversized" },
];

const STORES = {
  zocivoci: {
    manifest: {
      name: "Zoci Voci", domain: "zocivoci.com", locale: "en-IN", currency: "INR", currency_symbol: "₹",
      tagline: "Personalized photo lamps, caricatures, nameplates & wall collages",
      brand_voice: "Warm, helpful, confident, conversational gifting consultant; never scripted or pushy.",
      skills: ["gifting"], mode_weights: { taste: 0.8, tradeoff: 0.05, compatibility: 0.15 },
      fulfillment: {
        ship_from_country: "IN",
        domestic: { standard_days: 4, express_days: 2, express_fee: 99, shipping_fee: 0, free_shipping_over: null },
        cod: { enabled: true, fee: 300, max_cart: 3000, excluded_keywords: ["nameplate", "name plate", "jewel"] },
        international: { allowed: true, countries: ["*"], blocked_flags: [], days: null, note: "International orders get a shipping quote by email (qc.zvlamps@gmail.com) before payment." },
        postal_table: "research/studio-data/zocivoci/pincodes.json",
        same_day: { cities: ["ahmedabad"], fee: null, cutoff: null, label: "same-day delivery in Ahmedabad" },
      },
    },
    specsFrom: "gift_tags", personalizedPrepDays: 1, ownerNotesFromProfile: true,
  },
  lemonade: {
    manifest: {
      name: "Lemonade", domain: "lemonadeshop.in", locale: "en-IN", currency: "INR", currency_symbol: "₹",
      tagline: "Bespoke personalised stationery, monograms, stamps & embossers",
      brand_voice: "Bespoke, elegant and warm; quiet luxury and personal touch.",
      skills: ["gifting"], mode_weights: { taste: 0.7, tradeoff: 0.15, compatibility: 0.15 },
      fulfillment: {
        ship_from_country: "IN",
        domestic: { standard_days: 5, express_days: null, express_fee: null, shipping_fee: 100, free_shipping_over: 1999 },
        cod: null, international: null, postal_table: null, same_day: null,
      },
    },
    specsFrom: "gift_tags", personalizedPrepDays: 8, ownerNotesFromProfile: true,
  },
  confetti: {
    manifest: {
      name: "Confetti Gifts", domain: "confettigifts.in", locale: "en-IN", currency: "INR", currency_symbol: "₹",
      tagline: "Curated gift boxes & hampers for every occasion",
      brand_voice: "Joyful, upbeat curator of thoughtful gift boxes.",
      skills: ["gifting"], mode_weights: { taste: 0.85, tradeoff: 0.05, compatibility: 0.1 },
      fulfillment: {
        ship_from_country: "IN",
        domestic: { standard_days: 5, express_days: null, express_fee: null, shipping_fee: 0, free_shipping_over: null },
        cod: null, international: null, postal_table: null,
        same_day: { cities: ["bangalore", "bengaluru", "delhi", "new delhi"], fee: null, cutoff: null, label: "24-hour city delivery (selected products)" },
      },
    },
    specsFrom: "gift_tags", personalizedPrepDays: 2, ownerNotesFromProfile: true,
  },
  robocraze: {
    manifest: {
      name: "Robocraze", domain: "robocraze.com", locale: "en-IN", currency: "INR", currency_symbol: "₹",
      tagline: "Electronics components, Arduino & Raspberry Pi kits for makers and students",
      brand_voice: "Knowledgeable, practical maker-store tech advisor; precise and friendly.",
      skills: ["maker_electronics"], mode_weights: { taste: 0.05, tradeoff: 0.25, compatibility: 0.7 },
      fulfillment: {
        ship_from_country: "IN",
        domestic: { standard_days: 5, express_days: null, express_fee: null, shipping_fee: null, free_shipping_over: null },
        cod: null, international: null, postal_table: null, same_day: null,
      },
    },
    specsFrom: "llm", skills: ["maker_electronics"],
  },
  pimoroni: {
    manifest: {
      name: "Pimoroni", domain: "shop.pimoroni.com", locale: "en-GB", currency: "GBP", currency_symbol: "£",
      tagline: "Raspberry Pi, Pico, LEDs and maker kits from Sheffield",
      brand_voice: "Playful, enthusiastic, maker-to-maker British voice; clear and accurate.",
      skills: ["maker_electronics", "gifting"], mode_weights: { taste: 0.15, tradeoff: 0.3, compatibility: 0.55 },
      fulfillment: {
        ship_from_country: "GB",
        domestic: { standard_days: 3, express_days: 1, express_fee: null, shipping_fee: null, free_shipping_over: null },
        cod: { enabled: false },
        international: { allowed: true, countries: ["*"], blocked_flags: ["lithium_battery"], days: null, note: "Ships to the US, Canada, Australia, New Zealand and many European countries; platform carrier rule: standalone lithium batteries can't go by international air." },
        postal_table: null, same_day: null,
      },
    },
    specsFrom: "llm", skills: ["maker_electronics", "gifting"],
  },
  ourplace: {
    manifest: {
      name: "Our Place", domain: "fromourplace.com", locale: "en-US", currency: "USD", currency_symbol: "$",
      tagline: "Non-toxic multi-tasking cookware and countertop appliances",
      brand_voice: "Warm, inclusive, design-forward home-cooking brand; friendly and clear.",
      skills: ["cookware"], mode_weights: { taste: 0.2, tradeoff: 0.6, compatibility: 0.2 },
      fulfillment: {
        ship_from_country: "US",
        domestic: { standard_days: 5, express_days: null, express_fee: null, shipping_fee: null, free_shipping_over: 135 },
        cod: { enabled: false }, international: null, postal_table: null, same_day: null,
      },
    },
    specsFrom: "llm", skills: ["cookware"],
  },
};

function chunkText(text, max = 400) {
  const flat = String(text || "").replace(/\s+/g, " ").trim();
  if (flat.length <= max) return [flat];
  const sentences = flat.split(/(?<=[.!?])\s+(?=[A-Z0-9#*"(\-–])/);
  const out = [];
  let cur = "";
  for (const s of sentences) {
    if (s.length > max) {
      if (cur) out.push(cur), (cur = "");
      for (let i = 0; i < s.length; i += max) out.push(s.slice(i, i + max));
      continue;
    }
    if ((cur + " " + s).trim().length > max) {
      out.push(cur.trim());
      cur = s;
    } else cur = (cur + " " + s).trim();
  }
  if (cur) out.push(cur.trim());
  return out.filter((c) => c.length > 20);
}

function buildPolicyChunks(slug) {
  const docs = rj(join(SRC, slug, "knowledge_docs.json"));
  const chunks = [];
  const seen = new Set();
  for (const d of docs) {
    if (d.source === "auto_profile") continue;
    const parts = chunkText(d.content);
    parts.forEach((t, i) => {
      const key = t.toLowerCase().slice(0, 160);
      if (seen.has(key)) return;
      seen.add(key);
      chunks.push({ id: `${slug}-p${String(chunks.length + 1).padStart(3, "0")}`, topic: parts.length > 1 ? `${d.topic} (part ${i + 1})` : d.topic, text: t, source: d.source || "policy" });
    });
  }
  return chunks;
}

function specsFromGiftTags(slug, cfg) {
  const tags = rj(join(SRC, slug, "gift_tags.json"));
  const offers = rj(join(SRC, slug, "offers.json"));
  const out = {};
  for (const o of offers) {
    const t = tags[String(o.product_id)];
    if (!t) continue;
    const pers = t.personalization || "none";
    out[String(o.product_id)] = {
      summary: t.gift_summary || null,
      role: t.role === "addon" ? "addon" : "primary",
      pack_qty: 1,
      prep_days: pers === "none" ? 0 : cfg.personalizedPrepDays,
      export_flags: [],
      recipients: t.recipients || [],
      occasions: t.occasions || [],
      vibes: t.vibes || [],
      personalization: pers,
      requires_photo: pers === "photo" || pers === "photo_text",
    };
  }
  return out;
}

async function specsFromLlm(slug, cfg) {
  const offers = rj(join(SRC, slug, "offers.json"));
  const attrs = [...UNIVERSAL_EXTRACT];
  for (const sk of cfg.skills) {
    const m = rj(join(PKG, "skills", sk, "skill.json"));
    for (const a of m.extract) if (!attrs.some((x) => x.name === a.name)) attrs.push(a);
  }
  const attrSpec = attrs.map((a) => `- ${a.name} (${a.type}${a.enum ? `; one of: ${a.enum.join("|")}` : ""}): ${a.description}`).join("\n");
  // Store-wide facts (FAQ/policy chunks) often state attributes for whole product lines.
  const STOP = new Set(["this", "that", "with", "from", "only", "when", "used", "more", "than", "what", "your", "have", "does", "into", "also", "each", "some", "none", "type", "true", "false", "short", "note", "main", "extra", "days", "units", "pack", "best"]);
  const kw = new Set(attrs.flatMap((a) => [...a.name.split("_"), ...a.description.toLowerCase().split(/[^a-z]+/)]).filter((w) => w.length >= 4 && !STOP.has(w)));
  const chunksPath = join(OUT, slug, "policy_chunks.json");
  const facts = existsSync(chunksPath)
    ? rj(chunksPath)
        .map((c) => ({ c, sc: [...kw].filter((w) => (c.topic + " " + c.text).toLowerCase().includes(w)).length }))
        .filter((x) => x.sc >= 1)
        .sort((a, b) => b.sc - a.sc)
        .slice(0, 14)
        .map((x) => `- ${x.c.text}`)
    : [];
  const system = `You extract normalized product attributes for a shopping assistant. Use ONLY facts stated or clearly implied by the title, tags, options, description, or the STORE-WIDE FACTS below (which may apply to whole product lines, e.g. "every pan is X" — apply them when the product clearly falls under them). If an attribute is unknown or not applicable, omit it (never guess numbers). Return ONLY JSON: {"<product_id>": {<attribute>: <value>, ...}, ...}.
Attributes:
${attrSpec}${facts.length ? `\n\nSTORE-WIDE FACTS:\n${facts.join("\n")}` : ""}`;
  const out = {};
  const batches = [];
  for (let i = 0; i < offers.length; i += 10) batches.push(offers.slice(i, i + 10));
  let done = 0;
  const worker = async () => {
    while (batches.length) {
      const b = batches.shift();
      const input = b
        .map((o) => `PRODUCT ${o.product_id}\nTitle: ${o.title}\nTags: ${(o.tags || []).slice(0, 12).join(", ")}\nOptions: ${(o.options || []).filter((x) => x.name !== "Title").map((x) => `${x.name}=${x.values.slice(0, 8).join("/")}`).join("; ")}\nPrice: ${o.price_min}\nDescription: ${String(o.description_text || "").replace(/\s+/g, " ").slice(0, 700)}`)
        .join("\n\n");
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const r = await callGeminiInteraction({ model: "gemini-helium", system, input, json: true, thinkingLevel: "minimal", temperature: 0.1, maxOutputTokens: 6000 });
          const j = extractJsonSafe(r.text) || {};
          for (const o of b) if (j[String(o.product_id)]) out[String(o.product_id)] = j[String(o.product_id)];
          break;
        } catch (e) {
          if (attempt === 1) console.log(`  batch failed: ${String(e).slice(0, 160)}`);
        }
      }
      done += b.length;
      process.stdout.write(`  ${slug}: ${done}/${offers.length}\r`);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  console.log(`  ${slug}: extracted specs for ${Object.keys(out).length}/${offers.length}`);
  return out;
}

async function onboard(slug) {
  const cfg = STORES[slug];
  if (!cfg) throw new Error(`no config for ${slug}`);
  const dir = join(OUT, slug);
  mkdirSync(dir, { recursive: true });
  const manifest = {
    slug,
    ...cfg.manifest,
    data: { offers: `research/studio-data/${slug}/offers.json`, specs: `research/commerce-data/stores/${slug}/specs.json`, policies: `research/commerce-data/stores/${slug}/policy_chunks.json` },
    adapter: null,
  };
  if (cfg.ownerNotesFromProfile && existsSync(join(SRC, slug, "store_profile.json"))) {
    const p = rj(join(SRC, slug, "store_profile.json"));
    if (p.owner_notes) manifest.owner_notes = String(p.owner_notes).slice(0, 900);
  }
  writeFileSync(join(dir, "manifest.json"), JSON.stringify(manifest, null, 2));
  const chunks = buildPolicyChunks(slug);
  writeFileSync(join(dir, "policy_chunks.json"), JSON.stringify(chunks, null, 2));
  const specsPath = join(dir, "specs.json");
  let specs;
  if (cfg.specsFrom === "gift_tags") specs = specsFromGiftTags(slug, cfg);
  else if (existsSync(specsPath) && !process.argv.includes("--force")) specs = rj(specsPath);
  else specs = await specsFromLlm(slug, cfg);
  writeFileSync(specsPath, JSON.stringify(specs, null, 2));
  console.log(`Onboarded ${slug}: ${Object.keys(specs).length} specs, ${chunks.length} policy chunks (max ${Math.max(...chunks.map((c) => c.text.length))} chars)`);
}

const slugs = process.argv.slice(2).filter((a) => !a.startsWith("--"));
for (const s of slugs.length ? slugs : Object.keys(STORES)) await onboard(s);
console.log("Gemini usage:", JSON.stringify(getUsageSummary()));
