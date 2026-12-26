// Outdoor apparel skill pack: weather/layering/waterproof checks and sizing notes.
import type { Json, Tool, ToolResult, ToolWarning, Verifier, VerifierIssue } from "../../src/contracts.ts";
import { referencedIds } from "../../src/protocol.ts";
import { resolveOffer } from "../../src/tools/universal.ts";
import { describeFixes } from "../../src/verifiers/universal.ts";

type Spec = Record<string, any>;

const checkApparel: Tool = {
  declaration: {
    name: "check_apparel_fit",
    version: "1.0",
    skill_tags: ["outdoor_apparel"],
    description: "Check outdoor apparel for weather protection (waterproof mm rating for rain, temperature rating vs climate °F), layering completeness, and sizing system notes. Returns warnings and compatible fix_candidates.",
    parameters: {
      type: "object",
      properties: {
        ids: { type: "array", items: { type: "string" }, description: "Product ids to check." },
        climate_temp_f: { type: "number", description: "Lowest expected temperature in °F." },
        heavy_rain: { type: "boolean", description: "True if expecting sustained heavy rain." },
        activity: { type: "string", enum: ["city_rain", "day_hike", "winter_commute", "backpacking", "trail_running"], description: "Primary activity." },
        sizing_system: { type: "string", enum: ["US", "UK", "EU"], description: "Preferred sizing system." },
      },
      required: ["ids"],
    },
  },
  run(args: Json, ctx): ToolResult {
    const ids = (Array.isArray(args.ids) ? args.ids : []).map(String);
    const tempF = typeof args.climate_temp_f === "number" ? args.climate_temp_f : typeof ctx.session.slots.climate_temp_f === "number" ? Number(ctx.session.slots.climate_temp_f) : null;
    const heavyRain = args.heavy_rain === true || ctx.session.slots.heavy_rain === true;
    const sizing = String(args.sizing_system || ctx.session.slots.sizing_system || "US");

    const warnings: ToolWarning[] = [];
    const results: Json[] = [];
    const byId = ids.map((raw) => {
      const o = resolveOffer(ctx.store, raw) ?? undefined;
      const id = o ? o.product_id : raw;
      return { id, o, s: (ctx.store.specs[id] || {}) as Spec };
    });
    const hasShell = byId.some((x) => (Number(x.s.waterproof_mm) || 0) >= 10000);
    const hasInsulOrMid = byId.some((x) => x.s.layer === "mid" || x.s.product_type === "insulated_jacket" || x.s.product_type === "base_layer");

    const findFix = (pred: (s: Spec) => boolean) =>
      ctx.store.offers
        .filter((o) => o.available && pred((ctx.store.specs[o.product_id] || {}) as Spec))
        .sort((a, b) => a.price_min - b.price_min)
        .slice(0, 3)
        .map((o) => o.product_id);

    for (const { id, o, s } of byId) {
      if (!o) {
        warnings.push({ severity: "critical", code: "UNKNOWN_ID", message: `Unknown product ${id}.`, about: [id] });
        continue;
      }
      const issues: string[] = [];
      const wp = Number(s.waterproof_mm) || 0;
      if (heavyRain && (s.layer === "outer" || s.product_type === "insulated_jacket" || s.product_type === "rain_shell") && wp < 10000 && !hasShell) {
        issues.push(`only ${wp}mm waterproof`);
        warnings.push({
          severity: "critical",
          code: "NOT_WATERPROOF_ENOUGH",
          message: `${o.title} is rated ${wp}mm (needs >=10,000mm for sustained heavy rain). Add a waterproof rain shell or swap.`,
          fix_candidates: findFix((x) => x.product_type === "rain_shell" && (Number(x.waterproof_mm) || 0) >= 10000),
          about: [id],
        });
      }
      if (tempF !== null && typeof s.temp_rating_f === "number" && s.temp_rating_f > tempF + 5) {
        const covered = hasInsulOrMid && s.layer === "outer";
        if (!covered) {
          issues.push(`rated to ${s.temp_rating_f}°F (needs ${tempF}°F)`);
          warnings.push({
            severity: "critical",
            code: "TOO_COLD_ALONE",
            message: `${o.title} alone is rated for ~${s.temp_rating_f}°F, which is too light for ${tempF}°F. Pair with a fleece midlayer or merino base layer, or pick a warmer jacket.`,
            fix_candidates: findFix((x) => x.product_type === "fleece_midlayer" || x.product_type === "base_layer" || (typeof x.temp_rating_f === "number" && x.temp_rating_f <= tempF)),
            about: [id],
          });
        }
      }
      results.push({ id, fits: issues.length === 0, issues, waterproof_mm: s.waterproof_mm ?? null, temp_rating_f: s.temp_rating_f ?? null, fit: s.fit ?? null, layer: s.layer ?? null });
    }
    const sizingNote = sizing === "EU" ? "US sizes run roughly 1 size down from EU apparel; footwear EU = US Men's + 33 (approx)." : sizing === "UK" ? "UK apparel matches roughly one label smaller in women's US; footwear UK = US Men's - 1." : "Standard US sizing; pick relaxed fit if layering over a thick fleece.";
    return { ok: true, data: { climate_temp_f: tempF, heavy_rain: heavyRain, sizing_system: sizing, sizing_note: sizingNote, results }, warnings };
  },
};

const apparelWeatherFit: Verifier = {
  id: "apparel_weather_fit",
  check(resp, ctx) {
    const issues: VerifierIssue[] = [];
    const heavyRain = ctx.session.slots.heavy_rain === true;
    if (!heavyRain) return issues;
    const ids = referencedIds(resp).map((r) => r.id);
    const hasShell = ids.some((id) => (Number(((ctx.store.specs[id] || {}) as Spec).waterproof_mm) || 0) >= 10000);
    if (hasShell) return issues;
    for (const r of referencedIds(resp)) {
      if (!r.item) continue;
      const s = (ctx.store.specs[r.id] || {}) as Spec;
      if (s.layer === "outer" && (Number(s.waterproof_mm) || 0) < 10000) {
        const fixes = ctx.store.offers.filter((o) => o.available && ((ctx.store.specs[o.product_id] || {}) as Spec).product_type === "rain_shell" && Number(((ctx.store.specs[o.product_id] || {}) as Spec).waterproof_mm) >= 10000).slice(0, 2).map((o) => o.product_id);
        issues.push({
          code: "NOT_WATERPROOF_ENOUGH",
          severity: "error",
          message: `${ctx.store.offersById.get(r.id)?.title} isn't waterproof enough for sustained heavy rain — include a >=10,000mm rain shell (${describeFixes(ctx.store, fixes, 2)}).`,
          path: r.path,
          fix_ids: fixes,
        });
        break;
      }
    }
    return issues;
  },
};

export const TOOLS: Tool[] = [checkApparel];
export const VERIFIERS: Verifier[] = [apparelWeatherFit];
