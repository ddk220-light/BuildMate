// Bundle Gift Builder data into the Model Studio Vercel function (apps/model-studio/data/<slug>/).
// Usage: node pipeline/studio/gift/copy_gift_data.mjs
// Copies (minified): gift_tags, store_profile, golden_sessions, test_sessions, knowledge_docs,
// gift_eval_report (if present) and pincodes (zocivoci only). Keeps total data/ < 30 MB.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..", "..");
const SRC_ROOT = join(ROOT, "research", "studio-data");
const DEST_ROOT = join(ROOT, "apps", "model-studio", "data");
const GIFT_STORES = ["zocivoci", "lemonade", "confetti"];
const MAX_TOTAL_BYTES = 30 * 1024 * 1024;

const readJson = (p) => JSON.parse(readFileSync(p, "utf-8"));
const fmt = (n) => `${(n / 1024).toFixed(1)} KB`;

function dirSize(dir) {
  let total = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    total += st.isDirectory() ? dirSize(p) : st.size;
  }
  return total;
}

// Golden: keep the full turn (incl. brief; the visual editor shows it) and candidates_ids (swap whitelist).
function slimGolden(sessions) {
  return sessions.map((s) => ({
    id: s.id,
    outcome_round: s.outcome_round,
    category: s.category,
    approved: s.approved !== false,
    hidden_brief: s.hidden_brief,
    turns: (s.turns || []).map((t) => ({ event: t.event, stage: t.stage, candidates_ids: t.candidates_ids || [], turn: t.turn })),
  }));
}

// Test suite: read-only viewer + closed-loop eval seeds. Drop candidates_ids + turn.brief to save space.
function slimTest(sessions) {
  return sessions.map((s) => ({
    id: s.id,
    outcome_round: s.outcome_round,
    category: s.category,
    seed: s.seed,
    hidden_brief: s.hidden_brief,
    turns: (s.turns || []).map((t) => ({
      event: t.event,
      stage: t.stage,
      turn: {
        stage: t.turn?.stage,
        message: t.turn?.message,
        question: t.turn?.question ?? null,
        lanes: t.turn?.lanes || [],
        picks: t.turn?.picks || [],
        stretch_pick: t.turn?.stretch_pick ?? null,
        bundle: t.turn?.bundle ?? null,
        nudges: t.turn?.nudges || [],
      },
    })),
  }));
}

function main() {
  const report = [];
  for (const slug of GIFT_STORES) {
    const src = join(SRC_ROOT, slug);
    const dest = join(DEST_ROOT, slug);
    mkdirSync(dest, { recursive: true });
    const jobs = [
      ["gift_tags.json", (x) => x, true],
      ["store_profile.json", (x) => x, true],
      ["golden_sessions.json", slimGolden, true],
      ["test_sessions.json", slimTest, true],
      ["knowledge_docs.json", (x) => x, true],
      ["gift_eval_report.json", (x) => x, false],
    ];
    if (slug === "zocivoci") jobs.push(["pincodes.json", (x) => x, true]);
    for (const [file, transform, required] of jobs) {
      const p = join(src, file);
      if (!existsSync(p)) {
        if (required) throw new Error(`Missing required source file: ${p}`);
        report.push({ slug, file, bytes: 0, note: "not present (skipped)" });
        continue;
      }
      const out = JSON.stringify(transform(readJson(p)));
      writeFileSync(join(dest, file), out, "utf-8");
      report.push({ slug, file, bytes: Buffer.byteLength(out, "utf-8") });
    }
  }
  for (const r of report) console.log(`${r.slug.padEnd(9)} ${r.file.padEnd(24)} ${r.note ? r.note : fmt(r.bytes)}`);
  const total = dirSize(DEST_ROOT);
  console.log(`\nTotal apps/model-studio/data: ${(total / 1024 / 1024).toFixed(2)} MB (limit 30 MB)`);
  if (total > MAX_TOTAL_BYTES) {
    console.error("ERROR: data bundle exceeds 30 MB");
    process.exit(1);
  }
}

main();
