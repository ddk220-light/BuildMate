import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { GIFT_STORES, RECIPIENTS, OCCASIONS, VIBES } from "../../../apps/model-studio/api/_lib/giftEngine.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..", "..");
const DATA_ROOT = join(ROOT, "research", "studio-data");
const OLLAMA_BASE = "http://127.0.0.1:11434";
const MODEL = "qwen3.8:27b-q4";

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];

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

async function generateBatch(storeMeta, type, specs) {
  const sys = `You generate realistic Indian e-commerce shopper messages for a gift store assistant.
Mix natural styles: terse casual, warm rambling, light Hinglish ("bhai", "yaar", "chahiye", "zyada"), minor typos.
Avoid robotic phrasing. Output ONLY JSON: {"utterances":[{"idx":0,"text":"..."}]}`;

  const usr =
    type === "intake_text"
      ? `Store: ${storeMeta.name} (${storeMeta.tagline}). Currency: ${storeMeta.currency_symbol}.
Write 1 opening shopper message per spec (some intentionally omit budget or occasion when style says "partial").
Specs:\n${JSON.stringify(specs)}`
      : type === "mid_text"
        ? `Store: ${storeMeta.name}. Currency: ${storeMeta.currency_symbol}.
Write 1 short mid-conversation shopper reaction per spec that reveals the attribute in "reveal".
Specs:\n${JSON.stringify(specs)}`
        : `Store: ${storeMeta.name}. Currency: ${storeMeta.currency_symbol}.
Write 1 short shopper policy/how-to question per spec (shipping, delivery time, COD, returns, photo quality, customization text limit, gift wrapping, bulk orders).
Specs:\n${JSON.stringify(specs)}`;

  const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      stream: false,
      think: false,
      format: "json",
      options: { temperature: 0.7, num_ctx: 8192, num_predict: 1200 },
      messages: [
        { role: "system", content: sys },
        { role: "user", content: usr },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
  const data = await res.json();
  const content = data?.message?.content || "";
  try {
    const parsed = parseJsonSafe(content);
    if (Array.isArray(parsed?.utterances)) return parsed.utterances;
  } catch {
    // fall through to salvage
  }
  // Salvage individual {"idx":N,"text":"..."} objects from malformed/truncated JSON
  const out = [];
  const re = /\{\s*"idx"\s*:\s*(\d+)\s*,\s*"text"\s*:\s*"((?:[^"\\]|\\.)*)"\s*\}/g;
  let m;
  while ((m = re.exec(content)) !== null) {
    try {
      out.push({ idx: Number(m[1]), text: JSON.parse(`"${m[2]}"`) });
    } catch {
      // skip
    }
  }
  if (out.length === 0) throw new Error("Unparseable utterance batch");
  return out;
}

async function safeBatch(storeMeta, type, specs) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await generateBatch(storeMeta, type, specs);
    } catch (err) {
      console.warn(`  WARN ${storeMeta.slug} ${type} attempt ${attempt} failed: ${err.message}`);
    }
  }
  return [];
}

async function buildForStore(slug, seed) {
  const rng = mulberry32(seed);
  const meta = JSON.parse(readFileSync(join(DATA_ROOT, slug, "store_meta.json"), "utf-8"));
  const profile = JSON.parse(readFileSync(join(DATA_ROOT, slug, "store_profile.json"), "utf-8"));
  const sym = meta.currency_symbol;
  const budgets = [500, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000].filter(
    (b) => b >= profile.budget_sweet_spot.min * 0.6 && b <= profile.budget_sweet_spot.max * 2.2
  );
  const interests = ["plants", "coffee", "travel", "music", "dogs", "cricket", "books", "minimalist decor", "art", "cooking", "yoga", "photography"];
  const avoids = ["mug", "keychain", "showpiece", "plastic", "too cheesy"];
  const styles = ["terse", "casual", "rambling", "light_hinglish", "partial_missing_occasion", "typo_casual"];

  const out = [];
  let seq = 1;

  // 140 intake_text (7 batches of 20)
  for (let b = 0; b < 7; b++) {
    const specs = Array.from({ length: 20 }, (_, idx) => ({
      idx,
      recipient: pick(RECIPIENTS.slice(0, 13), rng),
      occasion: pick(OCCASIONS.slice(0, 13), rng),
      budget_max: rng() < 0.7 ? pick(budgets, rng) : null,
      vibe: rng() < 0.5 ? pick(VIBES, rng) : null,
      interest: rng() < 0.45 ? pick(interests, rng) : null,
      has_photo: rng() < 0.35 ? rng() < 0.65 : null,
      style: pick(styles, rng),
    }));
    const rows = await safeBatch(meta, "intake_text", specs);
    for (const r of rows) {
      const sp = specs[r.idx];
      if (!sp || !r.text) continue;
      out.push({
        id: `${slug}-U${String(seq++).padStart(3, "0")}`,
        type: "intake_text",
        text: String(r.text).trim(),
        truth: {
          recipient: sp.recipient,
          occasion: sp.style === "partial_missing_occasion" ? null : sp.occasion,
          budget_max: sp.budget_max,
          vibe: sp.vibe,
          interest: sp.interest,
          has_photo: sp.has_photo,
        },
        split: rng() < 0.8 ? "train" : "test",
      });
    }
  }

  // 110 mid_text (6 batches of ~18-20)
  const revealKinds = ["vibe_like", "vibe_avoid", "dislike_kind", "deadline", "budget_lower", "budget_stretch", "has_photo_false", "has_photo_true", "interest"];
  for (let b = 0; b < 6; b++) {
    const n = b === 5 ? 10 : 20;
    const specs = Array.from({ length: n }, (_, idx) => {
      const rk = pick(revealKinds, rng);
      let reveal = {};
      if (rk === "vibe_like") reveal = { vibe_like: pick(VIBES, rng) };
      else if (rk === "vibe_avoid") reveal = { vibe_avoid: pick(["cute", "fun", "spiritual", "premium"], rng) };
      else if (rk === "dislike_kind") reveal = { avoid_kind: pick(avoids, rng) };
      else if (rk === "deadline") reveal = { deadline_days: pick([2, 3, 4, 5, 7], rng) };
      else if (rk === "budget_lower") reveal = { cheaper: true };
      else if (rk === "budget_stretch") reveal = { flexible: true };
      else if (rk === "has_photo_false") reveal = { has_photo: false };
      else if (rk === "has_photo_true") reveal = { has_photo: true };
      else reveal = { interest: pick(interests, rng) };
      return { idx, reveal, style: pick(["terse", "casual", "light_hinglish"], rng) };
    });
    const rows = await safeBatch(meta, "mid_text", specs);
    for (const r of rows) {
      const sp = specs[r.idx];
      if (!sp || !r.text) continue;
      out.push({
        id: `${slug}-U${String(seq++).padStart(3, "0")}`,
        type: "mid_text",
        text: String(r.text).trim(),
        truth: sp.reveal,
        split: rng() < 0.8 ? "train" : "test",
      });
    }
  }

  // 50 policy questions (3 batches)
  const topics = ["shipping timeline", "express delivery", "returns & refunds", "COD availability", "photo quality for customization", "character limit / engraving", "gift wrapping / message card", "bulk corporate order", "order tracking", "damaged item replacement"];
  for (let b = 0; b < 3; b++) {
    const n = b === 2 ? 10 : 20;
    const specs = Array.from({ length: n }, (_, idx) => ({
      idx,
      topic: pick(topics, rng),
      style: pick(["terse", "casual", "light_hinglish"], rng),
    }));
    const rows = await safeBatch(meta, "question", specs);
    for (const r of rows) {
      const sp = specs[r.idx];
      if (!sp || !r.text) continue;
      out.push({
        id: `${slug}-U${String(seq++).padStart(3, "0")}`,
        type: "question",
        text: String(r.text).trim(),
        truth: { topic: sp.topic },
        split: rng() < 0.8 ? "train" : "test",
      });
    }
  }

  // Ensure exact unique texts
  const seen = new Set();
  const deduped = out.filter((x) => {
    const k = x.text.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  const outPath = join(DATA_ROOT, slug, "utterances.json");
  writeFileSync(outPath, JSON.stringify(deduped, null, 2), "utf-8");

  const counts = {};
  const splits = { train: 0, test: 0 };
  for (const x of deduped) {
    counts[x.type] = (counts[x.type] || 0) + 1;
    splits[x.split]++;
  }
  console.log(`=== Utterances ${slug}: total=${deduped.length} | by_type=${JSON.stringify(counts)} | splits=${JSON.stringify(splits)} ===`);
}

async function main() {
  for (let i = 0; i < GIFT_STORES.length; i++) {
    await buildForStore(GIFT_STORES[i], 4200 + i * 777);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
