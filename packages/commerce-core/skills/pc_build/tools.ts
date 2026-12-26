// PC build skill pack (HELD-OUT vertical for Phase 2 & Phase 4 acid test): deterministic part compatibility checks.
import type { Json, Tool, ToolResult, ToolWarning, Verifier, VerifierIssue } from "../../src/contracts.ts";
import { referencedIds } from "../../src/protocol.ts";
import { resolveOffer } from "../../src/tools/universal.ts";
import { describeFixes } from "../../src/verifiers/universal.ts";

type Spec = Record<string, any>;

const SOCKET_RAM_REQ: Record<string, string> = { AM5: "DDR5", AM4: "DDR4" };

const checkPc: Tool = {
  declaration: {
    name: "check_pc_compatibility",
    version: "1.1",
    skill_tags: ["pc_build"],
    description: "WHEN TO CALL: ALWAYS call on your candidate parts BEFORE recommending a PC build or answering 'does this fit?'. Checks socket, CPU-to-RAM and motherboard-to-RAM generation (DDR4/DDR5), form-factor (ATX/mATX), GPU case clearance (mm), cooler socket/TDP and PSU wattage headroom. Accepts product ids or exact names.",
    parameters: {
      type: "object",
      properties: {
        ids: { type: "array", items: { type: "string" }, description: "Product ids (or exact names) to check together." },
        max_gpu_length_mm: { type: "number", description: "Optional existing case GPU clearance in mm." },
        target_use: { type: "string", enum: ["gaming_1080p", "gaming_1440p", "workstation", "quiet_home", "upgrade"], description: "Build goal." },
      },
      required: ["ids"],
    },
  },
  run(args: Json, ctx): ToolResult {
    const rawIds = (Array.isArray(args.ids) ? args.ids : []).map(String);
    const items = rawIds.map((raw) => {
      const o = resolveOffer(ctx.store, raw) ?? undefined;
      const id = o ? o.product_id : raw;
      return { id, o, s: (ctx.store.specs[id] || {}) as Spec };
    });
    const warnings: ToolWarning[] = [];
    for (const x of items) if (!x.o) warnings.push({ severity: "critical", code: "UNKNOWN_ID", message: `Unknown product ${x.id}.`, about: [x.id] });

    const byType = (t: string) => items.filter((x) => x.s.product_type === t);
    const findFix = (t: string, pred: (s: Spec) => boolean) =>
      ctx.store.offers
        .filter((o) => o.available)
        .filter((o) => {
          const s = (ctx.store.specs[o.product_id] || {}) as Spec;
          return s.product_type === t && pred(s);
        })
        .sort((a, b) => a.price_min - b.price_min)
        .slice(0, 3)
        .map((o) => o.product_id);

    const cpu = byType("cpu")[0];
    const mobo = byType("motherboard")[0];
    const ram = byType("ram")[0];
    const gpu = byType("gpu")[0];
    const psu = byType("psu")[0];
    const pccase = byType("case")[0];
    const cooler = byType("cooler")[0];

    if (cpu && mobo && cpu.s.socket && mobo.s.socket && cpu.s.socket !== mobo.s.socket) {
      warnings.push({
        severity: "critical",
        code: "SOCKET_MISMATCH",
        message: `${cpu.o?.title} (${cpu.s.socket}) does not fit ${mobo.o?.title} (${mobo.s.socket}).`,
        fix_candidates: findFix("motherboard", (s) => s.socket === cpu.s.socket),
        about: [cpu.id, mobo.id],
      });
    }
    const cpuRamReq = cpu ? String(cpu.s.ram_type || SOCKET_RAM_REQ[String(cpu.s.socket || "")] || "") : "";
    if (cpu && ram && cpuRamReq && ram.s.ram_type && ram.s.ram_type !== cpuRamReq) {
      warnings.push({
        severity: "critical",
        code: "RAM_CPU_MISMATCH",
        message: `${cpu.o?.title} (${cpu.s.socket}) requires ${cpuRamReq} memory, so ${ram.o?.title} (${ram.s.ram_type}) is incompatible with the CPU even if the motherboard accepts ${ram.s.ram_type}.`,
        fix_candidates: findFix("ram", (s) => s.ram_type === cpuRamReq),
        about: [cpu.id, ram.id],
      });
    }
    if (ram && mobo && ram.s.ram_type && mobo.s.ram_type && ram.s.ram_type !== mobo.s.ram_type) {
      warnings.push({
        severity: "critical",
        code: "RAM_TYPE_MISMATCH",
        message: `${ram.o?.title} (${ram.s.ram_type}) is incompatible with ${mobo.o?.title} (supports ${mobo.s.ram_type}).`,
        fix_candidates: findFix("ram", (s) => s.ram_type === mobo.s.ram_type),
        about: [ram.id, mobo.id],
      });
    }
    if (mobo && pccase && mobo.s.form_factor === "ATX" && pccase.s.form_factor === "mATX") {
      warnings.push({
        severity: "critical",
        code: "FORM_FACTOR_MISMATCH",
        message: `${mobo.o?.title} (ATX) will not fit inside mATX case ${pccase.o?.title}.`,
        fix_candidates: findFix("motherboard", (s) => s.form_factor === "mATX" && (!cpu || s.socket === cpu.s.socket)),
        about: [mobo.id, pccase.id],
      });
    }
    const maxGpuMm = Number(args.max_gpu_length_mm || pccase?.s.max_gpu_length_mm || ctx.session.slots.max_gpu_length_mm || 0);
    if (gpu && maxGpuMm > 0 && Number(gpu.s.length_mm) > maxGpuMm) {
      warnings.push({
        severity: "critical",
        code: "GPU_TOO_LONG",
        message: `${gpu.o?.title} is ${gpu.s.length_mm}mm long, exceeding the ${maxGpuMm}mm case clearance.`,
        fix_candidates: findFix("gpu", (s) => Number(s.length_mm) <= maxGpuMm),
        about: [gpu.id],
      });
    }
    const cpuTdp = Number(cpu?.s.tdp_w) || 0;
    const gpuTdp = Number(gpu?.s.tdp_w) || 0;
    const recommendedPsu = cpu || gpu ? Math.ceil(((cpuTdp + gpuTdp + 150) * 1.25) / 50) * 50 : 0;
    if (psu && recommendedPsu > 0 && Number(psu.s.wattage_w) < recommendedPsu) {
      warnings.push({
        severity: "critical",
        code: "PSU_UNDERSIZED",
        message: `${psu.o?.title} (${psu.s.wattage_w}W) is below the recommended ${recommendedPsu}W for ${cpuTdp}W CPU + ${gpuTdp}W GPU + headroom.`,
        fix_candidates: findFix("psu", (s) => Number(s.wattage_w) >= recommendedPsu),
        about: [psu.id],
      });
    }
    if (cooler && cpu && cooler.s.tdp_w && Number(cooler.s.tdp_w) < cpuTdp) {
      warnings.push({
        severity: "advisory",
        code: "COOLER_TDP_LOW",
        message: `${cooler.o?.title} is rated for ${cooler.s.tdp_w}W, tight for ${cpu.o?.title} (${cpuTdp}W).`,
        fix_candidates: findFix("cooler", (s) => Number(s.tdp_w) >= cpuTdp),
        about: [cooler.id, cpu.id],
      });
    }
    return {
      ok: true,
      data: {
        compatible: warnings.filter((w) => w.severity === "critical").length === 0,
        checked_parts: items.map((x) => ({ id: x.id, type: x.s.product_type, socket: x.s.socket, ram_type: x.s.ram_type, form_factor: x.s.form_factor, length_mm: x.s.length_mm, tdp_w: x.s.tdp_w, wattage_w: x.s.wattage_w })),
        recommended_psu_w: recommendedPsu || null,
        max_gpu_length_mm: maxGpuMm || null,
      },
      warnings,
    };
  },
};

const pcCompat: Verifier = {
  id: "pc_compat_criticals",
  check(resp, ctx) {
    const issues: VerifierIssue[] = [];
    const ids = [...new Set(referencedIds(resp).filter((r) => r.item).map((r) => r.id))];
    if (ids.length >= 2) {
      const res = checkPc.run({ ids }, ctx);
      if ("warnings" in res && Array.isArray(res.warnings)) {
        for (const w of res.warnings) {
          if (w.severity === "critical" && w.code !== "UNKNOWN_ID") {
            const hint = w.fix_candidates?.length ? ` Fixes: ${describeFixes(ctx.store, w.fix_candidates, 3)}.` : "";
            issues.push({ code: w.code, severity: "error", message: `${w.message}${hint}`, fix_ids: w.fix_candidates });
          }
        }
      }
    }
    // Check if a full build kit misplaced the only GPU into optional while say mentions it as included
    const sayText = resp.blocks.filter((b) => b.type === "say").map((b) => (b.type === "say" ? b.text : "")).join(" ");
    for (const [i, b] of resp.blocks.entries()) {
      if (b.type !== "kit") continue;
      const reqTypes = new Set(b.required.map((it) => String((ctx.store.specs[it.id] || {}).product_type || "")));
      const optGpus = b.optional.filter((it) => String((ctx.store.specs[it.id] || {}).product_type || "") === "gpu");
      if (b.required.length >= 5 && reqTypes.has("cpu") && reqTypes.has("motherboard") && reqTypes.has("ram") && reqTypes.has("case") && reqTypes.has("psu") && !reqTypes.has("gpu") && optGpus.length > 0 && /\b(gpu|rtx|rx\s*\d|graphics|build|complete|total)\b/i.test(sayText)) {
        const gpuTitle = ctx.store.offersById.get(optGpus[0].id)?.title || optGpus[0].id;
        issues.push({
          code: "GPU_MISPLACED_OPTIONAL",
          severity: "error",
          message: `Complete PC kit puts GPU (${gpuTitle}) in "optional" while treating it as part of the build. Move the GPU into "required" and recalculate the total accurately.`,
          path: `blocks[${i}]`,
        });
      }
    }
    return issues;
  },
};

export const TOOLS: Tool[] = [checkPc];
export const VERIFIERS: Verifier[] = [pcCompat];
