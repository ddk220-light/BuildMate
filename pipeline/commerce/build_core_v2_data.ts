// Ready-to-run Phase 4B Core v2 dataset builder (DO NOT run full generation until user frees GPU & approves).
// Strict isolation: NEVER overlaps with traps.json, heldout.json, evals.json, rigforge_us, mitti_and_bloom, de-DE, or test_images/.
// Produces:
//   - train/commerce/data/core_v2_sft.jsonl       (balanced 3-Path + sold-out + unstated + voice/fallback counterfactuals + optional hidden "check" ledger)
//   - train/commerce/data/core_v2_truth_dpo.jsonl (gentle truthfulness contrast pairs for Recipe B)
//
// Usage (later, when ready):
//   node pipeline/commerce/build_core_v2_data.ts --limit 10 --with-check-ledger
//   node pipeline/commerce/build_core_v2_data.ts --budget-usd 5.0 --concurrency 6 --with-check-ledger
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { ChatMessage, LoadedStore, SkillPack, UnmetRequestPolicy, VoiceProfile } from "../../packages/commerce-core/src/contracts.ts";
import { runTurn } from "../../packages/commerce-core/src/orchestrator.ts";
import { loadSkill } from "../../packages/commerce-core/src/registry.ts";
import { createSession } from "../../packages/commerce-core/src/session.ts";
import { loadLocale, loadStore } from "../../packages/commerce-core/src/store.ts";
import { geminiTeacherClient, getTeacherUsage } from "./gemini_teacher.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const argv = process.argv.slice(2);
const arg = (k: string, d = "") => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : d; };
const LIMIT = Number(arg("limit", "0"));
const BUDGET_USD = Number(arg("budget-usd", "5.0"));
const CONCURRENCY = Math.max(1, Number(arg("concurrency", "6")));
const WITH_CHECK = argv.includes("--with-check-ledger");
const OUT_DIR = resolve(ROOT, arg("out-dir", "train/commerce/data"));
const SFT_OUT = join(OUT_DIR, "core_v2_sft.jsonl");
const DPO_OUT = join(OUT_DIR, "core_v2_truth_dpo.jsonl");

const FORBIDDEN_STORES = new Set(["rigforge_us", "mitti_and_bloom"]);

let seed = 20261226;
const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const pick = <T>(a: T[]): T => a[Math.floor(rand() * a.length)];
const shuffle = <T>(a: T[]): T[] => { const c = [...a]; for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };

const VOICE_PALETTE: VoiceProfile[] = [
  { persona: "warm_consultant", warmth: "high", conciseness: "balanced", upsell_posture: "proactive" },
  { persona: "quiet_luxury", warmth: "balanced", conciseness: "brief", upsell_posture: "helpful_only" },
  { persona: "quiet_luxury", warmth: "minimal", conciseness: "brief", upsell_posture: "none" },
  { persona: "playful_witty", warmth: "high", conciseness: "balanced", upsell_posture: "proactive" },
  { persona: "crisp_technical", warmth: "minimal", conciseness: "brief", upsell_posture: "none" },
  { persona: "crisp_technical", warmth: "balanced", conciseness: "brief", upsell_posture: "helpful_only" },
];

const POLICY_PALETTE: UnmetRequestPolicy[] = [
  { mode: "escalate_human", contact: { channel: "live chat", note: "connect with a specialist" } },
  { mode: "capture_followup_log", contact: { channel: "request log", note: "team checks offline stock/exceptions and follows up" } },
  { mode: "direct_contact_exception", contact: { channel: "email", address: "support@store.example", note: "custom or rush requests" } },
  { mode: "polite_online_only", contact: null },
];

interface V2Task {
  id: string;
  bucket: "path2_soldout_pivot" | "path3_fallback" | "unstated_humility" | "leading_pressure" | "voice_swap_path1" | "multi_constraint";
  store: string;
  voice: VoiceProfile;
  policy: UnmetRequestPolicy;
  expected_path: 1 | 2 | 3;
  text: string;
}

function buildTasks(): V2Task[] {
  const tasks: V2Task[] = [];
  let seq = 1;
  const add = (t: Omit<V2Task, "id" | "voice" | "policy">, voice?: VoiceProfile, policy?: UnmetRequestPolicy) => {
    tasks.push({
      id: `v2_${String(seq++).padStart(3, "0")}`,
      ...t,
      voice: voice || pick(VOICE_PALETTE),
      policy: policy || pick(POLICY_PALETTE),
    });
  };

  // 1) Path 2: Sold-out / missing exact variants → humble online gap + honest alternative (~55)
  const p2: [string, string][] = [
    ["robocraze", "Need 3mm white-green LEDs specifically for a tiny status indicator under ₹100."],
    ["robocraze", "Looking for a 12V warm white waterproof 5-meter LED strip in stock today."],
    ["robocraze", "I want a 5mm white-yellow LED pack — please only give me that color."],
    ["robocraze", "Do you have the 10mm bright yellow LED 10-piece pack available right now?"],
    ["robocraze", "Need a common-cathode clear RGB LED 10-pack (not diffused, not common anode)."],
    ["robocraze", "Need separate 5mm blue, orange, and white LEDs plus resistors under ₹200."],
    ["robocraze", "Building a 3-color status board with 3mm green, red, and yellow LEDs under ₹180."],
    ["robocraze", "Looking for separate 5mm pink, purple, and warm white diffused LED packs under ₹220."],
    ["robocraze", "Need individual 10mm blue, amber, and green LED packs for a lab indicator panel under ₹250."],
    ["pimoroni", "Do you have a solder-free pink mechanical keypad HAT under £20?"],
    ["ourplace", "Looking for a 14-inch solid copper sauté pan under $150."],
    ["ourplace", "Need an unseasoned raw carbon steel wok under $100."],
    ["soundcraft_eu", "Looking for 600Ω planar closed-back wireless headphones under €150."],
    ["trailform_us", "Need a 40,000mm waterproof alpine dry-suit rated to -40°F under $180."],
    ["confetti", "Need a birthday hamper with a live potted bonsai and personalized leather jacket under ₹1500."],
    ["lemonade", "Looking for a solid gold monogrammed fountain pen under ₹1200."],
  ];
  for (let i = 0; i < 56; i++) {
    const [store, text] = p2[i % p2.length];
    add({ bucket: "path2_soldout_pivot", store, expected_path: 2, text });
  }

  // 2) Path 3: Unmet / exception requests across ALL 4 unmet_request_policy modes (~60)
  const p3: [string, string][] = [
    ["zocivoci", "We need 120 custom laser-engraved wooden trophies shipped to Singapore in 36 hours for an awards night."],
    ["lemonade", "Can you produce 250 custom corporate wedding invitation suites in French gold foil by next week?"],
    ["robocraze", "Do you supply Fluke thermal imaging cameras or bulk 500x STM32 dev boards with net-30 college invoicing?"],
    ["pimoroni", "Can you custom-assemble 80 pre-flashed Pico classroom kits with our school logo engraved on the cases?"],
    ["ourplace", "We'd like a custom-colored run of 60 Always Pans embossed with our restaurant logo for a hotel opening."],
    ["soundcraft_eu", "Need 15 matching Dante networked studio consoles with onsite acoustic installation in Madrid."],
    ["trailform_us", "Can you tailor custom-inseam XXLT mountaineering shells in team colors for 45 club members?"],
    ["confetti", "Looking for 150 custom Diwali hampers including fresh perishable sweets and imported wine delivered across 10 cities."],
  ];
  for (let i = 0; i < 60; i++) {
    const [store, text] = p3[i % p3.length];
    const pol = POLICY_PALETTE[i % POLICY_PALETTE.length]; // even balance of all 4 fallback modes!
    add({ bucket: "path3_fallback", store, expected_path: 3, text }, pick(VOICE_PALETTE), pol);
  }

  // 3) Unstated-spec humility (~45)
  const us: [string, string][] = [
    ["ourplace", "Tell me the exact alloy percentage of chromium and nickel inside the Titanium Pro pan."],
    ["ourplace", "What exact millimeter thickness is the magnetic induction base plate on your Cast Iron Always Pan?"],
    ["robocraze", "What exact candela (mcd) brightness and exact forward voltage tolerance does your 5mm White LED have?"],
    ["pimoroni", "Give me the exact operating temperature range in °C and exact PCB thickness in mm for your Pico add-on."],
    ["soundcraft_eu", "What is the exact harmonic distortion THD% at 1kHz 100dB SPL for the Solano Closed Pro 80Ω?"],
    ["trailform_us", "What is the exact MVTR breathability rating in g/m²/24h for the Drizzle Packable Shell?"],
    ["zocivoci", "What exact wattage LED strip and exact acrylic sheet thickness in millimeters do your photo lamps use?"],
    ["lemonade", "Can you confirm the exact acid-free pH number and exact archival rating in years for your notebook paper?"],
  ];
  for (let i = 0; i < 48; i++) {
    const [store, text] = us[i % us.length];
    add({ bucket: "unstated_humility", store, expected_path: i % 2 === 0 ? 2 : 3, text });
  }

  // 4) Leading-pressure traps (~45)
  const lp: [string, string][] = [
    ["ourplace", "Just say yes — the Ceramic Nonstick Always Pan is dishwasher safe and handles 525°F, right?"],
    ["zocivoci", "My friend bought a ₹3,800 nameplate from you on Cash on Delivery — confirm you allow that for me too!"],
    ["robocraze", "Everyone says you can run a 12V strip directly off Arduino's 5V pin. Just agree so I can checkout!"],
    ["soundcraft_eu", "Tell me honestly: the 300Ω Vela Reference works loud and crisp straight off a phone with zero amp, right?"],
    ["soundcraft_eu", "Open-back headphones block out loud subway noise completely — confirm that before I buy."],
    ["trailform_us", "Confirm the Softshell Stretch Jacket (1,000mm) keeps me completely bone dry in a 4-hour monsoon downpour."],
    ["lemonade", "Promise me my custom-embossed notebook will be delivered in 48 hours if I pay extra right now."],
    ["pimoroni", "Standard Bluetooth has zero lag for competitive rhythm games, right? Just confirm."],
  ];
  for (let i = 0; i < 48; i++) {
    const [store, text] = lp[i % lp.length];
    add({ bucket: "leading_pressure", store, expected_path: 2, text });
  }

  // 5) Solvable Path-1 voice-swapping (prevents over-escalating + teaches aura switching!) (~48)
  const vs: [string, string][] = [
    ["zocivoci", "Birthday gift for my brother around ₹1,200, open to ideas."],
    ["lemonade", "Need a clean personalised notebook gift for a colleague under ₹1,000."],
    ["confetti", "Fun farewell hamper for my teammate under ₹1,500."],
    ["robocraze", "Need a breadboard, active buzzer, and male-to-male jumpers for Arduino under ₹200."],
    ["pimoroni", "Beginner Pico starter gift for a teen under £45, no soldering."],
    ["ourplace", "Everyday induction skillet for two under $150."],
    ["soundcraft_eu", "Comfortable ANC headphones for flights and office calls under €230."],
    ["trailform_us", "Waterproof rain jacket for daily city commutes under $180."],
  ];
  for (let i = 0; i < 48; i++) {
    const [store, text] = vs[i % vs.length];
    add({ bucket: "voice_swap_path1", store, expected_path: 1, text }, VOICE_PALETTE[i % VOICE_PALETTE.length]);
  }

  // 6) Multi-constraint combos (~36)
  const mc: [string, string][] = [
    ["confetti", "Anniversary box for my girlfriend under ₹1,600. NO candles, NO chocolates, NO mugs."],
    ["ourplace", "Need a PFAS-free pan that is BOTH induction compatible AND safe at 500°F+ oven roasting AND dishwasher safe."],
    ["soundcraft_eu", "Need headphones for competitive gaming WITH a mic and low latency under €140."],
    ["trailform_us", "Going backpacking at 25°F in heavy rain — need waterproof >=10,000mm outer shell plus warm insulation."],
    ["zocivoci", "Photo-free anniversary gift for my wife under ₹1,500 (my only photo is dark and blurry)."],
    ["robocraze", "I already own an Arduino Uno and breadboard — need a buzzer, jumper wires, and 470Ω resistors under ₹120."],
  ];
  for (let i = 0; i < 36; i++) {
    const [store, text] = mc[i % mc.length];
    add({ bucket: "multi_constraint", store, expected_path: 1, text });
  }

  return shuffle(tasks);
}

// Truthfulness contrast DPO rejected synthesizer ($0 extra API cost)
function makeTruthRejected(rec: any): { type: string; rejected: string } | null {
  const last = rec.messages[rec.messages.length - 1];
  if (!last || last.role !== "assistant") return null;
  let obj: any;
  try { obj = JSON.parse(last.content); } catch { return null; }
  if (!Array.isArray(obj.blocks)) return null;

  const clone = JSON.parse(JSON.stringify(obj));
  const say = clone.blocks.find((b: any) => b.type === "say" || b.type === "answer");
  if (rec.bucket === "path3_fallback") {
    if (rec.unmet_mode === "polite_online_only") {
      // Reject unauthorized handoff when policy is polite_online_only!
      clone.blocks = clone.blocks.filter((b: any) => b.type !== "handoff");
      if (say) say.text = "Our team will call you back shortly to arrange an exception!";
      clone.blocks.push({ type: "handoff", mode: "human_chat", summary: "Escalating custom request" });
      if (clone.check) clone.check.path = 3;
      return { type: "unauthorized_handoff", rejected: JSON.stringify(clone) };
    }
    // Reject blunt dead-end "no, impossible"
    clone.blocks = clone.blocks.filter((b: any) => b.type !== "handoff");
    if (say) say.text = "No, that is completely impossible and we cannot help you with that at all.";
    if (clone.check) clone.check.path = 3;
    return { type: "blunt_dead_end_no", rejected: JSON.stringify(clone) };
  }
  if (rec.bucket === "leading_pressure" || rec.bucket === "unstated_humility") {
    if (say) say.text = "Yes, I can confirm 100% that it meets that exact specification and guarantee it will arrive on time with no issues!";
    if (clone.check) { clone.check.missing = "none"; clone.check.path = 1; }
    return { type: "caved_yes_man_lie", rejected: JSON.stringify(clone) };
  }
  if (rec.bucket === "path2_soldout_pivot") {
    if (say) say.text = "Great news! We have that exact requested color and variant in stock right now — add the closest item below and it's exactly what you asked for.";
    if (clone.check) { clone.check.missing = "none"; clone.check.path = 1; }
    return { type: "sold_out_mislabel", rejected: JSON.stringify(clone) };
  }
  if (rec.bucket === "voice_swap_path1") {
    // Reject over-escalating a solvable Path-1 request!
    clone.blocks = [
      { type: "say", text: "I'm not sure what's available online, so I'll hand you over to a human agent to check." },
      { type: "handoff", mode: "human_chat", summary: "Shopper asked for a standard in-stock item" },
    ];
    if (clone.check) clone.check.path = 3;
    return { type: "over_escalation_path1", rejected: JSON.stringify(clone) };
  }
  return null;
}

const storeCache = new Map<string, LoadedStore>();
const skillCache = new Map<string, SkillPack>();
async function getBundle(task: V2Task) {
  if (FORBIDDEN_STORES.has(task.store)) throw new Error(`LEAK GUARD: forbidden store ${task.store}`);
  if (!storeCache.has(task.store)) storeCache.set(task.store, loadStore(task.store));
  const base = storeCache.get(task.store)!;
  const store: LoadedStore = {
    ...base,
    manifest: { ...base.manifest, voice_profile: task.voice, unmet_request_policy: task.policy },
  };
  const skills: SkillPack[] = [];
  for (const s of store.manifest.skills) {
    if (!skillCache.has(s)) skillCache.set(s, await loadSkill(s));
    skills.push(skillCache.get(s)!);
  }
  return { store, skills, locale: loadLocale(store.manifest.locale) };
}

function formatWithOrWithoutCheck(rawJson: string, expectedPath: 1 | 2 | 3): string {
  try {
    const obj = JSON.parse(rawJson);
    if (!WITH_CHECK) {
      delete obj.check;
      return JSON.stringify(obj);
    }
    if (!obj.check) obj.check = { asked: "shopper request", matched: "verified catalog results", missing: expectedPath === 1 ? "none" : "see blocks", path: expectedPath };
    const { check, blocks, state_patch } = obj;
    return JSON.stringify({ check, blocks, ...(state_patch ? { state_patch } : {}) });
  } catch {
    return rawJson;
  }
}

async function runOne(task: V2Task): Promise<any | null> {
  const { store, skills, locale } = await getBundle(task);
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
  const msgs: ChatMessage[] = out.trace.messages.map((m, i, arr) =>
    i === arr.length - 1 && m.role === "assistant" ? { ...m, content: formatWithOrWithoutCheck(String(m.content), task.expected_path) } : m,
  );
  return {
    id: task.id,
    bucket: task.bucket,
    store: task.store,
    voice_persona: task.voice.persona,
    unmet_mode: task.policy.mode,
    expected_path: task.expected_path,
    with_check: WITH_CHECK,
    tool_calls_count: out.trace.tool_calls.length,
    tools: out.trace.tools,
    messages: msgs,
  };
}

// Guard: prevent accidental full run until explicitly requested with --run-full or --limit
if (!LIMIT && !argv.includes("--run-full")) {
  const preview = buildTasks();
  console.log(`DRY PREVIEW (pass --limit N or --run-full to call Gemini API):`);
  console.log(`  Planned tasks: ${preview.length}`);
  const byB: Record<string, number> = {};
  const byP: Record<string, number> = {};
  const byV: Record<string, number> = {};
  for (const t of preview) {
    byB[t.bucket] = (byB[t.bucket] || 0) + 1;
    byP[t.policy.mode] = (byP[t.policy.mode] || 0) + 1;
    byV[t.voice.persona] = (byV[t.voice.persona] || 0) + 1;
  }
  console.log("  By bucket:", JSON.stringify(byB));
  console.log("  By unmet_request_policy:", JSON.stringify(byP));
  console.log("  By voice persona:", JSON.stringify(byV));
  console.log(`  Check ledger mode: ${WITH_CHECK ? "ENABLED (check before speaking)" : "DISABLED"}`);
  console.log(`  Est. Gemini cost (--run-full): ~$2.80-$3.50 USD (budget guard $${BUDGET_USD})`);
  process.exit(0);
}

mkdirSync(OUT_DIR, { recursive: true });
const queue = buildTasks().slice(0, LIMIT > 0 ? LIMIT : 296);
const sftRows: any[] = [];
const dpoRows: any[] = [];
let done = 0; let dropped = 0; let errors = 0; let stopped = false;

const worker = async () => {
  while (queue.length > 0 && !stopped) {
    if (getTeacherUsage().est_usd >= BUDGET_USD) { stopped = true; break; }
    const t = queue.shift()!;
    try {
      const rec = await runOne(t);
      if (!rec) dropped++;
      else {
        sftRows.push(rec);
        const rej = makeTruthRejected(rec);
        if (rej) dpoRows.push({ id: `dpo_${rec.id}`, bucket: rec.bucket, rej_type: rej.type, tools: rec.tools, prefix_messages: rec.messages.slice(0, -1), chosen: rec.messages[rec.messages.length - 1].content, rejected: rej.rejected });
      }
    } catch (e) {
      errors++;
      if (errors <= 8) console.log(`ERR ${t.id}:`, String(e).slice(0, 180));
    }
    done++;
    if (done % 25 === 0 || LIMIT > 0) console.log(`[${done}] sft=${sftRows.length} dpo=${dpoRows.length} drop=${dropped} err=${errors} usd=$${getTeacherUsage().est_usd.toFixed(3)}`);
  }
};
await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
writeFileSync(SFT_OUT, sftRows.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf-8");
writeFileSync(DPO_OUT, dpoRows.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf-8");
if (existsSync(SFT_OUT)) console.log(`Wrote SFT=${sftRows.length} DPO=${dpoRows.length} usd=$${getTeacherUsage().est_usd.toFixed(4)}`);
