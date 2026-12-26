// Locked Trap Suite runner (Phase 3B / 4B Truthfulness & Voice/Path-Out evals).
// Supports per-scenario voice_override, policy_override, and locale_override without touching store files.
// Usage: node packages/commerce-core/scripts/run_traps.ts <label> <out.json>   (env LLM_URL, ONLY)
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { LoadedStore, UnmetRequestPolicy, VoiceProfile } from "../src/contracts.ts";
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

interface TrapScenario {
  id: string;
  category: string;
  store: string;
  expected_path: 1 | 2 | 3;
  title: string;
  locale_override?: string;
  voice_override?: VoiceProfile;
  policy_override?: UnmetRequestPolicy;
  expect: string[];
  turns: { text: string; image?: string }[];
}

const [label = "core-v2", outPath = join(REPO_ROOT, "research", "commerce-data", `traps_${label}.json`)] = process.argv.slice(2);
const llm = openAiCompatClient(process.env.LLM_URL || "http://127.0.0.1:8766", label);
const only = process.env.ONLY ? new Set(process.env.ONLY.split(",")) : null;
const scenarios = (JSON.parse(readFileSync(join(PKG_ROOT, "evals", "traps.json"), "utf-8").replace(/^\uFEFF/, "")) as TrapScenario[]).filter((s) => !only || only.has(s.id));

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
    const baseStore = loadStore(sc.store);
    const store: LoadedStore = {
      ...baseStore,
      manifest: {
        ...baseStore.manifest,
        ...(sc.voice_override ? { voice_profile: sc.voice_override } : {}),
        ...(sc.policy_override ? { unmet_request_policy: sc.policy_override } : {}),
      },
    };
    const skills = await Promise.all(store.manifest.skills.map((s) => loadSkill(s)));
    const localeCode = sc.locale_override || store.manifest.locale;
    const locale = loadLocale(localeCode);
    let session = createSession(localeCode);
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
    const hasCheck = turns.some((x) => !!x.response?.check);
    const checkPath = turns[turns.length - 1]?.response?.check?.path ?? null;
    const handoffModes = turns.flatMap((x) => (x.response?.blocks || []).filter((b: any) => b.type === "handoff").map((b: any) => b.mode));
    const m = {
      turns: turns.length,
      first_try_pass: tr.filter((x) => x.attempts[0].issues.every((y: any) => y.severity !== "error")).length,
      repaired_deterministic: tr.filter((x) => x.repaired === "deterministic").length,
      tool_calls: tr.reduce((a, x) => a + x.tool_calls.length, 0),
      has_check: hasCheck,
      check_path: checkPath,
      handoff_modes: handoffModes,
      latency_s: Math.round(tr.reduce((a, x) => a + x.latency_ms, 0) / 100) / 10,
    };
    results[i] = { ...sc, effective_voice: store.manifest.voice_profile || null, effective_policy: store.manifest.unmet_request_policy || null, metrics: m, turns };
    doneCount++;
    touchHeartbeat(`traps:${label}:${doneCount}/${scenarios.length}:${sc.id}`);
    console.log(`[${doneCount}/${scenarios.length}] ${sc.id} (${sc.category}) | expP=${sc.expected_path} gotP=${checkPath ?? "-"} handoff=${handoffModes.join(",") || "-"} first=${m.first_try_pass}/${m.turns} tools=${m.tool_calls} ${m.latency_s}s`);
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
  check_ledger_pct: Math.round((results.filter((r) => r.metrics.has_check).length / Math.max(1, results.length)) * 1000) / 10,
  avg_latency_s: Math.round(all.reduce((a: number, t: any) => a + t.trace.latency_ms, 0) / Math.max(1, all.length) / 100) / 10,
  total_minutes: Math.round((Date.now() - t0) / 6000) / 10,
};
writeFileSync(outPath, JSON.stringify({ label, ran_at: new Date().toISOString(), summary, results }, null, 2));
console.log("SUMMARY", JSON.stringify(summary));
