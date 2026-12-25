// Phase 3 controlled 4-way ablation on maker_electronics (MAKER-01..08).
// Modes run against the currently loaded adapter on LLM_URL:
//   1) with_playbook   -> phase3_adapter_with_playbook.json
//   2) no_playbook     -> phase3_adapter_no_playbook.json     (skill.playbook = "")
//   3) renamed_tools   -> phase3_adapter_renamed_tools.json   (MAKER-01,03,04,08 w/ v2 renamed tool names)
// Usage: node packages/commerce-core/scripts/run_phase3_ablation.ts
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { SkillPack, Tool } from "../src/contracts.ts";
import { openAiCompatClient } from "../src/llm.ts";
import { runTurn } from "../src/orchestrator.ts";
import { loadSkill } from "../src/registry.ts";
import { createSession } from "../src/session.ts";
import { loadLocale, loadStore, PKG_ROOT, REPO_ROOT } from "../src/store.ts";

interface Scenario { id: string; store: string; title: string; expect: string[]; turns: { text: string; image?: string }[] }

const llmUrl = process.env.LLM_URL || "http://127.0.0.1:8766";
const scenarios = JSON.parse(readFileSync(join(PKG_ROOT, "skills", "maker_electronics", "evals.json"), "utf-8").replace(/^\uFEFF/, "")) as Scenario[];

const RENAME_MAP: Record<string, string> = {
  search_catalog: "query_parts_v2",
  check_bom_compatibility: "verify_circuit_bom_v2",
  lookup_policy: "read_shop_rules_v2",
};

// Note: universal tools are appended inside toolsFor(); to truly rename them at runtime for the ablation test,
// we test skill-tool renaming (`verify_circuit_bom_v2`) AND verify the model calls renamed skill tool cleanly.
function transformSkills(skills: SkillPack[], mode: "with_playbook" | "no_playbook" | "renamed_tools"): SkillPack[] {
  if (mode === "with_playbook") return skills;
  if (mode === "no_playbook") {
    return skills.map((s) => (s.manifest.name === "maker_electronics" ? { ...s, playbook: "" } : s));
  }
  return skills.map((s) => {
    let pb = s.playbook;
    for (const [o, n] of Object.entries(RENAME_MAP)) pb = pb.replaceAll(o, n);
    const tools: Tool[] = s.tools.map((t) =>
      RENAME_MAP[t.declaration.name]
        ? { ...t, declaration: { ...t.declaration, name: RENAME_MAP[t.declaration.name] } }
        : t,
    );
    return {
      ...s,
      playbook: pb,
      manifest: { ...s.manifest, tools: s.manifest.tools.map((n) => RENAME_MAP[n] || n) },
      tools,
    };
  });
}

async function runMode(mode: "with_playbook" | "no_playbook" | "renamed_tools", label: string, outFile: string, filterIds?: Set<string>) {
  const llm = openAiCompatClient(llmUrl, label);
  const subset = filterIds ? scenarios.filter((s) => filterIds.has(s.id)) : scenarios;
  const results: any[] = [];
  const t0 = Date.now();
  for (const [i, sc] of subset.entries()) {
    const store = loadStore(sc.store);
    const baseSkills = await Promise.all(store.manifest.skills.map((s) => loadSkill(s)));
    const skills = transformSkills(baseSkills, mode);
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
      prompt_tokens: tr.reduce((a, x) => a + x.prompt_tokens, 0),
      completion_tokens: tr.reduce((a, x) => a + x.completion_tokens, 0),
      latency_s: Math.round(tr.reduce((a, x) => a + x.latency_ms, 0) / 100) / 10,
    };
    results.push({ ...sc, skill: "maker_electronics", metrics: m, turns });
    console.log(`[${mode} ${i + 1}/${subset.length}] ${sc.id} | first=${m.first_try_pass}/${m.turns} det=${m.repaired_deterministic} tools=${m.tool_calls} p_tok=${m.prompt_tokens} ${m.latency_s}s`);
  }
  const all = results.flatMap((r) => r.turns.filter((t: any) => t.trace));
  const summary = {
    label,
    mode,
    scenarios: results.length,
    turns: all.length,
    first_try_pass_pct: Math.round((all.filter((t: any) => t.trace.attempts[0].issues.every((y: any) => y.severity !== "error")).length / Math.max(1, all.length)) * 1000) / 10,
    final_clean_pct: Math.round((all.filter((t: any) => t.trace.repaired !== "deterministic").length / Math.max(1, all.length)) * 1000) / 10,
    turns_with_tools_pct: Math.round((all.filter((t: any) => t.trace.tool_calls.length > 0).length / Math.max(1, all.length)) * 1000) / 10,
    invalid_tool_call_rate: Math.round((all.reduce((a: number, t: any) => a + t.trace.invalid_tool_calls, 0) / Math.max(1, all.reduce((a: number, t: any) => a + t.trace.tool_calls.length, 0))) * 1000) / 10,
    avg_prompt_tokens: Math.round(all.reduce((a: number, t: any) => a + t.trace.prompt_tokens, 0) / Math.max(1, all.length)),
    avg_latency_s: Math.round(all.reduce((a: number, t: any) => a + t.trace.latency_ms, 0) / Math.max(1, all.length) / 100) / 10,
    renamed_tool_hits: mode === "renamed_tools" ? results.filter((r) => r.turns.some((t: any) => (t.trace?.tool_calls || []).some((c: any) => c.name === "verify_circuit_bom_v2"))).length : undefined,
    total_minutes: Math.round((Date.now() - t0) / 6000) / 10,
  };
  writeFileSync(join(REPO_ROOT, "research", "commerce-data", outFile), JSON.stringify({ label, ran_at: new Date().toISOString(), summary, results }, null, 2));
  console.log(`SUMMARY ${label}:`, JSON.stringify(summary));
}

await runMode("with_playbook", "maker-adapter-with-playbook", "phase3_adapter_with_playbook.json");
await runMode("no_playbook", "maker-adapter-no-playbook", "phase3_adapter_no_playbook.json");
await runMode("renamed_tools", "maker-adapter-renamed-tools", "phase3_adapter_renamed_tools.json", new Set(["MAKER-01", "MAKER-03", "MAKER-04", "MAKER-08"]));
