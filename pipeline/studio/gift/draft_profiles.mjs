import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { GIFT_STORES, VIBES, getOfferKind } from "../../../apps/model-studio/api/_lib/giftEngine.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..", "..");
const DATA_ROOT = join(ROOT, "research", "studio-data");
const OLLAMA_BASE = "http://127.0.0.1:11434";
const MODEL = "qwen3.8:27b-q4";
const VIBE_SET = new Set(VIBES);

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.floor((sorted.length - 1) * p);
  return sorted[idx];
}

function parseJsonSafe(txt) {
  try {
    return JSON.parse(txt);
  } catch {
    const a = txt.indexOf("{");
    const b = txt.lastIndexOf("}");
    if (a !== -1 && b > a) return JSON.parse(txt.slice(a, b + 1));
    throw new Error("Invalid JSON");
  }
}

function formatReadableProfile(meta, profile) {
  return [
    `# ${meta.name} — Store Focus & Merchandising Strengths (auto-drafted)`,
    ``,
    `Edit this doc in Policies & Docs to steer the Gift Builder toward what ${meta.name} does best.`,
    ``,
    `**Core strengths:**`,
    ...profile.strengths.map((s) => `- ${s}`),
    ``,
    `**Signature vibes:** ${profile.signature_vibes.join(", ")}`,
    `**Hero categories:** ${profile.hero_kinds.join(", ")}`,
    `**Preferred add-ons:** ${profile.preferred_addon_kinds.join(", ")}`,
    `**Personalization focus:** ${profile.personalization_focus}`,
    `**Sweet-spot budget:** ${meta.currency_symbol}${profile.budget_sweet_spot.min}–${meta.currency_symbol}${profile.budget_sweet_spot.max}`,
    `**Lead time note:** ${profile.lead_time_note}`,
    `**Voice & tone:** ${profile.tone}`,
  ].join("\n");
}

async function draftForStore(slug) {
  const meta = JSON.parse(readFileSync(join(DATA_ROOT, slug, "store_meta.json"), "utf-8"));
  const offers = JSON.parse(readFileSync(join(DATA_ROOT, slug, "offers.json"), "utf-8"));
  const tagsById = JSON.parse(readFileSync(join(DATA_ROOT, slug, "gift_tags.json"), "utf-8"));
  const docsPath = join(DATA_ROOT, slug, "knowledge_docs.json");
  const docs = JSON.parse(readFileSync(docsPath, "utf-8"));

  const prices = offers.map((o) => Number(o.price_min)).filter((n) => n > 0).sort((a, b) => a - b);
  const sweetMin = Math.round(percentile(prices, 0.25));
  const sweetMax = Math.round(percentile(prices, 0.75));
  const kindCounts = {};
  const vibeCounts = {};
  const persCounts = {};
  const addonKinds = {};
  for (const o of offers) {
    const k = getOfferKind(o);
    kindCounts[k] = (kindCounts[k] || 0) + 1;
    const t = tagsById[String(o.product_id)];
    if (!t) continue;
    for (const v of t.vibes || []) vibeCounts[v] = (vibeCounts[v] || 0) + 1;
    persCounts[t.personalization] = (persCounts[t.personalization] || 0) + 1;
    if (t.role === "addon" || t.role === "both") addonKinds[k] = (addonKinds[k] || 0) + 1;
  }

  const topKinds = Object.entries(kindCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const topVibes = Object.entries(vibeCounts).sort((a, b) => b[1] - a[1]);
  const topAddons = Object.entries(addonKinds).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const docSummary = docs
    .filter((d) => d.id !== `${slug}-store-profile`)
    .slice(0, 6)
    .map((d) => `[${d.topic}] ${String(d.content || "").replace(/\s+/g, " ").slice(0, 220)}`)
    .join("\n");

  const statsPayload = {
    store: meta.name,
    domain: meta.domain,
    tagline: meta.tagline,
    total_offers: offers.length,
    price_min: prices[0],
    price_p25: sweetMin,
    price_median: Math.round(percentile(prices, 0.5)),
    price_p75: sweetMax,
    price_max: prices[prices.length - 1],
    top_kinds: topKinds,
    vibe_counts: topVibes,
    personalization_counts: persCounts,
    top_addon_kinds: topAddons,
  };

  const sys = `You are a gift e-commerce strategist. Draft a crisp merchandising profile for an AI Gift Builder.
Use ONLY valid vibe names from: ${VIBES.join(", ")}.
Return ONLY JSON:
{
  "strengths": ["3-4 concrete, differentiated store strengths grounded in catalog stats"],
  "signature_vibes": ["3-4 vibes from the allowed list"],
  "hero_kinds": ["3-4 primary product_kind strings from top_kinds"],
  "preferred_addon_kinds": ["2-4 product_kind strings from top_addon_kinds"],
  "personalization_focus": "1 crisp sentence explaining what customization this store focuses on",
  "lead_time_note": "1 crisp sentence grounded in policy docs",
  "tone": "warm, concise description of brand voice (<= 14 words)"
}`;

  const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      stream: false,
      think: false,
      format: "json",
      options: { temperature: 0.2, num_ctx: 8192, num_predict: 600 },
      messages: [
        { role: "system", content: sys },
        { role: "user", content: `STATS:\n${JSON.stringify(statsPayload, null, 2)}\n\nPOLICY DOCS:\n${docSummary}` },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
  const data = await res.json();
  const parsed = parseJsonSafe(data?.message?.content || "");

  const sigVibes = (Array.isArray(parsed.signature_vibes) ? parsed.signature_vibes : [])
    .map((v) => String(v).toLowerCase().trim())
    .filter((v) => VIBE_SET.has(v))
    .slice(0, 4);
  if (sigVibes.length < 3) {
    for (const [v] of topVibes) if (!sigVibes.includes(v)) sigVibes.push(v);
  }

  const profile = {
    slug,
    strengths: (Array.isArray(parsed.strengths) ? parsed.strengths : [meta.tagline]).slice(0, 4),
    signature_vibes: sigVibes.slice(0, 4),
    hero_kinds: (Array.isArray(parsed.hero_kinds) && parsed.hero_kinds.length ? parsed.hero_kinds : topKinds.slice(0, 3).map(([k]) => k)).slice(0, 4),
    preferred_addon_kinds: (Array.isArray(parsed.preferred_addon_kinds) && parsed.preferred_addon_kinds.length ? parsed.preferred_addon_kinds : topAddons.slice(0, 3).map(([k]) => k)).slice(0, 4),
    personalization_focus: String(parsed.personalization_focus || "Personalized gifting with thoughtful finishing touches."),
    budget_sweet_spot: { min: sweetMin, max: sweetMax },
    lead_time_note: String(parsed.lead_time_note || "Standard prep and pan-India delivery in 3-7 days."),
    tone: String(parsed.tone || "warm, helpful, concise gift advisor"),
    owner_notes: "",
  };

  writeFileSync(join(DATA_ROOT, slug, "store_profile.json"), JSON.stringify(profile, null, 2), "utf-8");

  // Upsert auto-drafted profile doc into knowledge_docs.json (owner can override in Studio!)
  const profileDoc = {
    id: `${slug}-store-profile`,
    topic: "Store focus & strengths (auto-drafted)",
    source: "auto_profile",
    source_url: `https://${meta.domain}`,
    content: formatReadableProfile(meta, profile),
  };
  const nextDocs = docs.filter((d) => d.id !== profileDoc.id);
  nextDocs.push(profileDoc);
  writeFileSync(docsPath, JSON.stringify(nextDocs, null, 2), "utf-8");

  console.log(`\n=== Profile drafted: ${slug} ===`);
  console.log(JSON.stringify(profile, null, 2));
}

async function main() {
  for (const s of GIFT_STORES) await draftForStore(s);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
