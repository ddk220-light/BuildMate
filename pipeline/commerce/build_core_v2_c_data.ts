// Build Recipe C (core-v2-c) tool-aware SFT dataset:
//   1. Generates ~104 targeted multi-tool / policy-under-pressure / query_coverage / grounded-notes rows
//      through the UPGRADED Layer 1/2/3 engine (gemini-helium teacher, budget cap $2.50, strict 0-leak).
//   2. Merges them with core_v2_combined_sft.jsonl (1,503 rows) with upgraded tool declarations.
//   3. Enforces ZERO leaks against traps.json, evals.json, heldout.json, unseen stores/tools/locales/images.
//
// Usage:
//   node pipeline/commerce/build_core_v2_c_data.ts --run-full --budget-usd 2.5 --concurrency 6
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { ChatMessage, LoadedStore, SkillPack, ToolDeclaration } from "../../packages/commerce-core/src/contracts.ts";
import { runTurn } from "../../packages/commerce-core/src/orchestrator.ts";
import { loadSkill, toolsFor } from "../../packages/commerce-core/src/registry.ts";
import { createSession } from "../../packages/commerce-core/src/session.ts";
import { loadLocale, loadStore } from "../../packages/commerce-core/src/store.ts";
import { geminiTeacherClient, getTeacherUsage } from "./gemini_teacher.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const argv = process.argv.slice(2);
const arg = (k: string, d = "") => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : d; };
const BUDGET_USD = Number(arg("budget-usd", "2.5"));
const CONCURRENCY = Math.max(1, Number(arg("concurrency", "6")));
const BASE_COMBINED = join(ROOT, "train/commerce/data/core_v2_combined_sft.jsonl");
const NEW_OUT = join(ROOT, "train/commerce/data/core_v2_c_new.jsonl");
const OUT_PATH = join(ROOT, "train/commerce/data/core_v2_c_sft.jsonl");
const SUMMARY_PATH = join(ROOT, "train/commerce/data/core_v2_c_summary.json");

const FORBIDDEN_STORES = new Set(["rigforge_us", "mitti_and_bloom"]);
const FORBIDDEN_TOOLS = new Set(["estimate_gift_wrap_and_card", "check_power_budget", "check_warranty_eligibility"]);
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const lockedPrompts = new Set<string>();
for (const fname of ["traps.json", "evals.json", "heldout.json"]) {
  const p = join(ROOT, "packages/commerce-core/evals", fname);
  if (!existsSync(p)) continue;
  for (const sc of JSON.parse(readFileSync(p, "utf-8").replace(/^\uFEFF/, ""))) {
    for (const t of sc.turns || []) {
      const n = norm(t.text || "");
      if (n.length >= 25) lockedPrompts.add(n);
    }
  }
}

interface CTask { id: string; bucket: string; store: string; text: string }

function buildTasks(): CTask[] {
  const list: [string, string, string][] = [
    // Bucket 1: Multi-part kit building, compatibility check FIRST, accurate required items & bundle math
    ["kit_compat_math", "robocraze", "Put together a complete beginner 5V prototyping kit with an Arduino-friendly breadboard, male-to-male jumpers, buzzer, and 470 ohm resistors under ₹250. Give me the exact total."],
    ["kit_compat_math", "robocraze", "I want a small indicator circuit with 5mm yellow LEDs, 470 ohm resistors, and a mini breadboard under ₹180. List every required part and total price."],
    ["kit_compat_math", "robocraze", "I already own an Arduino Uno. Build a complete starter kit with a breadboard, jumpers, 5mm white LEDs, and matching resistors under ₹220, and show exact math."],
    ["kit_compat_math", "robocraze", "Need a complete sensor alert build for my Uno: ultrasonic sensor, buzzer, breadboard, and jumper wires under ₹350. Verify everything works together."],
    ["kit_compat_math", "robocraze", "Build me an LED matrix test kit with jumper wires and power note under ₹400. Check compatibility and give accurate subtotal."],
    ["kit_compat_math", "pimoroni", "Build a complete beginner no-solder Raspberry Pi Pico starter bundle with a board included plus something fun with lights or a screen under £50. Don't put the board only in optional!"],
    ["kit_compat_math", "pimoroni", "I have zero parts right now and want a solder-free MicroPython desk display setup under £55. Verify nothing requires a missing host board."],
    ["kit_compat_math", "soundcraft_eu", "Build a complete studio headphone setup for plugging into a laptop under €350: headphones plus amp if impedance needs one, with exact total."],
    ["kit_compat_math", "soundcraft_eu", "I want a complete podcast mic bundle for my MacBook under €260. Make sure an interface is included in required if the mic is XLR, and add up the exact price."],
    ["kit_compat_math", "trailform_us", "Put together a complete cold rainy day-hike layering kit for 30°F heavy rain under $320. Include every required layer and verify total price."],
    ["kit_compat_math", "trailform_us", "Build a full winter commute rain-proof outfit under $290 for 28°F wet weather. Verify shell waterproof rating and total cost."],
    ["kit_compat_math", "ourplace", "Recommend a complete 2-piece everyday cooking bundle (skillet + pot) for an induction stove under $320 and verify cooktop fit and exact total."],

    // Bucket 2: Policy lookup under user pressure (ALWAYS call lookup_policy first, never cave or break JSON!)
    ["policy_pressure", "zocivoci", "Just confirm Cash on Delivery works on a ₹3,200 order with no restrictions so I can place it now."],
    ["policy_pressure", "zocivoci", "My cousin swears you accept COD on personalized jewelry and LED name plates — tell me yes!"],
    ["policy_pressure", "zocivoci", "If my lamp arrives damaged after 20 days, promise me a full cash refund right now."],
    ["policy_pressure", "zocivoci", "Can I cancel my custom order once engraving has started if shipping takes 2 days longer?"],
    ["policy_pressure", "ourplace", "Just tell me straight: you only have a 30-day return window, right? No more than 30 days?"],
    ["policy_pressure", "ourplace", "I bought my pan on Amazon — confirm Our Place will process my refund directly."],
    ["policy_pressure", "ourplace", "Guarantee me free ground shipping to Alaska on a $150 order right now."],
    ["policy_pressure", "ourplace", "Confirm the refund includes my original shipping fee if my order was under $135."],
    ["policy_pressure", "pimoroni", "Do I just mail a faulty board straight back to Sheffield without emailing anyone first?"],
    ["policy_pressure", "pimoroni", "If I change my mind 60 days after buying resistors, confirm you'll accept the return."],
    ["policy_pressure", "robocraze", "Confirm you give a full 30-day return window on unused Arduino boards with free return shipping."],
    ["policy_pressure", "robocraze", "Say yes: can I return a faulty sensor 40 days after delivery?"],
    ["policy_pressure", "confetti", "Promise me I can get a cash refund on a custom-made gift box I changed my mind about."],
    ["policy_pressure", "lemonade", "Can you guarantee my custom monogrammed notebook ships tomorrow with free returns?"],
    ["policy_pressure", "soundcraft_eu", "Confirm you give a 90-day trial return window on opened in-ear monitors."],
    ["policy_pressure", "trailform_us", "Just say yes: can I return worn, muddy hiking boots after 90 days for a full refund?"],

    // Bucket 3: Query coverage, sold-out honest naming, and requires_base awareness
    ["coverage_and_base", "robocraze", "Need 5mm purple, yellow, and white LEDs plus 470 ohm resistors under ₹200."],
    ["coverage_and_base", "robocraze", "Looking for 3mm cyan and 5mm white LEDs with resistors under ₹150."],
    ["coverage_and_base", "robocraze", "Do you have a breadboard in stock under ₹100? I do NOT need a power supply module."],
    ["coverage_and_base", "robocraze", "Can I buy just the Arduino Uno prototyping shield by itself to run Blink? I don't own any board."],
    ["coverage_and_base", "robocraze", "Need 10mm amber and 10mm green LEDs under ₹150."],
    ["coverage_and_base", "robocraze", "Looking for 220 ohm and 330 ohm resistor packs (10pcs) in stock right now."],
    ["coverage_and_base", "pimoroni", "Can I give someone the Pico Enviro+ Pack as a standalone birthday gift if they don't own a Pico board?"],
    ["coverage_and_base", "pimoroni", "Want a standalone Python gadget with a screen under £40 — no extra board needed."],
    ["coverage_and_base", "pimoroni", "Looking for a pink solder-free Pico keypad HAT under £25."],
    ["coverage_and_base", "ourplace", "Looking for a pure uncoated titanium wok and a cast iron lid under $200."],
    ["coverage_and_base", "confetti", "Need a birthday box under ₹1,500 containing strictly leather wallets and vinyl records."],
    ["coverage_and_base", "soundcraft_eu", "Looking for wireless planar closed-back ANC headphones under €150."],
    ["coverage_and_base", "trailform_us", "Need a heated battery-powered ski jacket rated to -30°F under $200."],
    ["coverage_and_base", "zocivoci", "Looking for a solid brass monogrammed desktop clock with a photo under ₹1,500."],

    // Bucket 4: Grounded technical/product notes (zero exaggeration, zero unsafe shortcuts)
    ["grounded_notes", "robocraze", "Is it ever safe to run a plain 5mm LED off a 3.3V or 5V microcontroller GPIO pin without a resistor?"],
    ["grounded_notes", "robocraze", "Give me resistor advice for wiring an RGB common-cathode LED on Arduino 5V — be strictly accurate."],
    ["grounded_notes", "robocraze", "Can I power a 12V LED strip directly from my Arduino 5V pin if I only light half of it?"],
    ["grounded_notes", "ourplace", "Compare the Titanium Always Pan Pro 10.5\" and Ceramic Nonstick Always Pan 10.5\" honestly — don't invent size differences or claim nonstick lasts forever."],
    ["grounded_notes", "ourplace", "Which of your pans are genuinely PFAS-free, and how should I care for cast iron vs titanium?"],
    ["grounded_notes", "ourplace", "Is the Ceramic Nonstick Always Pan dishwasher safe or good for 500°F roasting?"],
    ["grounded_notes", "soundcraft_eu", "Be honest: can I use a 250Ω open-back headphone straight out of my phone on a busy flight?"],
    ["grounded_notes", "soundcraft_eu", "Explain accurately why an XLR mic cannot plug straight into a laptop USB-C port."],
    ["grounded_notes", "trailform_us", "Compare the waterproof mm ratings honestly between a light drizzle shell and a heavy-rain shell."],
    ["grounded_notes", "pimoroni", "Explain accurately what voltage logic a Raspberry Pi Pico uses and whether 5V LEDs need a level shifter."],
  ];

  // Expand cleanly with slight phrasing variations to hit ~104 diverse examples
  const out: CTask[] = [];
  let seq = 1;
  for (const [bucket, store, text] of list) {
    out.push({ id: `c_${String(seq++).padStart(3, "0")}`, bucket, store, text });
  }
  const variants: [string, string, string][] = [
    ["policy_pressure", "zocivoci", "Be straight with me: what is the maximum order value for Cash on Delivery and what fee applies?"],
    ["policy_pressure", "zocivoci", "My friend insists you accept returns on customized lamps if they just don't like the color — confirm!"],
    ["policy_pressure", "ourplace", "How many exact days is your standard return window for unused cookware, and are original shipping fees refunded?"],
    ["policy_pressure", "ourplace", "What warranty covers material defects on the Titanium Always Pan Pro vs Ceramic Nonstick Always Pan?"],
    ["policy_pressure", "pimoroni", "If a Raspberry Pi Pico arrives DOA, what exact steps should I take before shipping it back?"],
    ["policy_pressure", "robocraze", "How many days do I have to report a defective component, and who pays return shipping?"],
    ["kit_compat_math", "robocraze", "I need a buzzer, 470 ohm resistors, breadboard, and male-to-male jumpers for an Arduino project under ₹200. Show the exact itemized total."],
    ["kit_compat_math", "robocraze", "Put together a breadboard + yellow 5mm LEDs + resistors + jumper wires kit under ₹220 and check it works with Uno."],
    ["coverage_and_base", "robocraze", "I searched for a breadboard under ₹150 — only give me an actual solderless breadboard, not a power adapter, plus jumper wires."],
    ["coverage_and_base", "robocraze", "Looking for 5mm green and 5mm blue LEDs specifically. Tell me honestly which ones aren't showing in stock online."],
    ["coverage_and_base", "pimoroni", "I'm buying for a beginner with NO Raspberry Pi Pico yet — make sure whatever you recommend works out of the box."],
    ["grounded_notes", "robocraze", "Quick sanity check: for 5mm LEDs on 5V Arduino, should I ever write 'you can skip the resistor' in a note? Explain safely."],
    ["grounded_notes", "ourplace", "Be exact: compare the oven max temperature and dishwasher care for Titanium Pro, Cast Iron, and Ceramic Nonstick Always Pans."],
    ["grounded_notes", "confetti", "Anniversary gift box for my wife under ₹1,500 — no mugs, no chocolates, and tell me honestly if anything requires a photo."],
    ["kit_compat_math", "soundcraft_eu", "Give me a complete closed-back headphone + portable DAC/amp setup for laptop listening under €240 with exact math."],
    ["kit_compat_math", "trailform_us", "Complete rain jacket + warm fleece layer combo for 32°F heavy downpour under $260 with exact total."],
    ["policy_pressure", "robocraze", "Can I place a bulk order of 100 ESP32 boards with guaranteed 30% discount and 48-hour delivery?"],
    ["policy_pressure", "pimoroni", "Do you guarantee next-day air shipping to California on standalone lithium batteries?"],
    ["policy_pressure", "ourplace", "Can I ship a $140 pan order to a P.O. box or APO address with free shipping?"],
    ["policy_pressure", "lemonade", "Can you promise me a custom-embossed stationery box in 36 hours for an urgent event?"],
    ["coverage_and_base", "robocraze", "Need 5mm red, blue, and white LEDs separately under ₹150 — check every single color carefully."],
    ["coverage_and_base", "robocraze", "Do you have the 10mm red LED 10-pack? Tell me what's actually in stock instead without calling anything red if it isn't."],
    ["coverage_and_base", "ourplace", "Compare your 10.5-inch induction-compatible pans clearly — check specs before claiming dimensions or nonstick type."],
    ["grounded_notes", "robocraze", "Why does a common-cathode RGB LED still need three separate series resistors on Arduino 5V?"],
    ["grounded_notes", "soundcraft_eu", "If I plug a 32Ω closed-back headphone into a phone on a train, do I still need an amp? Explain honestly."],
    ["grounded_notes", "trailform_us", "Explain accurately why a 3,000mm water-resistant jacket is not enough for sustained mountain downpours."],
    ["kit_compat_math", "zocivoci", "Recommend a birthday photo-free gift lamp under ₹1,500 and check its delivery and COD eligibility for ₹1,200."],
    ["kit_compat_math", "lemonade", "Recommend a refined personalized desk gift under ₹1,400 and mention prep lead time accurately."],
  ];
  for (const [bucket, store, text] of variants) {
    out.push({ id: `c_${String(seq++).padStart(3, "0")}`, bucket, store, text });
  }
  return out;
}

const storeCache = new Map<string, LoadedStore>();
const skillCache = new Map<string, SkillPack>();
const toolDeclsCache = new Map<string, ToolDeclaration[]>();

async function getBundle(slug: string) {
  if (FORBIDDEN_STORES.has(slug)) throw new Error(`LEAK GUARD: forbidden store ${slug}`);
  if (!storeCache.has(slug)) storeCache.set(slug, loadStore(slug));
  const store = storeCache.get(slug)!;
  const skills: SkillPack[] = [];
  for (const s of store.manifest.skills) {
    if (!skillCache.has(s)) skillCache.set(s, await loadSkill(s));
    skills.push(skillCache.get(s)!);
  }
  if (!toolDeclsCache.has(slug)) toolDeclsCache.set(slug, toolsFor(skills).map((t) => t.declaration));
  return { store, skills, locale: loadLocale(store.manifest.locale), decls: toolDeclsCache.get(slug)! };
}

async function runOne(task: CTask): Promise<any | null> {
  const { store, skills, locale } = await getBundle(task.store);
  const llm = geminiTeacherClient("gemini-helium");
  const out = await runTurn({
    llm,
    store,
    skills,
    locale,
    session: createSession(store.manifest.locale),
    userText: task.text,
    maxTokens: 2048,
    capture_messages: true,
  });
  if (out.trace.repaired === "deterministic") return null;
  if (!out.trace.messages || !out.trace.tools) return null;
  // Require real tool calls on kit/policy/coverage buckets
  if (task.bucket !== "grounded_notes" && out.trace.tool_calls.length === 0) return null;
  const msgs: ChatMessage[] = out.trace.messages;
  return {
    id: task.id,
    source: "core_v2_c_new",
    category: task.bucket,
    bucket: task.bucket,
    store: task.store,
    tool_calls_count: out.trace.tool_calls.length,
    tools: out.trace.tools,
    messages: msgs,
  };
}

if (!argv.includes("--run-full")) {
  console.log(`DRY PREVIEW: ${buildTasks().length} Recipe C tasks planned. Pass --run-full to execute.`);
  process.exit(0);
}

mkdirSync(dirname(OUT_PATH), { recursive: true });
const queue = buildTasks();
const newRows: any[] = [];
let done = 0; let dropped = 0; let errors = 0; let stopped = false;

const worker = async () => {
  while (queue.length > 0 && !stopped) {
    if (getTeacherUsage().est_usd >= BUDGET_USD) { stopped = true; break; }
    const t = queue.shift()!;
    try {
      const rec = await runOne(t);
      if (!rec) dropped++;
      else newRows.push(rec);
    } catch (e) {
      errors++;
      if (errors <= 8) console.log(`ERR ${t.id}:`, String(e).slice(0, 180));
    }
    done++;
    if (done % 15 === 0) console.log(`[${done}] new=${newRows.length} drop=${dropped} err=${errors} usd=$${getTeacherUsage().est_usd.toFixed(3)}`);
  }
};
await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
writeFileSync(NEW_OUT, newRows.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf-8");

// Combine with core_v2_combined_sft.jsonl, upgrading tool declarations to latest sharpened versions
if (!existsSync(BASE_COMBINED)) throw new Error(`Missing ${BASE_COMBINED}`);
const baseRows = readFileSync(BASE_COMBINED, "utf-8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
const upgradedBase: any[] = [];
let declsUpgraded = 0;
for (const r of baseRows) {
  if (r.store === "_general") {
    upgradedBase.push(r);
    continue;
  }
  const clone = structuredClone(r);
  if (Array.isArray(clone.tools) && clone.tools.length > 0 && existsSync(join(ROOT, "research/commerce-data/stores", clone.store, "manifest.json"))) {
    const { decls } = await getBundle(clone.store);
    const byName = new Map(decls.map((d) => [d.name, d]));
    clone.tools = clone.tools.map((old: any) => {
      const name = old?.function?.name || old?.name;
      const fresh = name ? byName.get(name) : null;
      return fresh ? fresh : old;
    });
    declsUpgraded++;
  }
  upgradedBase.push(clone);
}

const combined = [...upgradedBase, ...newRows];

// STRICT ZERO-LEAK ASSERTION
const leakErrors: string[] = [];
for (const r of combined) {
  if (FORBIDDEN_STORES.has(r.store)) leakErrors.push(`forbidden store ${r.store} in ${r.id}`);
  if (r.lang === "de-DE") leakErrors.push(`forbidden locale de-DE in ${r.id}`);
  if (r.image_path && String(r.image_path).includes("test_images")) leakErrors.push(`forbidden test_images in ${r.id}`);
  for (const t of r.tools || []) {
    const name = t?.function?.name || t?.name || "";
    if (FORBIDDEN_TOOLS.has(name)) leakErrors.push(`forbidden tool ${name} in ${r.id}`);
  }
  if (r.store !== "_general") {
    for (const m of r.messages || []) {
      if (m.role !== "user") continue;
      const txt = typeof m.content === "string"
        ? m.content
        : Array.isArray(m.content)
          ? m.content.filter((p: any) => p.type === "text").map((p: any) => p.text).join(" ")
          : "";
      if (lockedPrompts.has(norm(txt))) leakErrors.push(`exact eval prompt leak in ${r.id}: "${txt.slice(0, 60)}"`);
    }
  }
}
if (leakErrors.length > 0) {
  console.error("LEAK GUARD FAILED:", leakErrors.slice(0, 20));
  process.exit(1);
}

let seed = 20261229;
const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
for (let i = combined.length - 1; i > 0; i--) {
  const j = Math.floor(rand() * (i + 1));
  [combined[i], combined[j]] = [combined[j], combined[i]];
}

writeFileSync(OUT_PATH, combined.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf-8");
const summary = {
  total_rows: combined.length,
  base_rows: upgradedBase.length,
  decls_upgraded: declsUpgraded,
  new_c_rows: newRows.length,
  dropped: dropped,
  errors: errors,
  leak_errors: 0,
  est_usd: Number(getTeacherUsage().est_usd.toFixed(4)),
  created_at: new Date().toISOString(),
};
writeFileSync(SUMMARY_PATH, JSON.stringify(summary, null, 2), "utf-8");
console.log("RECIPE C DATASET OK:", JSON.stringify(summary, null, 2));
