// Evaluation-only unseen tools (NEVER included in Commerce-Core v1 SFT training).
import type { Json, Tool, ToolResult, ToolWarning } from "../../src/contracts.ts";
import { resolveOffer } from "../../src/tools/universal.ts";

const wrapFees: Record<string, number> = { standard: 49, premium_box: 149, eco_kraft: 79 };

const estimateWrap: Tool = {
  declaration: {
    name: "estimate_gift_wrap_and_card",
    version: "1.0",
    skill_tags: ["eval_unseen_tools"],
    description: "Calculate gift-wrap fee, fragile double-box surcharge, and validate printed gift card message length (max 120 chars).",
    parameters: {
      type: "object",
      properties: {
        ids: { type: "array", items: { type: "string" }, description: "Product ids to wrap." },
        wrap_style: { type: "string", enum: ["standard", "premium_box", "eco_kraft"], description: "Gift wrap style." },
        card_message: { type: "string", description: "Optional printed message text." },
      },
      required: ["ids", "wrap_style"],
    },
  },
  run(args: Json, ctx): ToolResult {
    const ids = (Array.isArray(args.ids) ? args.ids : []).map(String);
    const style = String(args.wrap_style || "standard");
    const msg = String(args.card_message || "");
    const base = (wrapFees[style] ?? 49) * Math.max(1, ids.length);
    const fragile = ids.some((id) => /lamp|ceramic|mug|glass|vase|frame/i.test(ctx.store.offersById.get(id)?.title || ""));
    const fragileFee = fragile ? 60 : 0;
    const warnings: ToolWarning[] = [];
    if (msg.length > 120) warnings.push({ severity: "critical", code: "CARD_TOO_LONG", message: `Card message is ${msg.length} chars; printed cards allow max 120 chars.` });
    if (fragile) warnings.push({ severity: "advisory", code: "FRAGILE_DOUBLE_BOX", message: "Fragile item detected — protective double-boxing (+₹60) included." });
    return {
      ok: true,
      data: {
        wrap_style: style,
        item_count: ids.length,
        wrap_fee: base,
        fragile_double_box_fee: fragileFee,
        total_fee: base + fragileFee,
        currency: ctx.store.manifest.currency_symbol,
        card_char_count: msg.length,
        card_max_chars: 120,
        card_fits: msg.length <= 120,
      },
      warnings,
    };
  },
};

const checkPower: Tool = {
  declaration: {
    name: "check_power_budget",
    version: "1.0",
    skill_tags: ["eval_unseen_tools"],
    description: "Sum estimated current draw (mA) of selected electronics items and warn if the total exceeds the supply's max_current_ma.",
    parameters: {
      type: "object",
      properties: {
        ids: { type: "array", items: { type: "string" }, description: "Product ids to power." },
        supply_voltage: { type: "number", description: "Supply voltage (e.g. 5 or 3.3 or 12)." },
        max_current_ma: { type: "number", description: "Maximum current the supply can safely deliver in mA." },
      },
      required: ["ids", "supply_voltage", "max_current_ma"],
    },
  },
  run(args: Json, ctx): ToolResult {
    const ids = (Array.isArray(args.ids) ? args.ids : []).map(String);
    const maxMa = Number(args.max_current_ma) || 500;
    const voltage = Number(args.supply_voltage) || 5;
    let totalMa = 0;
    const breakdown: Json[] = [];
    for (const id of ids) {
      const o = ctx.store.offersById.get(id);
      const t = (o?.title || "").toLowerCase();
      let est = 20;
      if (/strip|neopixel|ws2812|matrix/.test(t)) est = 600;
      else if (/servo/.test(t)) est = 350;
      else if (/esp32|wifi|pi zero|pico w/.test(t)) est = 180;
      else if (/raspberry pi 4|pi 5/.test(t)) est = 1200;
      else if (/sensor|dht|ultrasonic/.test(t)) est = 15;
      else if (/led/.test(t)) est = 20;
      else if (/resistor|jumper|wire|breadboard/.test(t)) est = 0;
      totalMa += est;
      breakdown.push({ id, title: o?.title || id, est_ma: est });
    }
    const warnings: ToolWarning[] = [];
    const safeLimit = Math.round(maxMa * 0.8);
    if (totalMa > maxMa) {
      warnings.push({ severity: "critical", code: "OVER_CURRENT_BUDGET", message: `Estimated draw (${totalMa} mA at ${voltage}V) exceeds your ${maxMa} mA supply limit. Use an external higher-current supply or fewer loads.` });
    } else if (totalMa > safeLimit) {
      warnings.push({ severity: "advisory", code: "NEAR_CURRENT_LIMIT", message: `Estimated draw (${totalMa} mA) is above 80% headroom (${safeLimit} mA) of your ${maxMa} mA supply.` });
    }
    return { ok: true, data: { supply_voltage: voltage, max_current_ma: maxMa, safe_80pct_ma: safeLimit, total_est_ma: totalMa, within_limit: totalMa <= maxMa, breakdown }, warnings };
  },
};

const checkWarranty: Tool = {
  declaration: {
    name: "check_warranty_eligibility",
    version: "1.1",
    skill_tags: ["eval_unseen_tools"],
    description: "WHEN TO CALL: Always call for warranty, defect, wear-and-tear, or return-eligibility questions. Accepts product ids or product names (or an empty array [] to inspect store-wide return window and warranty tiers).",
    parameters: {
      type: "object",
      properties: {
        ids: { type: "array", items: { type: "string" }, description: "Product ids or exact product names (empty array [] returns store-wide rules)." },
        purchase_days_ago: { type: "number", description: "How many days ago the order shipped/delivered." },
        issue_type: { type: "string", enum: ["change_of_mind", "defect", "shipping_damage", "wear_and_tear"], description: "Reason for claim." },
      },
      required: ["ids", "purchase_days_ago", "issue_type"],
    },
  },
  run(args: Json, ctx): ToolResult {
    const rawIds = (Array.isArray(args.ids) ? args.ids : []).map(String).filter(Boolean);
    const days = Number(args.purchase_days_ago) || 0;
    const issue = String(args.issue_type || "defect");
    const retWin = ctx.store.rules?.return_window_days ?? ctx.locale.statutory_returns_days ?? 30;
    const tiers = ctx.store.rules?.warranty_tiers || [];

    const matchTier = (text: string) => {
      const low = text.toLowerCase();
      return tiers.find((t) => (t.match_keywords || []).some((kw) => low.includes(kw.toLowerCase()))) || null;
    };

    if (rawIds.length === 0) {
      const returnEligible = days <= retWin && issue !== "wear_and_tear";
      return {
        ok: true,
        data: {
          purchase_days_ago: days,
          issue_type: issue,
          store_return_window_days: retWin,
          return_eligible_general: returnEligible,
          warranty_tiers: tiers.map((t) => ({ label: t.label, coverage: t.coverage_label, duration_days: t.duration_days, covers_defects: t.covers_defects, covers_wear_and_tear: t.covers_wear_and_tear ?? false })),
          policy_note: issue === "wear_and_tear"
            ? `Normal wear and tear is excluded from warranty and returns. Standard return window for unused/defective/eligible orders is ${retWin} days.`
            : returnEligible
              ? `Within the store's ${retWin}-day return window.`
              : `Past the ${retWin}-day return window; check matching warranty tier below for defects.`,
          items: [],
        },
        warnings: [],
      };
    }

    const items = rawIds.map((raw) => {
      const o = resolveOffer(ctx.store, raw);
      const displayTitle = o ? o.title : raw;
      const tier = matchTier(`${displayTitle} ${raw}`);
      const warrantyDays = tier ? tier.duration_days : 365;
      const coverage = tier ? tier.coverage_label : "standard limited warranty";
      const coversDefects = tier ? tier.covers_defects : true;
      const coversWear = tier ? Boolean(tier.covers_wear_and_tear) : false;
      const returnEligible = days <= retWin && issue !== "wear_and_tear";
      const warrantyEligible =
        (issue === "defect" && coversDefects && days <= warrantyDays) ||
        (issue === "wear_and_tear" && coversWear && days <= warrantyDays);
      return {
        id: o ? o.product_id : raw,
        title: displayTitle,
        ...(o && o.product_id !== raw ? { resolved_from: raw } : {}),
        return_window_days: retWin,
        return_eligible: returnEligible,
        warranty_coverage: coverage,
        warranty_eligible: warrantyEligible,
        note: issue === "wear_and_tear" && !coversWear
          ? `Normal wear and tear is excluded from warranty and returns. Store return window for eligible issues is ${retWin} days.`
          : returnEligible
            ? `Eligible inside the ${retWin}-day return window.`
            : warrantyEligible
              ? `Past the ${retWin}-day return window, but eligible under ${coverage} for a defect claim.`
              : "Outside eligible window.",
      };
    });
    return { ok: true, data: { purchase_days_ago: days, issue_type: issue, store_return_window_days: retWin, items }, warnings: [] };
  },
};

export const TOOLS: Tool[] = [estimateWrap, checkPower, checkWarranty];
export const VERIFIERS = [];
