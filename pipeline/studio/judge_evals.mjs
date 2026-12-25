import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..");
const DATA_ROOT = join(ROOT, "research", "studio-data");
const OLLAMA_BASE = "http://127.0.0.1:11434";
const JUDGE_MODEL = "qwen3.8:27b-q4";
const STORE_SLUGS = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ["zocivoci", "lemonade", "confetti", "robocraze", "pimoroni"];

const JUDGE_SYSTEM = `You are an impartial e-commerce AI evaluator judging two candidate shopping-assistant responses (Response A = untuned base model, Response B = fine-tuned store model).
Score EACH response from 1 to 5 on:
- grounding (uses real IDs/facts, no hallucinations, obeys budget)
- helpfulness (warm, accurate, actionable buying guidance)
- policy_and_spec_accuracy (matches expected action, policy, customization, or electrical specs)
- format_clarity (clean JSON following the exact contract)
Then pick winner: "candidate" (if B is better), "base" (if A is better), or "tie".
Output ONLY valid JSON:
{
  "base_score": 1-5,
  "candidate_score": 1-5,
  "base_breakdown": {"grounding":1-5,"helpfulness":1-5,"policy_and_spec_accuracy":1-5,"format_clarity":1-5},
  "candidate_breakdown": {"grounding":1-5,"helpfulness":1-5,"policy_and_spec_accuracy":1-5,"format_clarity":1-5},
  "winner": "candidate" | "base" | "tie",
  "rationale": "1 concise sentence explaining why"
}`;

function pickStratifiedSubset(cases, target = 30) {
  const byCat = new Map();
  for (const c of cases) {
    if (!byCat.has(c.category)) byCat.set(c.category, []);
    byCat.get(c.category).push(c);
  }
  const chosen = [];
  const quotas = {
    recommend: 12,
    multi_turn_recommend: 5,
    clarify: 4,
    answer_policy: 5,
    no_match: 4,
  };
  for (const [cat, q] of Object.entries(quotas)) {
    const arr = byCat.get(cat) || [];
    chosen.push(...arr.slice(0, q));
  }
  if (chosen.length < target) {
    const used = new Set(chosen.map((x) => x.id));
    for (const c of cases) {
      if (chosen.length >= target) break;
      if (!used.has(c.id)) chosen.push(c);
    }
  }
  return chosen.slice(0, target);
}

async function judgeCase(storeName, c) {
  const prompt = `Store: ${storeName}
Shopper Query: ${c.query}
Expected Action: ${c.expected_action}
Expected Summary: ${c.expected_message}

Response A (untuned BASE, action=${c.base.action}, valid_json=${c.base.valid_json}, schema_ok=${c.base.full_schema}, grounded=${c.base.grounded}, budget_ok=${c.base.budget_ok}):
${c.base.raw_output.slice(0, 900)}

Response B (fine-tuned CANDIDATE, action=${c.candidate.action}, valid_json=${c.candidate.valid_json}, schema_ok=${c.candidate.full_schema}, grounded=${c.candidate.grounded}, budget_ok=${c.candidate.budget_ok}):
${c.candidate.raw_output.slice(0, 900)}

Evaluate A vs B strictly and return JSON.`;

  const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: JUDGE_MODEL,
      stream: false,
      think: false,
      format: "json",
      options: { temperature: 0.1, num_ctx: 8192, num_predict: 350 },
      messages: [
        { role: "system", content: JUDGE_SYSTEM },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Judge HTTP ${res.status}`);
  const data = await res.json();
  const txt = data?.message?.content || "";
  try {
    return JSON.parse(txt);
  } catch {
    const a = txt.indexOf("{");
    const b = txt.lastIndexOf("}");
    if (a !== -1 && b > a) return JSON.parse(txt.slice(a, b + 1));
    return null;
  }
}

async function judgeStore(slug) {
  const reportPath = join(DATA_ROOT, slug, "eval_report.json");
  const meta = JSON.parse(readFileSync(join(DATA_ROOT, slug, "store_meta.json"), "utf-8"));
  const report = JSON.parse(readFileSync(reportPath, "utf-8"));

  const subset = pickStratifiedSubset(report.cases, 30);
  console.log(`\n=== Judging ${meta.name} (${subset.length} stratified cases) with ${JUDGE_MODEL} ===`);

  let wins = 0;
  let losses = 0;
  let ties = 0;
  let sumBase = 0;
  let sumCand = 0;
  let judgedCount = 0;
  const t0 = Date.now();

  for (let i = 0; i < subset.length; i++) {
    const c = subset[i];
    try {
      const j = await judgeCase(meta.name, c);
      if (j) {
        c.judge = j;
        judgedCount++;
        sumBase += Number(j.base_score || 0);
        sumCand += Number(j.candidate_score || 0);
        if (j.winner === "candidate") wins++;
        else if (j.winner === "base") losses++;
        else ties++;
      }
    } catch (err) {
      console.warn(`  WARN judge failed on ${c.id}:`, err.message);
    }
    if ((i + 1) % 10 === 0 || i + 1 === subset.length) {
      console.log(`  [${slug}] judged ${i + 1}/${subset.length} (W=${wins} L=${losses} T=${ties})`);
    }
  }

  report.judge_summary = {
    judge_model: JUDGE_MODEL,
    judged_cases: judgedCount,
    candidate_wins: wins,
    base_wins: losses,
    ties,
    win_rate_pct: judgedCount ? Number(((wins / judgedCount) * 100).toFixed(1)) : 0,
    non_loss_rate_pct: judgedCount ? Number((((wins + ties) / judgedCount) * 100).toFixed(1)) : 0,
    avg_base_score: judgedCount ? Number((sumBase / judgedCount).toFixed(2)) : 0,
    avg_candidate_score: judgedCount ? Number((sumCand / judgedCount).toFixed(2)) : 0,
    wall_seconds: Number(((Date.now() - t0) / 1000).toFixed(1)),
  };

  writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf-8");
  console.log(`  JUDGE SUMMARY ${slug}:`, JSON.stringify(report.judge_summary));
}

async function main() {
  for (const slug of STORE_SLUGS) {
    await judgeStore(slug);
  }
  console.log("\nAll 5 stores judged successfully!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
