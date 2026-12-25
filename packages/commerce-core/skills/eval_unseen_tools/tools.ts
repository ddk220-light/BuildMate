// Evaluation-only unseen tools (NEVER included in Commerce-Core v1 SFT training).
import type { Json, Tool, ToolResult, ToolWarning } from "../../src/contracts.ts";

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
    version: "1.0",
    skill_tags: ["eval_unseen_tools"],
    description: "Check whether an item qualifies for return/exchange or limited warranty based on days since purchase and issue type.",
    parameters: {
      type: "object",
      properties: {
        ids: { type: "array", items: { type: "string" }, description: "Product ids." },
        purchase_days_ago: { type: "number", description: "How many days ago the order shipped/delivered." },
        issue_type: { type: "string", enum: ["change_of_mind", "defect", "shipping_damage", "wear_and_tear"], description: "Reason for claim." },
      },
      required: ["ids", "purchase_days_ago", "issue_type"],
    },
  },
  run(args: Json, ctx): ToolResult {
    const ids = (Array.isArray(args.ids) ? args.ids : []).map(String);
    const days = Number(args.purchase_days_ago) || 0;
    const issue = String(args.issue_type || "defect");
    const retWin = ctx.store.manifest.slug === "ourplace" ? 100 : 30;
    const items = ids.map((id) => {
      const o = ctx.store.offersById.get(id);
      const t = (o?.title || "").toLowerCase();
      const lifetime = /titanium|cast iron|steel/.test(t);
      const warrantyDays = lifetime ? 36500 : /oven|blender|cooker|grill/.test(t) ? 365 : 1095;
      const returnEligible = days <= retWin && issue !== "wear_and_tear";
      const warrantyEligible = issue === "defect" && days <= warrantyDays;
      return {
        id,
        title: o?.title || id,
        return_window_days: retWin,
        return_eligible: returnEligible,
        warranty_coverage: lifetime ? "limited lifetime" : warrantyDays === 365 ? "1-year appliance warranty" : "3-year limited warranty",
        warranty_eligible: warrantyEligible,
        note: issue === "wear_and_tear" ? "Normal wear and tear is excluded from warranty and returns." : returnEligible ? "Eligible inside return window." : warrantyEligible ? "Past return window, but eligible for a warranty defect claim." : "Outside eligible window.",
      };
    });
    return { ok: true, data: { purchase_days_ago: days, issue_type: issue, items }, warnings: [] };
  },
};

export const TOOLS: Tool[] = [estimateWrap, checkPower, checkWarranty];
export const VERIFIERS = [];
