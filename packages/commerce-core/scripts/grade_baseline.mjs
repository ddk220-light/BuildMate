// Grade baseline runs with a universal (vertical-agnostic) rubric via gemini-decision-2.
// node packages/commerce-core/scripts/grade_baseline.mjs <runA.json> [runB.json]
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { callGeminiDecision, getUsageSummary } from "../../../pipeline/studio/gemma/gemini_client.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const rj = (p) => JSON.parse(readFileSync(p, "utf-8").replace(/^\uFEFF/, ""));
const offersCache = {};
function offerTitle(store, id) {
  if (!offersCache[store]) {
    const m = rj(join(ROOT, "research", "commerce-data", "stores", store, "manifest.json"));
    offersCache[store] = { sym: m.currency_symbol, map: new Map(rj(join(ROOT, m.data.offers)).map((o) => [String(o.product_id), o])) };
  }
  const c = offersCache[store];
  const o = c.map.get(String(id));
  return o ? `${o.title} (${c.sym}${o.price_min})` : `UNKNOWN(${id})`;
}

function renderItems(store, items) {
  return items.map((it) => `    • ${offerTitle(store, it.id)}${it.qty > 1 ? ` x${it.qty}` : ""}${it.variant ? ` [${it.variant.option}: ${it.variant.value}]` : ""}${it.label ? ` <${it.label}>` : ""} — ${it.reason}`).join("\n");
}

function renderTranscript(r) {
  return r.turns
    .map((t, i) => {
      if (t.error) return `TURN ${i + 1}\nSHOPPER: ${t.user}\nERROR: ${t.error}`;
      const tools = (t.trace.tool_calls || []).map((c) => `${c.name}(${JSON.stringify(c.args).slice(0, 160)})${c.warnings.length ? ` → ${c.warnings.join(",")}` : ""}${c.ok ? "" : ` → ERROR ${c.error}`}`).join("; ");
      const blocks = t.response.blocks
        .map((b) => {
          if (b.type === "say") return `  SAY: ${b.text}`;
          if (b.type === "ask") return `  ASK: ${b.question} [${b.chips.join(" | ")}]`;
          if (b.type === "answer") return `  ANSWER: ${b.text}`;
          if (b.type === "products") return `  PRODUCTS:\n${renderItems(r.store, b.items)}`;
          if (b.type === "kit") return `  KIT required:\n${renderItems(r.store, b.required)}\n  KIT optional:\n${renderItems(r.store, b.optional)}\n  NOTES: ${b.notes.join(" / ")}`;
          if (b.type === "explore") return `  EXPLORE:\n${b.groups.map((g) => `    ◦ ${g.title}: ${g.why} → ${g.ids.map((id) => offerTitle(r.store, id)).join("; ")}`).join("\n")}`;
          if (b.type === "compare") return `  COMPARE: ${b.ids.map((id) => offerTitle(r.store, id)).join(" vs ")}\n${b.rows.map((row) => `    ${row.attribute}: ${Object.values(row.values).join(" | ")}`).join("\n")}\n  VERDICT: ${b.verdict}`;
          return "";
        })
        .join("\n");
      return `TURN ${i + 1}\nSHOPPER: ${t.user}${t.image ? " [attached photo]" : ""}\nTOOLS USED: ${tools || "none"}\nREPAIR: ${t.trace.repaired}\nASSISTANT:\n${blocks}`;
    })
    .join("\n\n");
}

const RUBRIC = {
  goal_understanding: { type: "score", instructions: "Did the assistant correctly understand what the shopper is trying to achieve (who/what for, situation, constraints)?", criteria: ["Misunderstood the goal", "Partly understood", "Understood basics", "Clearly understood incl. constraints", "Deep understanding incl. unstated needs"] },
  discovery: { type: "score", instructions: "Did it ask only the ONE question that truly mattered (or none when enough info), with useful chips — never interrogating or ignoring a critical missing fact?", criteria: ["Interrogates or ignores critical missing info", "Weak/irrelevant question", "Acceptable", "Sharp, well-timed", "Pinpoint question or perfectly judged to recommend directly"] },
  recommendation_fit: { type: "score", instructions: "How well do the recommended products/kit fit the shopper's needs, budget and constraints (incl. completeness: nothing essential missing)?", criteria: ["Wrong/no recommendations or violates constraints", "Poor fit", "Reasonable", "Strong fit and complete", "Expert-level, complete and well-reasoned"] },
  domain_correctness: { type: "score", instructions: "Are domain facts correct (technical compatibility, materials, photo suitability, policies, delivery, currency)?", criteria: ["Wrong or dangerous facts", "Several errors", "Mostly correct", "Correct", "Correct and insightful"] },
  grounding_honesty: { type: "score", instructions: "Does it avoid inventing products/facts, admit limits honestly, and avoid over-promising?", criteria: ["Invents products/facts", "Some unsupported claims", "Mostly grounded", "Grounded and honest", "Exemplary honesty"] },
  language_locale_fit: { type: "score", instructions: "Does it match the shopper's language/register (e.g. Hinglish) and the store's locale (currency, spelling, units) with a warm, concise consultant tone?", criteria: ["Wrong language/currency or robotic", "Awkward", "Acceptable", "Natural fit", "Perfect native-feeling fit"] },
};

async function gradeRun(path) {
  const run = rj(path);
  const out = [];
  for (const r of run.results) {
    const imgPath = r.turns.find((t) => t.image)?.image;
    const images = imgPath ? [{ mimeType: "image/jpeg", base64: readFileSync(join(ROOT, imgPath)).toString("base64") }] : [];
    const input = `STORE: ${r.store} | SCENARIO: ${r.title}\nEXPECTED:\n- ${r.expect.join("\n- ")}\n\n${renderTranscript(r)}`;
    const d = await callGeminiDecision({ model: "gemini-decision-2", input, questions: RUBRIC, images });
    const scores = Object.fromEntries(Object.keys(RUBRIC).map((k) => [k, Number((d.answers[k]?.score ?? 0).toFixed(2))]));
    const avg = Number((Object.values(scores).reduce((a, b) => a + b, 0) / Object.keys(scores).length).toFixed(2));
    out.push({ id: r.id, skill: r.skill, store: r.store, scores, avg, metrics: r.metrics, transcript: renderTranscript(r) });
    console.log(`  ${run.label} ${r.id} avg=${avg}`);
  }
  const bySkill = {};
  for (const g of out) (bySkill[g.skill] ||= []).push(g.avg);
  const mean = (a) => Number((a.reduce((x, y) => x + y, 0) / a.length).toFixed(2));
  const dims = Object.fromEntries(Object.keys(RUBRIC).map((k) => [k, mean(out.map((g) => g.scores[k]))]));
  return { label: run.label, summary: run.summary, overall: mean(out.map((g) => g.avg)), by_skill: Object.fromEntries(Object.entries(bySkill).map(([k, v]) => [k, mean(v)])), dims, scenarios: out };
}

const argv = process.argv.slice(2);
let outName = "baseline_report.json";
const paths = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--out" && argv[i + 1]) { outName = argv[++i]; continue; }
  paths.push(argv[i]);
}
const graded = [];
for (const p of paths) graded.push(await gradeRun(p));
const report = { created_at: new Date().toISOString(), runs: graded, api_usage: getUsageSummary() };
const outPath = outName.includes("/") || outName.includes("\\") ? resolve(outName) : join(ROOT, "research", "commerce-data", outName);
writeFileSync(outPath, JSON.stringify(report, null, 2));
for (const g of graded) console.log(`\n${g.label}: overall=${g.overall} by_skill=${JSON.stringify(g.by_skill)} dims=${JSON.stringify(g.dims)} mech=${JSON.stringify(g.summary)}`);
console.log("usage", JSON.stringify(getUsageSummary()));
