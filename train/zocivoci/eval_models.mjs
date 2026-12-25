import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..");
const EVAL_PATH = join(__dirname, "data", "eval.jsonl");
const OFFERS_PATH = join(ROOT, "research", "catalog-snapshots", "2026-12-22", "zocivoci", "offers-normalized.json");
const OLLAMA_BASE = "http://127.0.0.1:11434";

function extractJson(raw) {
  if (!raw) return null;
  let s = raw.trim().replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  s = s.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  const a = s.indexOf("{");
  const b = s.lastIndexOf("}");
  if (a === -1 || b === -1 || b <= a) return null;
  try {
    return JSON.parse(s.slice(a, b + 1));
  } catch {
    return null;
  }
}

async function runModelOnCase(model, row, constrained = false) {
  const inputMessages = row.messages.slice(0, -1);
  const started = Date.now();
  const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      stream: false,
      ...(constrained ? { format: "json" } : {}),
      options: { temperature: 0.1, num_ctx: 8192, num_predict: 700 },
      messages: inputMessages,
    }),
  });
  if (!res.ok) throw new Error(`Ollama ${model} HTTP ${res.status}`);
  const data = await res.json();
  const ms = Date.now() - started;
  return { raw: data?.message?.content || "", ms };
}

async function evaluateModel(model, rows, offerById, constrained) {
  let validJson = 0;
  let schemaValid = 0;
  let actionMatch = 0;
  let totalRecs = 0;
  let groundedRecs = 0;
  let budgetChecks = 0;
  let budgetPassed = 0;
  let totalMs = 0;
  const details = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const target = JSON.parse(row.messages[row.messages.length - 1].content);
    const { raw, ms } = await runModelOnCase(model, row, constrained);
    totalMs += ms;

    const parsed = extractJson(raw);
    const isJson = Boolean(parsed);
    if (isJson) validJson++;

    const isSchema =
      isJson &&
      ["clarify", "recommend", "answer_policy", "no_match"].includes(parsed.action) &&
      typeof parsed.message === "string" &&
      Array.isArray(parsed.quick_replies) &&
      Array.isArray(parsed.recommendations);
    if (isSchema) schemaValid++;

    const matchedAction = isJson && parsed.action === target.action;
    if (matchedAction) actionMatch++;

    const allowed = new Set(row.allowed_ids);
    let caseRecs = 0;
    let caseGrounded = 0;
    let caseBudgetOk = true;
    if (isJson && Array.isArray(parsed.recommendations)) {
      for (const rec of parsed.recommendations) {
        const pid = String(rec.product_id || "").trim();
        caseRecs++;
        totalRecs++;
        if (allowed.has(pid)) {
          caseGrounded++;
          groundedRecs++;
        }
        if (row.budget_max && offerById.has(pid)) {
          if (offerById.get(pid).price_min > row.budget_max) caseBudgetOk = false;
        }
      }
    }
    if (row.budget_max && target.action === "recommend") {
      budgetChecks++;
      if (isJson && caseRecs > 0 && caseBudgetOk && caseGrounded === caseRecs) budgetPassed++;
    }

    details.push({
      idx: i + 1,
      category: row.category,
      query: row.query,
      expectedAction: target.action,
      gotAction: parsed?.action || "INVALID",
      validJson: isJson,
      schemaValid: isSchema,
      grounded: `${caseGrounded}/${caseRecs}`,
      ms,
    });
  }

  return {
    model,
    constrained,
    cases: rows.length,
    validJsonPct: Number(((validJson / rows.length) * 100).toFixed(1)),
    schemaValidPct: Number(((schemaValid / rows.length) * 100).toFixed(1)),
    actionAccuracyPct: Number(((actionMatch / rows.length) * 100).toFixed(1)),
    idGroundingPct: totalRecs ? Number(((groundedRecs / totalRecs) * 100).toFixed(1)) : 100,
    groundedRecs: `${groundedRecs}/${totalRecs}`,
    budgetCompliancePct: budgetChecks ? Number(((budgetPassed / budgetChecks) * 100).toFixed(1)) : 100,
    avgLatencyMs: Math.round(totalMs / rows.length),
    details,
  };
}

async function main() {
  const modelsArg = process.argv.slice(2);
  const models = modelsArg.length ? modelsArg : ["zocivoci-base", "zocivoci-advisor"];
  const rows = readFileSync(EVAL_PATH, "utf-8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l));
  const offers = JSON.parse(readFileSync(OFFERS_PATH, "utf-8"));
  const offerById = new Map(offers.map((o) => [String(o.product_id), o]));

  const results = [];
  for (const m of models) {
    console.log(`\nEvaluating ${m} (unconstrained) on ${rows.length} held-out Zoci Voci cases...`);
    const unconst = await evaluateModel(m, rows, offerById, false);
    console.log(
      `  [unconstrained] JSON=${unconst.validJsonPct}% | Schema=${unconst.schemaValidPct}% | Action=${unconst.actionAccuracyPct}% | ID Grounding=${unconst.idGroundingPct}% (${unconst.groundedRecs}) | Budget=${unconst.budgetCompliancePct}% | Avg=${unconst.avgLatencyMs}ms`
    );
    results.push(unconst);

    console.log(`Evaluating ${m} (constrained JSON) on ${rows.length} held-out Zoci Voci cases...`);
    const constr = await evaluateModel(m, rows, offerById, true);
    console.log(
      `  [constrained]   JSON=${constr.validJsonPct}% | Schema=${constr.schemaValidPct}% | Action=${constr.actionAccuracyPct}% | ID Grounding=${constr.idGroundingPct}% (${constr.groundedRecs}) | Budget=${constr.budgetCompliancePct}% | Avg=${constr.avgLatencyMs}ms`
    );
    results.push(constr);
  }

  const outPath = join(__dirname, "outputs", "eval_results.json");
  writeFileSync(outPath, JSON.stringify({ evaluatedAt: new Date().toISOString(), results }, null, 2), "utf-8");
  console.log(`\nSaved full eval report to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
