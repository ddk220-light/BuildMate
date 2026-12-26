// Maker-electronics skill pack: deterministic BOM / compatibility engine (no AI).
import type { Json, LoadedStore, SessionState, Tool, ToolResult, ToolWarning, Verifier, VerifierIssue } from "../../src/contracts.ts";
import { referencedIds } from "../../src/protocol.ts";
import { resolveOffer } from "../../src/tools/universal.ts";
import { describeFixes } from "../../src/verifiers/universal.ts";

type Spec = Record<string, any>;
interface Comp {
  id: string | null;
  label: string;
  owned: boolean;
  spec: Spec;
  qty: number;
}

const OWNED_HINTS: { re: RegExp; spec: Spec }[] = [
  { re: /arduino\s*(uno|nano|mega|leonardo)?/i, spec: { component_type: "microcontroller", logic_voltage_v: 5, operating_voltage_v: 5, header_gender: "female_headers" } },
  { re: /pico|esp32|esp8266|rp2040|rp2350/i, spec: { component_type: "microcontroller", logic_voltage_v: 3.3, operating_voltage_v: 3.3, header_gender: "male_pins" } },
  { re: /raspberry\s*pi(?!\s*pico)/i, spec: { component_type: "single_board_computer", logic_voltage_v: 3.3, header_gender: "male_pins" } },
  { re: /breadboard/i, spec: { component_type: "breadboard" } },
  { re: /resistor/i, spec: { component_type: "resistor" } },
  { re: /jumper|dupont/i, spec: { component_type: "jumper_wire" } },
  { re: /power\s*supply|adapter|psu/i, spec: { component_type: "power_supply" } },
  { re: /\bleds?\b/i, spec: { component_type: "led" } },
  { re: /soldering\s*iron/i, spec: { component_type: "tool", soldering_iron: true } },
];

function ownedComps(owned: string[]): Comp[] {
  const out: Comp[] = [];
  for (const o of owned) {
    const hint = OWNED_HINTS.find((h) => h.re.test(o));
    if (hint) out.push({ id: null, label: o, owned: true, spec: hint.spec, qty: 1 });
  }
  return out;
}

function catalogWhere(store: LoadedStore, pred: (s: Spec, title: string) => boolean): { id: string; price: number; s: Spec }[] {
  return store.offers
    .filter((o) => o.available)
    .map((o) => ({ id: o.product_id, price: o.price_min, s: (store.specs[o.product_id] || {}) as Spec, t: o.title }))
    .filter((x) => pred(x.s, x.t))
    .map(({ id, price, s }) => ({ id, price, s }));
}

const isType = (c: Comp, t: string) => c.spec.component_type === t;

export function runBomCheck(store: LoadedStore, session: SessionState, args: Json): ToolResult {
  const rawItems = Array.isArray(args.items) ? (args.items as any[]) : [];
  const items: Comp[] = [];
  const warnings: ToolWarning[] = [];
  for (const it of rawItems) {
    const rawId = String(typeof it === "string" ? it : it?.id || "");
    const o = resolveOffer(store, rawId);
    if (!o) {
      warnings.push({ severity: "critical", code: "UNKNOWN_ID", message: `Unknown product ${rawId} — use real ids from search_catalog.`, about: [rawId] });
      continue;
    }
    const id = o.product_id;
    items.push({ id, label: o.title, owned: false, spec: (store.specs[id] || {}) as Spec, qty: Math.max(1, Number(it?.qty) || 1) });
  }
  const ownedList = [...new Set([...(Array.isArray(args.owned) ? (args.owned as any[]).map(String) : []), ...session.owned])];
  const all = [...items, ...ownedComps(ownedList)];
  const has = (t: string) => all.some((c) => isType(c, t));

  const controllerText = String(args.controller || session.slots.controller || "");
  const ctrlHint = OWNED_HINTS.find((h) => h.re.test(controllerText) && (h.spec.component_type === "microcontroller" || h.spec.component_type === "single_board_computer"));
  const ctrl = all.find((c) => isType(c, "microcontroller") || isType(c, "single_board_computer"));
  const logicV: number | null = Number(ctrlHint?.spec.logic_voltage_v ?? ctrl?.spec.logic_voltage_v) || null;
  const supplyArg = Number(args.supply_voltage ?? session.slots.supply_voltage);
  const supplyV: number | null = Number.isFinite(supplyArg) && supplyArg > 0 ? supplyArg : logicV;
  const canSolder = args.can_solder ?? session.slots.can_solder;
  const passed: string[] = [];

  // 1) Discrete LEDs need a series resistor
  const plainLeds = all.filter((c) => isType(c, "led") && c.spec.addressable !== true);
  if (plainLeds.length) {
    if (!has("resistor") && (supplyV === null || supplyV >= 2.5)) {
      const v = supplyV ?? 5;
      const ideal = v >= 4.5 ? 330 : 100;
      const fixes = catalogWhere(store, (s) => s.component_type === "resistor" && Number(s.resistance_ohm) >= 68 && Number(s.resistance_ohm) <= 1000)
        .sort((a, b) => Math.abs(Math.log(Number(a.s.resistance_ohm) / ideal)) - Math.abs(Math.log(Number(b.s.resistance_ohm) / ideal)))
        .slice(0, 4)
        .map((x) => x.id);
      warnings.push({
        severity: fixes.length ? "critical" : "advisory",
        code: "LED_NEEDS_RESISTOR",
        message: `Each plain LED on ${v}V needs a series current-limiting resistor (R = (${v}V - ~2V) / ~15mA ≈ ${Math.round((v - 2) / 0.015)} ohm → use ~${v >= 4.5 ? "220-330" : "68-100"} ohm) or it will burn out.${fixes.length ? "" : " This store has no suitable resistor in stock."}`,
        fix_candidates: fixes,
        about: plainLeds.filter((c) => c.id).map((c) => c.id!) as string[],
      });
    } else passed.push("led_resistor");
  }

  // 2) Breadboard for loose parts when not soldering
  const loose = all.filter((c) => ["led", "resistor"].includes(c.spec.component_type));
  if (loose.length && !has("breadboard") && canSolder !== true) {
    const fixes = catalogWhere(store, (s) => s.component_type === "breadboard").sort((a, b) => a.price - b.price).slice(0, 3).map((x) => x.id);
    warnings.push({ severity: "advisory", code: "NEEDS_BREADBOARD", message: "Loose components without soldering need a solderless breadboard.", fix_candidates: fixes });
  } else if (loose.length) passed.push("breadboard");

  // 3) Jumper wires between board and breadboard
  if ((ctrl || ctrlHint) && has("breadboard") && !has("jumper_wire")) {
    const header = String(ctrlHint?.spec.header_gender ?? ctrl?.spec.header_gender ?? "female_headers");
    const want = header === "male_pins" ? "M-F" : "M-M";
    let fixes = catalogWhere(store, (s) => s.component_type === "jumper_wire" && s.wire_gender === want).sort((a, b) => a.price - b.price).slice(0, 3).map((x) => x.id);
    if (!fixes.length) fixes = catalogWhere(store, (s) => s.component_type === "jumper_wire").slice(0, 3).map((x) => x.id);
    warnings.push({ severity: fixes.length ? "critical" : "advisory", code: "NEEDS_JUMPERS", message: `Connecting the board's ${header === "male_pins" ? "male pins" : "female headers"} to the breadboard needs ${want} jumper wires.`, fix_candidates: fixes });
  } else if (ctrl || ctrlHint) passed.push("jumpers");

  // 4) Soldering required but shopper can't solder
  for (const c of items) {
    if (c.spec.needs_soldering === true && canSolder === false) {
      const fixes = catalogWhere(store, (s) => s.component_type === c.spec.component_type && s.needs_soldering === false).slice(0, 3).map((x) => x.id);
      warnings.push({ severity: "critical", code: "SOLDER_REQUIRED", message: `${c.label} needs soldering, but the shopper can't solder.`, fix_candidates: fixes, about: [c.id!] });
    }
  }

  // 5) High-voltage loads need a matching supply
  for (const c of items) {
    const need = Number(c.spec.operating_voltage_v);
    if (["led_strip", "led_matrix", "motor"].includes(c.spec.component_type) && need && supplyV && need > supplyV + 0.5) {
      const hasPsu = all.some((x) => isType(x, "power_supply") && Number(x.spec.operating_voltage_v) >= need - 0.5);
      if (!hasPsu) {
        const fixes = catalogWhere(store, (s) => s.component_type === "power_supply" && Math.abs(Number(s.operating_voltage_v) - need) <= 0.5).slice(0, 3).map((x) => x.id);
        warnings.push({ severity: fixes.length ? "critical" : "advisory", code: "NEEDS_POWER_SUPPLY", message: `${c.label} runs on ${need}V but the board supplies ${supplyV}V; it needs its own ${need}V supply (common ground with the board).${fixes.length ? "" : " This store doesn't stock a matching supply — tell the shopper they'll need one."}`, fix_candidates: fixes, about: [c.id!] });
      }
    }
  }

  // 6) 3.3V logic driving 5V addressable LEDs
  if (logicV && logicV < 4) {
    for (const c of items) {
      if (c.spec.addressable === true && Number(c.spec.operating_voltage_v) >= 4.5) {
        warnings.push({ severity: "advisory", code: "LOGIC_LEVEL", message: `${c.label} expects 5V data; a 3.3V board usually works for short runs, but a level shifter makes it reliable.`, about: [c.id!] });
      }
    }
  }

  return {
    ok: true,
    data: {
      supply_voltage: supplyV,
      controller_logic_v: logicV,
      components: all.map((c) => ({ id: c.id, label: c.label, owned: c.owned, type: c.spec.component_type ?? "unknown", qty: c.qty, pack_qty: c.spec.pack_qty ?? null })),
      checks_passed: passed,
    },
    warnings,
  };
}

const checkBom: Tool = {
  declaration: {
    name: "check_bom_compatibility",
    version: "1.0",
    skill_tags: ["maker_electronics"],
    description:
      "Deterministically check that a set of electronics parts (plus what the shopper already owns) works together: series resistors for LEDs, breadboard, correct jumper-wire gender, soldering needs, supply voltage, logic levels. Returns critical/advisory warnings with in-stock fix candidates.",
    parameters: {
      type: "object",
      properties: {
        items: { type: "array", items: { type: "object", properties: { id: { type: "string" }, qty: { type: "integer" } } }, description: "Parts you plan to recommend: [{id, qty}]." },
        owned: { type: "array", items: { type: "string" }, description: "Things the shopper already has (e.g. 'Arduino Uno', 'breadboard')." },
        controller: { type: "string", description: "Board driving the project, if known." },
        supply_voltage: { type: "number", description: "Supply voltage in volts, if known." },
        can_solder: { type: "boolean", description: "Whether the shopper can solder." },
      },
      required: ["items"],
    },
  },
  run: (args, ctx) => runBomCheck(ctx.store, ctx.session, args),
};

const bomCriticals: Verifier = {
  id: "bom_criticals",
  check(resp, ctx) {
    const issues: VerifierIssue[] = [];
    const refs = referencedIds(resp).filter((r) => r.item);
    if (!refs.length) return issues;
    const ids = [...new Set(refs.map((r) => r.id))];
    const r = runBomCheck(ctx.store, ctx.session, { items: ids.map((id) => ({ id })) });
    for (const w of r.warnings) {
      if (w.severity !== "critical") continue;
      const fixes = w.fix_candidates || [];
      if (fixes.length && !fixes.some((f) => ids.includes(f))) {
        issues.push({ code: `BOM_${w.code}`, severity: "error", message: `${w.message} Add one of: ${describeFixes(ctx.store, fixes, 3)} (use a kit block), or note the shopper already owns it via state_patch.owned.`, fix_ids: fixes });
      }
    }
    return issues;
  },
};

export const TOOLS: Tool[] = [checkBom];
export const VERIFIERS: Verifier[] = [bomCriticals];
