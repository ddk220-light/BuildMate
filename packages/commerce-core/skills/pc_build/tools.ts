// PC build skill pack (HELD-OUT vertical for Phase 2 & Phase 4 acid test): deterministic part compatibility checks.
import type { Json, Tool, ToolResult, ToolWarning, Verifier, VerifierIssue } from "../../src/contracts.ts";
import { referencedIds } from "../../src/protocol.ts";

type Spec = Record<string, any>;

const checkPc: Tool = {
  declaration: {
    name: "check_pc_compatibility",
    version: "1.0",
    skill_tags: ["pc_build"],
    description: "Check a list of PC components for socket, RAM generation (DDR4/DDR5), form-factor (ATX/mATX), GPU case clearance (mm), cooler socket/TDP and PSU wattage headroom. Returns critical warnings and compatible in-stock fix_candidates.",
    parameters: {
      type: "object",
      properties: {
        ids: { type: "array", items: { type: "string" }, description: "Product ids to check together." },
        max_gpu_length_mm: { type: "number", description: "Optional existing case GPU clearance in mm." },
        target_use: { type: "string", enum: ["gaming_1080p", "gaming_1440p", "workstation", "quiet_home", "upgrade"], description: "Build goal." },
      },
      required: ["ids"],
    },
  },
  run(args: Json, ctx): ToolResult {
    const ids = (Array.isArray(args.ids) ? args.ids : []).map(String);
    const items = ids.map((id) => ({ id, o: ctx.store.offersById.get(id), s: (ctx.store.specs[id] || {}) as Spec }));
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
    const ids = referencedIds(resp).filter((r) => r.item).map((r) => r.id);
    if (ids.length < 2) return issues;
    const res = checkPc.run({ ids }, ctx);
    if ("warnings" in res && Array.isArray(res.warnings)) {
      for (const w of res.warnings) {
        if (w.severity === "critical" && w.code !== "UNKNOWN_ID") {
          issues.push({ code: w.code, severity: "error", message: w.message, fix_ids: w.fix_candidates });
        }
      }
    }
    return issues;
  },
};

export const TOOLS: Tool[] = [checkPc];
export const VERIFIERS: Verifier[] = [pcCompat];
