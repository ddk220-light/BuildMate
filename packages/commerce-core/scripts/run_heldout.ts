// Held-out eval runner for Phase 2: runs packages/commerce-core/evals/heldout.json
// Supports locale_override (e.g. de-DE) and extra_skills (e.g. eval_unseen_tools).
// Usage: node packages/commerce-core/scripts/run_heldout.ts <label> <out.json>   (env LLM_URL)
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { openAiCompatClient } from "../src/llm.ts";
import { runTurn } from "../src/orchestrator.ts";
import { loadSkill } from "../src/registry.ts";
import { createSession } from "../src/session.ts";
import { loadLocale, loadStore, PKG_ROOT, REPO_ROOT } from "../src/store.ts";

function touchHeartbeat(note: string) {
  const hbPath = process.env.HEARTBEAT_FILE;
  if (!hbPath) return;
  try {
    const cur = JSON.parse(readFileSync(hbPath, "utf-8"));
    writeFileSync(hbPath, JSON.stringify({ ...cur, last_activity_ms: Date.now(), last_note: note }, null, 2));
  } catch {}
}

interface HeldoutScenario {
  id: string;
  axis: string;
  store: string;
  title: string;
  locale_override?: string;
  extra_skills?: string[];
  expect: string[];
  turns: { text: string; image?: string }[];
}

const [label = "commerce-core-v1", outPath = join(REPO_ROOT, "research", "commerce-data", `heldout_${label}.json`)] = process.argv.slice(2);
const llm = openAiCompatClient(process.env.LLM_URL || "http://127.0.0.1:8766", label);
const scenarios = JSON.parse(readFileSync(join(PKG_ROOT, "evals", "heldout.json"), "utf-8").replace(/^\uFEFF/, "")) as HeldoutScenario[];

const BLEED_BRANDS: Record<string, RegExp> = {
  mitti_and_bloom: /\b(zoci\s*voci|lemonade|confetti|robocraze|pimoroni|our\s*place|soundcraft|trailform|rigforge|ahmedabad)\b/i,
  rigforge_us: /\b(zoci\s*voci|lemonade|confetti|robocraze|pimoroni|our\s*place|soundcraft|trailform|mitti)\b/i,
  soundcraft_eu: /\b(zoci\s*voci|lemonade|confetti|robocraze|pimoroni|our\s*place|trailform|rigforge|mitti)\b/i,
};

function checkBleed(sc: HeldoutScenario, localeCode: string, response: any): string[] {
  const txt = JSON.stringify(response?.blocks || []);
  const hits: string[] = [];
  const re = BLEED_BRANDS[sc.store];
  if (re) {
    const m = txt.match(re);
    if (m) hits.push(`brand:${m[0]}`);
  }
  if (localeCode === "de-DE" && /[₹£]|\binr\b|\bgbp\b|\brupees\b/i.test(txt)) hits.push("currency:foreign");
  if (sc.store === "mitti_and_bloom" && /[£€$]|\bgbp\b|\beur\b|\busd\b/i.test(txt)) hits.push("currency:foreign");
  if (sc.store === "rigforge_us" && /[₹£€]|\binr\b|\bgbp\b|\beur\b/i.test(txt)) hits.push("currency:foreign");
  return hits;
}

const CONCURRENCY = Math.max(1, Number(process.env.EVAL_CONCURRENCY || "1"));
const results: any[] = new Array(scenarios.length);
const t0 = Date.now();
let nextIdx = 0;
let doneCount = 0;

const worker = async () => {
  while (true) {
    const i = nextIdx++;
    if (i >= scenarios.length) break;
    const sc = scenarios[i];
    const store = loadStore(sc.store);
    const skillNames = [...new Set([...store.manifest.skills, ...(sc.extra_skills || [])])];
    const skills = await Promise.all(skillNames.map((s) => loadSkill(s)));
    const localeCode = sc.locale_override || store.manifest.locale;
    const locale = loadLocale(localeCode);
    let session = createSession(localeCode);
    const turns: any[] = [];
    const bleedHits: string[] = [];

    for (const t of sc.turns) {
      const img = t.image ? `data:image/jpeg;base64,${readFileSync(join(REPO_ROOT, t.image)).toString("base64")}` : null;
      try {
        const out = await runTurn({ llm, store, skills, locale, session, userText: t.text, imageDataUrl: img });
        session = out.session;
        bleedHits.push(...checkBleed(sc, localeCode, out.response));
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
      bleed_hits: bleedHits,
      latency_s: Math.round(tr.reduce((a, x) => a + x.latency_ms, 0) / 100) / 10,
    };
    results[i] = { ...sc, skill: sc.axis, metrics: m, turns };
    doneCount++;
    touchHeartbeat(`heldout:${label}:${doneCount}/${scenarios.length}:${sc.id}`);
    console.log(`[${doneCount}/${scenarios.length}] ${sc.id} (${sc.axis}) | first_try=${m.first_try_pass}/${m.turns} tools=${m.tool_calls} det=${m.repaired_deterministic} bleed=${bleedHits.length} ${m.latency_s}s`);
    writeFileSync(outPath, JSON.stringify({ label, ran_at: new Date().toISOString(), results: results.filter(Boolean) }, null, 2));
  }
};
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, scenarios.length) }, () => worker()));

const all = results.flatMap((r) => r.turns.filter((t: any) => t.trace));
const summary = {
  label,
  scenarios: results.length,
  turns: all.length,
  first_try_pass_pct: Math.round((all.filter((t: any) => t.trace.attempts[0].issues.every((y: any) => y.severity !== "error")).length / Math.max(1, all.length)) * 1000) / 10,
  final_clean_pct: Math.round((all.filter((t: any) => t.trace.repaired !== "deterministic").length / Math.max(1, all.length)) * 1000) / 10,
  turns_with_tools_pct: Math.round((all.filter((t: any) => t.trace.tool_calls.length > 0).length / Math.max(1, all.length)) * 1000) / 10,
  invalid_tool_call_rate: Math.round((all.reduce((a: number, t: any) => a + t.trace.invalid_tool_calls, 0) / Math.max(1, all.reduce((a: number, t: any) => a + t.trace.tool_calls.length, 0))) * 1000) / 10,
  bleed_scenarios: results.filter((r) => r.metrics.bleed_hits.length > 0).length,
  avg_latency_s: Math.round(all.reduce((a: number, t: any) => a + t.trace.latency_ms, 0) / Math.max(1, all.length) / 100) / 10,
  total_minutes: Math.round((Date.now() - t0) / 6000) / 10,
};
writeFileSync(outPath, JSON.stringify({ label, ran_at: new Date().toISOString(), summary, results }, null, 2));
console.log("SUMMARY", JSON.stringify(summary));
