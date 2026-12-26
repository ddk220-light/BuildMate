// Cookware skill pack: deterministic cooktop/oven/care fit checks.
import type { Json, Tool, ToolResult, ToolWarning, Verifier, VerifierIssue } from "../../src/contracts.ts";
import { referencedIds } from "../../src/protocol.ts";
import { resolveOffer } from "../../src/tools/universal.ts";
import { describeFixes } from "../../src/verifiers/universal.ts";

type Spec = Record<string, any>;

const checkFit: Tool = {
  declaration: {
    name: "check_cookware_fit",
    version: "1.0",
    skill_tags: ["cookware"],
    description: "Check whether cookware products fit the shopper's cooktop (e.g. induction), oven temperature and care needs. Returns warnings with compatible in-stock alternatives.",
    parameters: {
      type: "object",
      properties: {
        ids: { type: "array", items: { type: "string" }, description: "Product ids to check." },
        cooktop: { type: "string", enum: ["induction", "gas", "electric_coil", "ceramic_glass"], description: "Shopper's cooktop." },
        oven_temp_f: { type: "number", description: "Highest oven temperature they need, in °F." },
        dishwasher_required: { type: "boolean", description: "Shopper needs dishwasher-safe items." },
        avoid_nonstick_coatings: { type: "boolean", description: "Shopper wants to avoid nonstick coatings." },
      },
      required: ["ids"],
    },
  },
  run(args: Json, ctx): ToolResult {
    const ids = (Array.isArray(args.ids) ? args.ids : []).map(String);
    const cooktop = String(args.cooktop || ctx.session.slots.cooktop || "");
    const ovenF = Number(args.oven_temp_f) || null;
    const warnings: ToolWarning[] = [];
    const results: Json[] = [];
    const altsFor = (s: Spec, pred: (x: Spec) => boolean) =>
      ctx.store.offers
        .filter((o) => o.available)
        .filter((o) => {
          const x = (ctx.store.specs[o.product_id] || {}) as Spec;
          return x.product_type === s.product_type && pred(x);
        })
        .slice(0, 3)
        .map((o) => o.product_id);
    for (const rawId of ids) {
      const o = resolveOffer(ctx.store, rawId);
      if (!o) {
        warnings.push({ severity: "critical", code: "UNKNOWN_ID", message: `Unknown product ${rawId}.`, about: [rawId] });
        continue;
      }
      const id = o.product_id;
      const s = (ctx.store.specs[id] || {}) as Spec;
      const issues: string[] = [];
      if (cooktop === "induction" && s.induction_compatible === false) {
        issues.push("not induction compatible");
        warnings.push({ severity: "critical", code: "NOT_INDUCTION", message: `${o.title} won't work on induction.`, fix_candidates: altsFor(s, (x) => x.induction_compatible === true), about: [id] });
      }
      if (ovenF && typeof s.oven_safe_max_f === "number" && s.oven_safe_max_f < ovenF) {
        issues.push(`oven safe only to ${s.oven_safe_max_f}°F`);
        warnings.push({ severity: "critical", code: "OVEN_LIMIT", message: `${o.title} is oven safe only to ${s.oven_safe_max_f}°F (needs ${ovenF}°F).`, fix_candidates: altsFor(s, (x) => Number(x.oven_safe_max_f) >= ovenF), about: [id] });
      }
      if (args.dishwasher_required === true && s.dishwasher_safe === false) {
        issues.push("hand wash only");
        warnings.push({ severity: "advisory", code: "NOT_DISHWASHER_SAFE", message: `${o.title} is hand-wash only.`, fix_candidates: altsFor(s, (x) => x.dishwasher_safe === true), about: [id] });
      }
      if (args.avoid_nonstick_coatings === true && s.nonstick === true) {
        issues.push("has nonstick coating");
        warnings.push({ severity: "critical", code: "HAS_COATING", message: `${o.title} has a nonstick coating, which the shopper wants to avoid.`, fix_candidates: altsFor(s, (x) => x.nonstick === false), about: [id] });
      }
      results.push({ id, fits: issues.length === 0, issues, material: s.material ?? null, induction_compatible: s.induction_compatible ?? null, oven_safe_max_f: s.oven_safe_max_f ?? null });
    }
    return { ok: true, data: { cooktop: cooktop || null, results }, warnings };
  },
};

const cooktopFit: Verifier = {
  id: "cooktop_fit",
  check(resp, ctx) {
    const issues: VerifierIssue[] = [];
    if (ctx.session.slots.cooktop !== "induction") return issues;
    for (const r of referencedIds(resp)) {
      const s = (ctx.store.specs[r.id] || {}) as Spec;
      if (s.induction_compatible === false && r.item) {
        const fixes = ctx.store.offers.filter((o) => o.available && ((ctx.store.specs[o.product_id] || {}) as Spec).induction_compatible === true).slice(0, 3).map((o) => o.product_id);
        issues.push({ code: "NOT_INDUCTION", severity: "error", message: `${ctx.store.offersById.get(r.id)?.title} won't work on the shopper's induction cooktop.${fixes.length ? ` Swap for: ${describeFixes(ctx.store, fixes, 3)}.` : ""}`, path: r.path, fix_ids: fixes });
      }
    }
    return issues;
  },
};

export const TOOLS: Tool[] = [checkFit];
export const VERIFIERS: Verifier[] = [cooktopFit];
