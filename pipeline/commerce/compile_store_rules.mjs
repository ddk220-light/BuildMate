// Automated Layer 3 Store Onboarding Compiler (zero hardcoded per-store rules).
// Reads each store's manifest.json, policies.json, and catalog/specs sample, then calls
// gemini-helium (thinking_level="minimal") to compile declarative rules.json.
//
// Usage:
//   node pipeline/commerce/compile_store_rules.mjs
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { callGeminiInteraction, getUsageSummary } from "../studio/gemma/gemini_client.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const STORES_DIR = join(ROOT, "research", "commerce-data", "stores");

function resolveData(p, storeDir) {
  if (!p) return null;
  const fromRepo = join(ROOT, p);
  if (existsSync(fromRepo)) return fromRepo;
  const fromStore = join(storeDir, p);
  return existsSync(fromStore) ? fromStore : null;
}

const SYSTEM = `You are a Store Onboarding Rules Compiler for a deterministic commerce engine.
Given one store's manifest, policies, and a sample of its catalog titles/specs, output ONLY a clean JSON object matching this exact schema (no markdown):
{
  "return_window_days": number | null,
  "return_notes": "1 concise factual sentence or empty string",
  "faulty_item_instructions": "1 concise factual sentence (e.g. contact support with photos before returning) or empty string",
  "warranty_tiers": [
    {
      "id": "snake_case_id",
      "label": "Short tier name",
      "match_keywords": ["lowercase keywords matching product titles for this tier"],
      "duration_days": number (use 36500 for lifetime, 1095 for 3-year, 730 for 2-year, 365 for 1-year),
      "coverage_label": "e.g. limited lifetime warranty",
      "covers_defects": true,
      "covers_wear_and_tear": false
    }
  ],
  "dependency_rules": [
    {
      "id": "snake_case_id",
      "when_spec": { "role": "addon" },
      "when_title_keywords": ["lowercase title keywords ONLY for items that cannot operate standalone without a separate host/base product"],
      "requires_any_keywords": ["lowercase keywords for the required host/base product"],
      "requires_label": "plain English label of what separate base item is required"
    }
  ],
  "search_synonyms": {
    "term": ["synonym1", "synonym2"]
  },
  "accessory_title_keywords": ["lowercase words in titles that indicate an accessory/module/power supply/mount/cable rather than the main standalone item"]
}
RULES:
- Ground EVERY number and rule strictly in the store's actual policies and catalog! Never invent a return window or warranty duration not stated in the policies (use null / [] if not stated).
- Include dependency_rules ONLY when the catalog genuinely contains add-on/expansion packs/modules that cannot run alone (e.g. expansion boards needing a host microcontroller). Put [] otherwise. Always prefer "when_title_keywords" if spec fields alone are too broad, or omit "when_spec" when using "when_title_keywords".
- In "accessory_title_keywords", list words that distinguish secondary add-ons/power modules/wires/stands/lids/cases from the primary product shoppers usually search for (e.g. if a store sells both a main board and a "power supply module" for it, include "power supply", "module"). Keep it concise (0-8 entries).
- Keep "search_synonyms" concise (0-6 entries) for common shopper phrasing vs catalog titles.`;

const slugs = readdirSync(STORES_DIR).filter((d) => existsSync(join(STORES_DIR, d, "manifest.json"))).sort();
console.log(`Compiling Layer 3 rules.json for ${slugs.length} stores...`);

for (const slug of slugs) {
  const dir = join(STORES_DIR, slug);
  const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf-8").replace(/^\uFEFF/, ""));
  const polPath = resolveData(manifest.data?.policies, dir);
  const offersPath = resolveData(manifest.data?.offers, dir);
  const specsPath = resolveData(manifest.data?.specs, dir);
  const policies = polPath ? JSON.parse(readFileSync(polPath, "utf-8").replace(/^\uFEFF/, "")) : [];
  const offers = offersPath ? JSON.parse(readFileSync(offersPath, "utf-8").replace(/^\uFEFF/, "")) : [];
  const specs = specsPath ? JSON.parse(readFileSync(specsPath, "utf-8").replace(/^\uFEFF/, "")) : {};

  const sampleOffers = offers.slice(0, 45).map((o) => {
    const s = specs[String(o.product_id)] || {};
    return `- ${o.title} (${manifest.currency_symbol}${o.price_min}, role=${s.role ?? "?"}, type=${s.product_type ?? s.component_type ?? "?"})`;
  }).join("\n");

  const polText = policies.map((p) => `[${p.id}] ${p.topic}: ${p.text}`).join("\n").slice(0, 12000);

  const prompt = `STORE: ${manifest.name} (${manifest.domain})
TAGLINE: ${manifest.tagline}
SKILLS: ${(manifest.skills || []).join(", ")}
FULFILLMENT: ${JSON.stringify(manifest.fulfillment)}

POLICIES:
${polText || "(none)"}

CATALOG SAMPLE (${offers.length} total items, showing ${Math.min(45, offers.length)}):
${sampleOffers}`;

  const res = await callGeminiInteraction({
    model: "gemini-helium",
    system: SYSTEM,
    input: prompt,
    json: true,
    thinkingLevel: "minimal",
    temperature: 0.1,
    maxOutputTokens: 2048,
  });

  let rules;
  try {
    rules = JSON.parse(res.text);
  } catch {
    throw new Error(`Invalid JSON from compiler for ${slug}: ${res.text.slice(0, 200)}`);
  }

  // Normalize strictly to StoreRules shape
  const clean = {
    return_window_days: typeof rules.return_window_days === "number" ? rules.return_window_days : null,
    return_notes: typeof rules.return_notes === "string" ? rules.return_notes.trim() : "",
    faulty_item_instructions: typeof rules.faulty_item_instructions === "string" ? rules.faulty_item_instructions.trim() : "",
    warranty_tiers: Array.isArray(rules.warranty_tiers) ? rules.warranty_tiers : [],
    dependency_rules: Array.isArray(rules.dependency_rules) ? rules.dependency_rules : [],
    search_synonyms: rules.search_synonyms && typeof rules.search_synonyms === "object" ? rules.search_synonyms : {},
    accessory_title_keywords: Array.isArray(rules.accessory_title_keywords) ? rules.accessory_title_keywords.map(String) : [],
  };
  writeFileSync(join(dir, "rules.json"), JSON.stringify(clean, null, 2) + "\n", "utf-8");
  console.log(`  [OK] ${slug}: ret=${clean.return_window_days}d warranties=${clean.warranty_tiers.length} deps=${clean.dependency_rules.length} accKw=${clean.accessory_title_keywords.length} syns=${Object.keys(clean.search_synonyms).length}`);
}
console.log("COMPILE USAGE:", JSON.stringify(getUsageSummary()));
