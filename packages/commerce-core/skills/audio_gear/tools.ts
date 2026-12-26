// Audio gear skill pack: deterministic impedance/amp, leakage, latency and connector checks.
import type { Json, Tool, ToolResult, ToolWarning, Verifier, VerifierIssue } from "../../src/contracts.ts";
import { referencedIds } from "../../src/protocol.ts";
import { resolveOffer } from "../../src/tools/universal.ts";
import { describeFixes } from "../../src/verifiers/universal.ts";

type Spec = Record<string, any>;

const checkAudio: Tool = {
  declaration: {
    name: "check_audio_compatibility",
    version: "1.0",
    skill_tags: ["audio_gear"],
    description: "Check headphones, IEMs, microphones and DAC/amps for impedance/amplification needs, acoustic leakage, connector mismatches and wireless latency. Returns warnings with compatible in-stock fix_candidates.",
    parameters: {
      type: "object",
      properties: {
        ids: { type: "array", items: { type: "string" }, description: "Product ids to check together." },
        source_device: { type: "string", enum: ["phone", "laptop", "audio_interface", "desktop_pc", "console"], description: "What they will plug into." },
        use_case: { type: "string", enum: ["commute", "office", "studio_mixing", "gaming", "calls", "casual_home"], description: "Primary listening environment/use." },
        needs_mic: { type: "boolean", description: "True if the shopper needs a microphone." },
        low_latency_required: { type: "boolean", description: "True for competitive gaming or live monitoring." },
      },
      required: ["ids"],
    },
  },
  run(args: Json, ctx): ToolResult {
    const ids = (Array.isArray(args.ids) ? args.ids : []).map(String);
    const source = String(args.source_device || ctx.session.slots.source_device || "");
    const useCase = String(args.use_case || ctx.session.slots.use_case || "");
    const lowLatency = args.low_latency_required === true || ctx.session.slots.low_latency_required === true || useCase === "gaming";
    const needsMic = args.needs_mic === true || ctx.session.slots.needs_mic === true || useCase === "calls";

    const warnings: ToolWarning[] = [];
    const results: Json[] = [];
    const byId = ids.map((raw) => {
      const o = resolveOffer(ctx.store, raw) ?? undefined;
      const id = o ? o.product_id : raw;
      return { id, o, s: (ctx.store.specs[id] || {}) as Spec };
    });
    const hasAmp = byId.some((x) => x.s.product_type === "dac_amp");
    const hasMic = byId.some((x) => x.s.product_type === "microphone" || x.s.has_mic === true);

    const findType = (type: string, pred: (s: Spec) => boolean = () => true) =>
      ctx.store.offers
        .filter((o) => o.available)
        .filter((o) => {
          const s = (ctx.store.specs[o.product_id] || {}) as Spec;
          return s.product_type === type && pred(s);
        })
        .sort((a, b) => a.price_min - b.price_min)
        .slice(0, 3)
        .map((o) => o.product_id);

    for (const { id, o, s } of byId) {
      if (!o) {
        warnings.push({ severity: "critical", code: "UNKNOWN_ID", message: `Unknown product ${id}.`, about: [id] });
        continue;
      }
      const issues: string[] = [];
      const imp = Number(s.impedance_ohm) || 0;
      if (imp > 80 && !hasAmp && source !== "audio_interface") {
        issues.push(`${imp}Ω needs a headphone amp`);
        warnings.push({
          severity: "critical",
          code: "NEEDS_HEADPHONE_AMP",
          message: `${o.title} is ${imp}Ω — a ${source || "phone/laptop"} output will sound quiet or thin without a dedicated DAC/amp.`,
          fix_candidates: findType("dac_amp"),
          about: [id],
        });
      }
      if (s.design === "open_back" && (useCase === "commute" || useCase === "office")) {
        issues.push("open-back leaks sound");
        warnings.push({
          severity: "advisory",
          code: "OPEN_BACK_LEAKAGE",
          message: `${o.title} is open-back: sound leaks both ways, which isn't ideal for a noisy ${useCase}.`,
          fix_candidates: findType("headphone_over_ear", (x) => x.design === "closed_back" || x.anc === true),
          about: [id],
        });
      }
      if (lowLatency && s.wireless === true && s.connector === "bluetooth" && !s.low_latency_dongle) {
        issues.push("Bluetooth latency lag");
        warnings.push({
          severity: "advisory",
          code: "BT_LATENCY",
          message: `${o.title} uses standard Bluetooth, which can add noticeable audio lag for competitive gaming or live monitoring.`,
          fix_candidates: findType("headphone_over_ear", (x) => x.low_latency_dongle === true || x.wireless === false),
          about: [id],
        });
      }
      if (s.connector === "xlr" && (source === "phone" || source === "laptop" || source === "console")) {
        issues.push("XLR requires audio interface");
        warnings.push({
          severity: "critical",
          code: "XLR_NEEDS_INTERFACE",
          message: `${o.title} uses an XLR connector and cannot plug directly into a ${source} without an audio interface/preamp.`,
          fix_candidates: findType("microphone", (x) => x.connector === "usb_c"),
          about: [id],
        });
      }
      if (s.connector === "6.35mm" && (source === "phone" || source === "laptop") && !hasAmp) {
        issues.push("6.35mm needs adapter or amp");
        warnings.push({
          severity: "advisory",
          code: "NEEDS_635_ADAPTER",
          message: `${o.title} terminates in 6.35mm; add a 6.35mm-to-3.5mm adapter or USB DAC/amp for a ${source}.`,
          fix_candidates: findType("accessory", (x) => /adapter/i.test(String(ctx.store.offersById.get(id)?.title || ""))) .concat(findType("dac_amp")).slice(0, 3),
          about: [id],
        });
      }
      results.push({ id, fits: issues.length === 0, issues, design: s.design ?? null, impedance_ohm: s.impedance_ohm ?? null, connector: s.connector ?? null, has_mic: s.has_mic ?? false });
    }
    if (needsMic && !hasMic) {
      warnings.push({
        severity: "advisory",
        code: "MISSING_MIC",
        message: "Shopper asked for a microphone, but none of the selected items include one.",
        fix_candidates: findType("microphone"),
      });
    }
    return { ok: true, data: { source_device: source || null, use_case: useCase || null, has_amp: hasAmp, results }, warnings };
  },
};

const audioCompat: Verifier = {
  id: "audio_compat",
  check(resp, ctx) {
    const issues: VerifierIssue[] = [];
    const ids = referencedIds(resp).map((r) => r.id);
    const hasAmp = ids.some((id) => ((ctx.store.specs[id] || {}) as Spec).product_type === "dac_amp");
    const hasInterface = ids.some((id) => {
      const sp = (ctx.store.specs[id] || {}) as Spec;
      return sp.product_type === "dac_amp" && sp.connector === "xlr";
    });
    const source = String(ctx.session.slots.source_device || "");
    for (const r of referencedIds(resp)) {
      if (!r.item) continue;
      const s = (ctx.store.specs[r.id] || {}) as Spec;
      const o = ctx.store.offersById.get(r.id);
      if (Number(s.impedance_ohm) > 80 && !hasAmp && source !== "audio_interface" && (source === "phone" || source === "laptop")) {
        const ampIds = ctx.store.offers.filter((x) => x.available && ((ctx.store.specs[x.product_id] || {}) as Spec).product_type === "dac_amp").slice(0, 2).map((x) => x.product_id);
        issues.push({
          code: "NEEDS_HEADPHONE_AMP",
          severity: "error",
          message: `${o?.title} (${s.impedance_ohm}Ω) needs a DAC/amp with a ${source}. Add a DAC/amp (${describeFixes(ctx.store, ampIds, 2)}) or recommend a lower-impedance model.`,
          path: r.path,
          fix_ids: ampIds,
        });
      }
      if (s.product_type === "microphone" && s.connector === "xlr" && !hasInterface && (source === "phone" || source === "laptop")) {
        issues.push({
          code: "XLR_NEEDS_INTERFACE",
          severity: "error",
          message: `${o?.title} is XLR and can't plug straight into a ${source}.`,
          path: r.path,
        });
      }
    }
    return issues;
  },
};

export const TOOLS: Tool[] = [checkAudio];
export const VERIFIERS: Verifier[] = [audioCompat];
