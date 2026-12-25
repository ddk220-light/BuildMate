// Skill pack registry: loads packages/commerce-core/skills/<name>/{skill.json, playbook.md, tools.ts}.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { SkillManifest, SkillPack, Tool, Verifier } from "./contracts.ts";
import { PKG_ROOT } from "./store.ts";
import { UNIVERSAL_TOOLS } from "./tools/universal.ts";

const cache = new Map<string, SkillPack>();

export async function loadSkill(name: string): Promise<SkillPack> {
  const hit = cache.get(name);
  if (hit) return hit;
  const dir = join(PKG_ROOT, "skills", name);
  const manifest = JSON.parse(readFileSync(join(dir, "skill.json"), "utf-8").replace(/^\uFEFF/, "")) as SkillManifest;
  const playbook = readFileSync(join(dir, "playbook.md"), "utf-8").replace(/^\uFEFF/, "");
  let tools: Tool[] = [];
  let verifiers: Verifier[] = [];
  const modPath = join(dir, "tools.ts");
  if (existsSync(modPath)) {
    const mod: any = await import(pathToFileURL(modPath).href);
    tools = mod.TOOLS || [];
    verifiers = mod.VERIFIERS || [];
  }
  const pack: SkillPack = { manifest, playbook, tools, verifiers };
  cache.set(name, pack);
  return pack;
}

/** Universal tools + each active skill's declared tools (deduped by name). */
export function toolsFor(skills: SkillPack[]): Tool[] {
  const byName = new Map<string, Tool>();
  for (const t of UNIVERSAL_TOOLS) byName.set(t.declaration.name, t);
  for (const s of skills) {
    for (const t of s.tools) if (s.manifest.tools.includes(t.declaration.name)) byName.set(t.declaration.name, t);
  }
  return [...byName.values()];
}
