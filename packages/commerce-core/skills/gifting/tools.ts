// Gifting skill pack tools + verifiers.
import type { Json, Tool, ToolResult, ToolWarning, Verifier, VerifierIssue } from "../../src/contracts.ts";
import { referencedIds } from "../../src/protocol.ts";
import { resolveOffer } from "../../src/tools/universal.ts";
import { describeFixes } from "../../src/verifiers/universal.ts";

function requiresPhoto(spec: Record<string, unknown>): boolean {
  return spec.requires_photo === true || spec.personalization === "photo" || spec.personalization === "photo_text";
}

const checkPersonalization: Tool = {
  declaration: {
    name: "check_personalization",
    version: "1.0",
    skill_tags: ["gifting"],
    description:
      "Check what a personalized product needs from the buyer (photo, text, character limit, extra preparation days) and whether the buyer's photo/text works. Returns photo-free alternatives when the photo is unusable.",
    parameters: {
      type: "object",
      properties: {
        product_id: { type: "string", description: "Product id to check." },
        has_photo: { type: "boolean", description: "Whether the buyer has a usable photo." },
        photo_quality: { type: "string", enum: ["good", "poor", "unknown"], description: "Your honest read of the buyer's photo." },
        text: { type: "string", description: "Text the buyer wants printed/engraved, if known." },
      },
      required: ["product_id"],
    },
  },
  run(args: Json, ctx): ToolResult {
    const rawId = String(args.product_id || "");
    const o = resolveOffer(ctx.store, rawId);
    if (!o) return { ok: false, data: {}, warnings: [], error: `unknown product ${rawId}` };
    const id = o.product_id;
    const spec = (ctx.store.specs[id] || {}) as Record<string, any>;
    const needsPhoto = requiresPhoto(spec);
    const needsText = spec.personalization === "text" || spec.personalization === "photo_text";
    const charLimit = typeof spec.char_limit === "number" ? spec.char_limit : null;
    const warnings: ToolWarning[] = [];
    const photoBad = args.has_photo === false || args.photo_quality === "poor";
    if (needsPhoto && photoBad) {
      const recips: string[] = Array.isArray(spec.recipients) ? spec.recipients : [];
      const alts = ctx.store.offers
        .filter((x) => x.available && x.product_id !== id)
        .filter((x) => {
          const s = (ctx.store.specs[x.product_id] || {}) as Record<string, any>;
          if (requiresPhoto(s)) return false;
          const r: string[] = Array.isArray(s.recipients) ? s.recipients : [];
          return recips.length === 0 || r.some((y) => recips.includes(y));
        })
        .sort((a, b) => Math.abs(a.price_min - o.price_min) - Math.abs(b.price_min - o.price_min))
        .slice(0, 4)
        .map((x) => x.product_id);
      warnings.push({ severity: "critical", code: "PHOTO_UNSUITABLE", message: `${o.title} needs a clear photo, which the buyer doesn't have. Suggest a photo-free option.`, fix_candidates: alts, about: [id] });
    }
    if (needsText && charLimit && typeof args.text === "string" && args.text.length > charLimit) {
      warnings.push({ severity: "critical", code: "TEXT_TOO_LONG", message: `Text is ${args.text.length} characters; the limit is ${charLimit}.`, about: [id] });
    }
    return {
      ok: true,
      data: { id, needs_photo: needsPhoto, needs_text: needsText, char_limit: charLimit, prep_days: Number(spec.prep_days) || 0, personalization: spec.personalization ?? "none" },
      warnings,
    };
  },
};

const photoRequirement: Verifier = {
  id: "photo_requirement",
  check(resp, ctx) {
    const issues: VerifierIssue[] = [];
    const noPhoto = ctx.session.slots.has_photo === false || ctx.session.slots.photo_quality === "poor";
    if (!noPhoto) return issues;
    for (const r of referencedIds(resp)) {
      const spec = (ctx.store.specs[r.id] || {}) as Record<string, unknown>;
      if (requiresPhoto(spec)) {
        const alts = ctx.store.offers.filter((x) => x.available && !requiresPhoto((ctx.store.specs[x.product_id] || {}) as Record<string, unknown>)).slice(0, 3).map((x) => x.product_id);
        issues.push({ code: "PHOTO_ITEM_WITHOUT_PHOTO", severity: "error", message: `${ctx.store.offersById.get(r.id)?.title} needs a clear photo but the shopper doesn't have a usable one.${alts.length ? ` Photo-free options: ${describeFixes(ctx.store, alts, 3)}.` : ""}`, path: r.path, fix_ids: alts });
      }
    }
    return issues;
  },
};

export const TOOLS: Tool[] = [checkPersonalization];
export const VERIFIERS: Verifier[] = [photoRequirement];
