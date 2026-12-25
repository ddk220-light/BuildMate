import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  GIFT_STORES,
  RECIPIENTS,
  OCCASIONS,
  VIBES,
  PERSONALIZATION,
  ROLES,
  fallbackTagsForOffer,
} from "../../../apps/model-studio/api/_lib/giftEngine.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..", "..");
const DATA_ROOT = join(ROOT, "research", "studio-data");
const OLLAMA_BASE = "http://127.0.0.1:11434";
const MODEL = "qwen3.8:27b-q4";
const BATCH_SIZE = 8;

const REC_SET = new Set(RECIPIENTS);
const OCC_SET = new Set(OCCASIONS);
const VIBE_SET = new Set(VIBES);
const PERS_SET = new Set(PERSONALIZATION);
const ROLE_SET = new Set(ROLES);

const SYSTEM_PROMPT = `You are a gift merchandising tagger for Indian personalized gift shops.
For each input product, return structured gift-builder tags strictly using ONLY these vocabularies:
- recipients (1-5): ${RECIPIENTS.join(", ")}
- occasions (1-4): ${OCCASIONS.join(", ")}
- vibes (1-3): ${VIBES.join(", ")}
- personalization (exact one): ${PERSONALIZATION.join(", ")}
- role (exact one): hero (main gift), addon (small completer like keychain/card/magnet/chocolate/wrap/coaster/candle under ₹450), both
- lead_days (integer 2-10, personalized photo/text gifts usually 4-6, ready-to-ship 2-4)
- gift_summary (<= 90 chars, warm crisp description of what makes it giftable)

Return ONLY JSON: {"items":[{"product_id":"...","recipients":[...],"occasions":[...],"vibes":[...],"personalization":"...","role":"...","lead_days":5,"gift_summary":"..."}]}`;

function cleanVocab(arr, allowedSet, maxLen, fallback) {
  const out = [];
  const seen = new Set();
  for (const x of Array.isArray(arr) ? arr : []) {
    const s = String(x || "").trim().toLowerCase().replace(/[\s-]+/g, "_");
    if (allowedSet.has(s) && !seen.has(s)) {
      seen.add(s);
      out.push(s);
      if (out.length >= maxLen) break;
    }
  }
  return out.length > 0 ? out : fallback;
}

function sanitizeTag(raw, offer) {
  const fb = fallbackTagsForOffer(offer);
  if (!raw || typeof raw !== "object") return { tag: fb, fallback: true };
  const persRaw = String(raw.personalization || "").trim().toLowerCase();
  const roleRaw = String(raw.role || "").trim().toLowerCase();
  const lead = Number(raw.lead_days);
  const summary = String(raw.gift_summary || "").replace(/\s+/g, " ").trim().slice(0, 90);
  return {
    tag: {
      recipients: cleanVocab(raw.recipients, REC_SET, 5, fb.recipients),
      occasions: cleanVocab(raw.occasions, OCC_SET, 4, fb.occasions),
      vibes: cleanVocab(raw.vibes, VIBE_SET, 3, fb.vibes),
      personalization: PERS_SET.has(persRaw) ? persRaw : fb.personalization,
      role: ROLE_SET.has(roleRaw) ? roleRaw : fb.role,
      lead_days: Number.isFinite(lead) ? Math.max(2, Math.min(14, Math.round(lead))) : fb.lead_days,
      gift_summary: summary || fb.gift_summary,
    },
    fallback: false,
  };
}

function parseJsonSafe(txt) {
  try {
    return JSON.parse(txt);
  } catch {
    const a = txt.indexOf("{");
    const b = txt.lastIndexOf("}");
    if (a !== -1 && b > a) return JSON.parse(txt.slice(a, b + 1));
    throw new Error("Invalid JSON from Ollama");
  }
}

async function tagBatch(storeMeta, batch) {
  const items = batch.map((o) => ({
    product_id: String(o.product_id),
    title: o.title,
    kind: o.enriched?.product_kind || "other",
    price: o.price_min === o.price_max ? `${storeMeta.currency_symbol}${o.price_min}` : `${storeMeta.currency_symbol}${o.price_min}-${storeMeta.currency_symbol}${o.price_max}`,
    tags: (o.tags || []).slice(0, 6),
    customization: o.enriched?.customization_summary || "standard",
    desc: String(o.description_text || "").replace(/\s+/g, " ").slice(0, 300),
  }));
  const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      stream: false,
      think: false,
      format: "json",
      options: { temperature: 0.2, num_ctx: 8192, num_predict: 1400 },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Store: ${storeMeta.name} (${storeMeta.domain})\nProducts:\n${JSON.stringify(items)}` },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
  const data = await res.json();
  const parsed = parseJsonSafe(data?.message?.content || "");
  const arr = Array.isArray(parsed?.items) ? parsed.items : Array.isArray(parsed) ? parsed : [];
  const byId = new Map();
  for (const row of arr) {
    if (row?.product_id != null) byId.set(String(row.product_id), row);
  }
  return byId;
}

async function tagStore(slug) {
  const meta = JSON.parse(readFileSync(join(DATA_ROOT, slug, "store_meta.json"), "utf-8"));
  const offers = JSON.parse(readFileSync(join(DATA_ROOT, slug, "offers.json"), "utf-8"));
  const outPath = join(DATA_ROOT, slug, "gift_tags.json");

  let result = {};
  if (existsSync(outPath)) {
    try {
      result = JSON.parse(readFileSync(outPath, "utf-8"));
    } catch {
      result = {};
    }
  }
  const todo = offers.filter((o) => !result[String(o.product_id)]);
  console.log(`\n=== Tagging ${meta.name} (${slug}): total=${offers.length}, cached=${offers.length - todo.length}, todo=${todo.length} ===`);

  let fallbackCount = 0;
  let llmCount = 0;
  const totalBatches = Math.ceil(todo.length / BATCH_SIZE);
  const t0 = Date.now();

  for (let bi = 0; bi < totalBatches; bi++) {
    const batch = todo.slice(bi * BATCH_SIZE, (bi + 1) * BATCH_SIZE);
    let mapped = null;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        mapped = await tagBatch(meta, batch);
        break;
      } catch (err) {
        if (attempt === 2) {
          console.warn(`  [${slug}] batch ${bi + 1}/${totalBatches} failed twice (${err.message}), using rules fallback`);
        }
      }
    }
    for (const o of batch) {
      const pid = String(o.product_id);
      const raw = mapped?.get(pid);
      const { tag, fallback } = sanitizeTag(raw, o);
      result[pid] = tag;
      if (fallback) fallbackCount++;
      else llmCount++;
    }
    if ((bi + 1) % 10 === 0 || bi + 1 === totalBatches) {
      writeFileSync(outPath, JSON.stringify(result, null, 2), "utf-8");
      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`  [${slug}] batch ${bi + 1}/${totalBatches} (${llmCount} llm, ${fallbackCount} fallback, ${elapsed}s)`);
    }
  }

  writeFileSync(outPath, JSON.stringify(result, null, 2), "utf-8");

  // Vibe coverage summary
  const vibeCounts = {};
  const roleCounts = {};
  const persCounts = {};
  for (const pid of Object.keys(result)) {
    const t = result[pid];
    for (const v of t.vibes) vibeCounts[v] = (vibeCounts[v] || 0) + 1;
    roleCounts[t.role] = (roleCounts[t.role] || 0) + 1;
    persCounts[t.personalization] = (persCounts[t.personalization] || 0) + 1;
  }
  const fbPct = todo.length ? ((fallbackCount / todo.length) * 100).toFixed(1) : "0.0";
  console.log(`  DONE ${slug}: total=${Object.keys(result).length} | fallback=${fallbackCount} (${fbPct}%) | vibes=${JSON.stringify(vibeCounts)} | roles=${JSON.stringify(roleCounts)} | pers=${JSON.stringify(persCounts)}`);
}

async function main() {
  const only = process.argv.slice(2);
  const slugs = only.length ? only : [...GIFT_STORES];
  for (const s of slugs) await tagStore(s);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
