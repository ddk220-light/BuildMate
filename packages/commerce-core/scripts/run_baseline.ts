// Baseline runner: executes every skill pack's evals.json through the orchestrator.
// node packages/commerce-core/scripts/run_baseline.ts <label> <out.json>   (env LLM_URL)
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { openAiCompatClient } from "../src/llm.ts";
import { runTurn } from "../src/orchestrator.ts";
import { loadSkill } from "../src/registry.ts";
import { createSession } from "../src/session.ts";
import { loadLocale, loadStore, PKG_ROOT, REPO_ROOT } from "../src/store.ts";

interface Scenario { id: string; store: string; title: string; expect: string[]; turns: { text: string; image?: string }[] }

const [label = "raw-e4b", outPath = join(REPO_ROOT, "research", "commerce-data", `baseline_${label}.json`)] = process.argv.slice(2);
const llm = openAiCompatClient(process.env.LLM_URL || "http://127.0.0.1:8766", label);
const only = process.env.ONLY ? new Set(process.env.ONLY.split(",")) : null;

const scenarios: (Scenario & { skill: string })[] = [];
for (const skill of readdirSync(join(PKG_ROOT, "skills"))) {
  const p = join(PKG_ROOT, "skills", skill, "evals.json");
  if (!existsSync(p)) continue;
  for (const s of JSON.parse(readFileSync(p, "utf-8").replace(/^\uFEFF/, "")) as Scenario[]) if (!only || only.has(s.id)) scenarios.push({ ...s, skill });
}

const results: any[] = [];
const t0 = Date.now();
for (const [i, sc] of scenarios.entries()) {
  const store = loadStore(sc.store);
  const skills = await Promise.all(store.manifest.skills.map((s) => loadSkill(s)));
  const locale = loadLocale(store.manifest.locale);
  let session = createSession(store.manifest.locale);
  const turns: any[] = [];
  for (const t of sc.turns) {
    const img = t.image ? `data:image/jpeg;base64,${readFileSync(join(REPO_ROOT, t.image)).toString("base64")}` : null;
    try {
      const out = await runTurn({ llm, store, skills, locale, session, userText: t.text, imageDataUrl: img });
      session = out.session;
      turns.push({ user: t.text, image: t.image || null, response: out.response, trace: out.trace, slots: session.slots, constraints: session.constraints });
    } catch (e) {
      turns.push({ user: t.text, error: String(e).slice(0, 300) });
      break;
    }
  }
  const tr = turns.filter((x) => x.trace).map((x) => x.trace);
  const m = {
    turns: turns.length,
    first_try_pass: tr.filter((x) => x.attempts[0].issues.every((y: any) => y.severity !== "error")).length,
    repaired_model: tr.filter((x) => x.repaired === "model").length,
    repaired_deterministic: tr.filter((x) => x.repaired === "deterministic").length,
    tool_calls: tr.reduce((a, x) => a + x.tool_calls.length, 0),
    invalid_tool_calls: tr.reduce((a, x) => a + x.invalid_tool_calls, 0),
    latency_s: Math.round(tr.reduce((a, x) => a + x.latency_ms, 0) / 100) / 10,
  };
  results.push({ ...sc, metrics: m, turns });
  console.log(`[${i + 1}/${scenarios.length}] ${sc.id} ${sc.store} | first_try=${m.first_try_pass}/${m.turns} model_fix=${m.repaired_model} det_fix=${m.repaired_deterministic} tools=${m.tool_calls} bad_tools=${m.invalid_tool_calls} ${m.latency_s}s`);
  writeFileSync(outPath, JSON.stringify({ label, ran_at: new Date().toISOString(), results }, null, 2));
}
const all = results.flatMap((r) => r.turns.filter((t: any) => t.trace));
const summary = {
  label,
  scenarios: results.length,
  turns: all.length,
  first_try_pass_pct: Math.round((all.filter((t: any) => t.trace.attempts[0].issues.every((y: any) => y.severity !== "error")).length / all.length) * 1000) / 10,
  final_clean_pct: Math.round((all.filter((t: any) => t.trace.repaired !== "deterministic").length / all.length) * 1000) / 10,
  turns_with_tools_pct: Math.round((all.filter((t: any) => t.trace.tool_calls.length > 0).length / all.length) * 1000) / 10,
  invalid_tool_call_rate: Math.round((all.reduce((a: number, t: any) => a + t.trace.invalid_tool_calls, 0) / Math.max(1, all.reduce((a: number, t: any) => a + t.trace.tool_calls.length, 0))) * 1000) / 10,
  avg_latency_s: Math.round(all.reduce((a: number, t: any) => a + t.trace.latency_ms, 0) / all.length / 100) / 10,
  total_minutes: Math.round((Date.now() - t0) / 6000) / 10,
};
writeFileSync(outPath, JSON.stringify({ label, ran_at: new Date().toISOString(), summary, results }, null, 2));
console.log("SUMMARY", JSON.stringify(summary));
