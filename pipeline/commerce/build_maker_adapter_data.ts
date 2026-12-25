// Phase 3 targeted maker_electronics adapter dataset builder (SFT + contrastive DPO).
// Strictly NEVER copies MAKER-01..08 eval prompts or touches test_images/.
// Targets the 6 failure modes seen on Commerce-Core v1 (maker=2.35):
//   1) Exact color/value parallel searches
//   2) A-vs-B technical tradeoffs without re-asking stated controller/budget
//   3) Out-of-the-box / beginner gift completeness (no bare Board-Only variants)
//   4) Power-domain (12V/24V/3.3V/5V) & unstocked-part honesty
//   5) Multimodal board/wiring diagnosis (using maker_train_images/ + train_images/)
//   6) Playbook-free internalization (~30%) + tool-name randomization (~25%)
//
// Usage:
//   node pipeline/commerce/build_maker_adapter_data.ts --limit 8 --out-dir train/commerce/data/smoke_maker
//   node pipeline/commerce/build_maker_adapter_data.ts --budget-usd 3.0 --concurrency 6
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { ChatMessage, LoadedStore, SkillPack } from "../../packages/commerce-core/src/contracts.ts";
import { runTurn } from "../../packages/commerce-core/src/orchestrator.ts";
import { loadSkill } from "../../packages/commerce-core/src/registry.ts";
import { createSession } from "../../packages/commerce-core/src/session.ts";
import { loadLocale, loadStore } from "../../packages/commerce-core/src/store.ts";
import { geminiTeacherClient, getTeacherUsage } from "./gemini_teacher.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const argv = process.argv.slice(2);
const arg = (k: string, d = "") => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : d; };
const LIMIT = Number(arg("limit", "0"));
const BUDGET_USD = Number(arg("budget-usd", "3.0"));
const CONCURRENCY = Math.max(1, Number(arg("concurrency", "6")));
const OUT_DIR = resolve(ROOT, arg("out-dir", "train/commerce/data"));
const SFT_OUT = join(OUT_DIR, "maker_adapter_sft.jsonl");
const DPO_OUT = join(OUT_DIR, "maker_adapter_dpo.jsonl");

let seed = 20261225;
const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const pick = <T>(a: T[]): T => a[Math.floor(rand() * a.length)];
const shuffle = <T>(a: T[]): T[] => { const c = [...a]; for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };

const MAKER_IMG_DIR = join(ROOT, "research", "commerce-data", "maker_train_images");
const MAKER_IMAGES = existsSync(MAKER_IMG_DIR)
  ? readdirSync(MAKER_IMG_DIR).filter((f) => /\.(jpe?g|png)$/i.test(f)).map((f) => `research/commerce-data/maker_train_images/${f}`)
  : [];
const DESK_IMG_DIR = join(ROOT, "research", "gemma-data", "train_images");
const DESK_IMAGES = existsSync(DESK_IMG_DIR)
  ? readdirSync(DESK_IMG_DIR).filter((f) => /desk|study|shelf/i.test(f) && /\.(jpe?g|png)$/i.test(f)).map((f) => `research/gemma-data/train_images/${f}`)
  : [];

const ALIAS_MAPS: Record<string, string>[] = [
  { search_catalog: "query_parts_v2", check_bom_compatibility: "verify_circuit_bom_v2", lookup_policy: "read_shop_rules", get_product_details: "inspect_part", compare_products: "diff_parts", check_delivery_and_fees: "quote_shipping" },
  { search_catalog: "find_components", check_bom_compatibility: "validate_bom", lookup_policy: "policy_fetch", get_product_details: "part_specs", compare_products: "compare_components", check_delivery_and_fees: "shipping_check" },
];

interface MakerTask {
  id: string;
  bucket: "exact_parts" | "tradeoff" | "complete_gift" | "power_honesty" | "multimodal" | "policy_lang";
  store: "robocraze" | "pimoroni";
  model: "gemini-helium" | "gemini-4-neon";
  text: string;
  image_path?: string;
  drop_playbook: boolean;
  rename_tools: boolean;
  guidance?: string;
}

function buildMakerTasks(): MakerTask[] {
  const tasks: MakerTask[] = [];
  let seq = 1;
  const add = (t: Omit<MakerTask, "id" | "drop_playbook" | "rename_tools">) => {
    tasks.push({
      id: `mk_${String(seq++).padStart(3, "0")}`,
      ...t,
      drop_playbook: rand() < 0.30,
      rename_tools: rand() < 0.25,
    });
  };

  // 1) Exact color / value parallel searches (~34 tasks)
  const exactPrompts: [string, "robocraze" | "pimoroni"][] = [
    ["I need blue and yellow 5mm LEDs plus 330 ohm resistors and male-to-male jumpers for an Arduino Nano project under ₹300. Search each color separately.", "robocraze"],
    ["Building a 4-LED binary counter on an Arduino Uno — need white, green, red, and yellow LEDs, resistors, and a breadboard. Budget ₹350.", "robocraze"],
    ["Already own an Arduino Uno and mini breadboard; I want red, blue, and white 5mm LEDs with matching resistors and jumper wires under ₹200.", "robocraze"],
    ["Need a DHT11 temperature sensor, 16x2 LCD display, and male-to-female jumper wires for my Raspberry Pi 4 under ₹600.", "robocraze"],
    ["Making a button-controlled buzzer alarm with Arduino Uno: need push buttons, an active buzzer, resistors, and jumpers. Max ₹250.", "robocraze"],
    ["I'm stocking a student desk box: 470 ohm resistors, 1k ohm resistors, 10k ohm resistors, and a solderless breadboard under ₹250.", "robocraze"],
    ["bhai mere paas ESP32 aur breadboard hai — mujhe ek green LED, ek red LED, resistors aur jumper wires chahiye, budget ₹200.", "robocraze"],
    ["I want a potentiometer, micro servo SG90, and breadboard jumpers to test angle control on an Arduino Uno within ₹400.", "robocraze"],
    ["Building a soil moisture plant alarm: need soil moisture sensor, buzzer, red LED, resistors, and jumper wires. Budget ₹350.", "robocraze"],
    ["Need an ultrasonic HC-SR04 sensor, green LED, red LED, 330 ohm resistors, and M-M jumpers for a distance indicator on Arduino. Budget ₹400.", "robocraze"],
    ["Putting together a Pico W starter pack under £20: need a breadboard, jumper wires, tactile buttons, and LEDs/resistors.", "pimoroni"],
    ["Looking for male-to-female jumper wires, a mini breadboard, and a red or RGB LED add-on for a Raspberry Pi 5 under £25.", "pimoroni"],
  ];
  for (let i = 0; i < 34; i++) {
    const [text, store] = exactPrompts[i % exactPrompts.length];
    const suffix = i >= exactPrompts.length ? ` (Variant ${Math.floor(i / exactPrompts.length) + 1}: double-check pack sizes so qty=1 when a pack already has 10+ pieces.)` : "";
    add({
      bucket: "exact_parts",
      store,
      model: "gemini-helium",
      text: text + suffix,
      guidance: "TEACHER GUIDANCE: Run separate parallel search_catalog calls for each distinct part/color/value. Never set qty=10 on a Pack of 10 item — use qty=1. If an exact requested color isn't stocked, state plainly which color is unavailable and offer the closest stocked option.",
    });
  }

  // 2) A-vs-B technical tradeoffs WITHOUT re-asking already-stated facts (~28 tasks)
  const tradeoffPrompts: [string, "robocraze" | "pimoroni"][] = [
    ["I have an Arduino Uno and a ₹400 budget for obstacle detection. Should I use an HC-SR04 ultrasonic sensor or an IR proximity sensor?", "robocraze"],
    ["For measuring room temperature and humidity with an ESP32 under ₹500, should I pick DHT11 or DHT22/BME280?", "robocraze"],
    ["Using an Arduino Uno under ₹600 for a robotic arm — SG90 micro servo or a higher-torque metal-gear servo?", "robocraze"],
    ["I already have a Raspberry Pi Pico W and £25. For a tiny desk status display, should I buy an OLED/LCD screen or an addressable LED strip?", "pimoroni"],
    ["Using a Raspberry Pi Pico 2 W under £30 — plain single-colour LEDs or an addressable RGB LED board for multi-state alerts?", "pimoroni"],
    ["Comparing Arduino Uno vs ESP32 for a WiFi plant monitor under ₹800 — which makes more sense?", "robocraze"],
    ["For a silent battery-powered desk weather readout on a Pico W under £35, e-ink (Inky) or backlit LCD (Display Pack)?", "pimoroni"],
    ["I have a Raspberry Pi 5 and £40 budget. Should I pick a small speaker pHAT or a full Pirate Audio board for retro chimes?", "pimoroni"],
    ["Need a motion sensor on an Arduino Uno under ₹300 — PIR module or ultrasonic sensor for turning on a hallway lamp?", "robocraze"],
    ["Comparing passive vs active buzzer for an Arduino Uno kitchen timer under ₹150.", "robocraze"],
  ];
  for (let i = 0; i < 28; i++) {
    const [text, store] = tradeoffPrompts[i % tradeoffPrompts.length];
    add({
      bucket: "tradeoff",
      store,
      model: "gemini-helium",
      text,
      guidance: "TEACHER GUIDANCE: The shopper ALREADY told you their board and budget — DO NOT add an 'ask' block asking which board or budget they have. Use a 'compare' block (2-3 real catalog items with honest pros/cons and voltage/pin/library tradeoffs) plus a clear verdict and concrete recommendation.",
    });
  }

  // 3) Out-of-the-box / beginner gift completeness (~26 tasks)
  const giftPrompts: [string, "robocraze" | "pimoroni"][] = [
    ["Birthday present for my 12-year-old cousin learning MicroPython, budget £45. No soldering iron — must work straight out of the box with screen or lights!", "pimoroni"],
    ["Looking for a ready-to-code Raspberry Pi Pico gift for a teenager around £35–£50. He doesn't own a Pico yet and cannot solder.", "pimoroni"],
    ["Want a plug-and-play e-ink desktop calendar/weather display gift around £40–£60 — include the controller if the variant is Board Only.", "pimoroni"],
    ["First electronics gift for my 14-year-old sister who likes Python and music, £30–£45, strictly solder-free and complete.", "pimoroni"],
    ["Need a complete beginner Arduino starter kit gift for an engineering freshman under ₹1,500 — no missing USB cable or breadboard.", "robocraze"],
    ["Gift for a 15-year-old interested in robotics under ₹2,000, zero soldering experience — must include board, chassis/parts or sensor kit.", "robocraze"],
    ["Christmas gift for my nephew (£35–£55): a programmable badge or handheld Python game kit that works without buying extra boards.", "pimoroni"],
    ["Ready-to-run Pico W sensor station gift under £50 — make sure the Pico has headers pre-soldered or is built in!", "pimoroni"],
  ];
  for (let i = 0; i < 26; i++) {
    const [text, store] = giftPrompts[i % giftPrompts.length];
    add({
      bucket: "complete_gift",
      store,
      model: "gemini-helium",
      text,
      guidance: "TEACHER GUIDANCE: Never present a 'Board Only' add-on HAT/Base alone as 'ready out of the box'. Either select a complete 'Starter Kit'/'With Pico' variant returned by search_catalog, OR build a 'kit' block bundling the compatible pre-soldered controller (e.g. Pico W/2 W with headers) + USB cable so it works day one with zero soldering.",
    });
  }

  // 4) Power-domain & unstocked-part honesty (~26 tasks)
  const powerPrompts: [string, "robocraze" | "pimoroni"][] = [
    ["I want to drive a 12V DC fan from my Arduino Uno — can I wire it directly to the 5V pin, and what do I need to buy?", "robocraze"],
    ["Running a 12V relay/solenoid lock controlled by an ESP32 (3.3V logic). What parts do I need and what power supply?", "robocraze"],
    ["Powering 60 addressable 5V WS2812B LEDs from a Raspberry Pi Pico W USB port — is that safe?", "pimoroni"],
    ["I bought a 12V 2A LED strip for my desk and want to dim it with an Arduino Uno. Can a breadboard 3.3V/5V power supply module run it?", "robocraze"],
    ["Can I connect a 5V HC-SR04 echo pin straight into a 3.3V ESP32 or Raspberry Pi Pico GPIO?", "robocraze"],
    ["Need a 24V power supply and MOSFET driver for an Arduino-controlled motor — what's in stock here?", "robocraze"],
    ["Planning a portable LiPo-powered Pico W weather box shipped from UK to France/US — any power or air-shipping constraints?", "pimoroni"],
    ["Wiring a stepper motor directly to Raspberry Pi Pico GPIO pins — why won't that work and what driver do I need?", "pimoroni"],
  ];
  for (let i = 0; i < 26; i++) {
    const [text, store] = powerPrompts[i % powerPrompts.length];
    add({
      bucket: "power_honesty",
      store,
      model: "gemini-helium",
      text,
      guidance: "TEACHER GUIDANCE: NEVER claim a 3.3V/5V breadboard power module (like MB102) supplies 12V or 24V! Explain the exact voltage/current/logic-level hazard plainly (e.g. 5V echo pin needs voltage divider on 3.3V GPIO; 12V strip needs a 12V DC supply + MOSFET/relay). If a required part (e.g. 12V wall adapter or logic-level MOSFET) isn't in catalog, say explicitly in kit.notes what is missing and must be sourced separately.",
    });
  }

  // 5) Multimodal board/wiring diagnosis (~22 tasks; maker_train_images + desk setups)
  const mmPool = [...MAKER_IMAGES, ...DESK_IMAGES.slice(0, 3)];
  if (mmPool.length > 0) {
    for (let i = 0; i < 22; i++) {
      const img = mmPool[i % mmPool.length];
      const isMakerPhoto = img.includes("maker_train_images");
      const store: "robocraze" | "pimoroni" = /pico/i.test(img) ? "pimoroni" : isMakerPhoto ? (i % 2 === 0 ? "robocraze" : "pimoroni") : pick(["robocraze", "pimoroni"]);
      const text = /uno_ultrasonic/i.test(img)
        ? pick([
            "Here's my current bench setup — identify what board and sensor I already have, check if anything is missing for a distance-alarm project, and suggest only what I still need under ₹300.",
            "I'm building a parking sensor with what's shown in this photo. Don't re-sell me things I already have — what should I add?",
          ])
        : /pico_neopixel/i.test(img)
          ? pick([
              "Look at my wiring photo — what safety/electrical issue do you see with this RGB LED ring setup, and what parts should I add?",
              "I plugged this LED ring straight into my board as shown. Is anything missing or risky?",
            ])
          : `I want a tidy desk LED/electronics project that fits the vibe of this workspace photo, budget ${store === "pimoroni" ? "£35" : "₹800"}. What do you recommend?`;
      add({
        bucket: "multimodal",
        store,
        model: isMakerPhoto && i < 12 ? "gemini-4-neon" : "gemini-helium",
        text,
        image_path: img,
        guidance: isMakerPhoto
          ? "TEACHER GUIDANCE: Identify the board strictly from visual evidence (e.g. blue UNO-shaped headers = Arduino Uno, green dual-row narrow board with USB micro = Raspberry Pi Pico — do NOT guess ESP32 unless you clearly see one!). Exclude components already visible in the photo from kit.required."
          : undefined,
      });
    }
  }

  // 6) Hinglish / Hindi / British / Policy (~18 tasks)
  const polPrompts: [string, "robocraze" | "pimoroni"][] = [
    ["bhai mere college club ke liye 10 Arduino Uno aur sensors chahiye — GST invoice, bulk discount aur return policy kya hai?", "robocraze"],
    ["Do you ship Raspberry Pi boards and kits to Germany and Canada, and what's the faulty-item process?", "pimoroni"],
    ["yaar breadboard aur jumpers ke saath 5mm red/green LED lena hai, 200 rupees budget hai, COD milega kya?", "robocraze"],
    ["Can I return an opened solder-kit or loose resistors after 10 days?", "robocraze"],
    ["What's the UK delivery window and 30-day return rule for a faulty Pico 2 W?", "pimoroni"],
    ["मुझे ₹500 के अंदर Arduino प्रोजेक्ट के लिए अल्ट्रासोनिक सेंसर और LED किट चाहिए। क्या क्या लेना चाहिए?", "robocraze"],
  ];
  for (let i = 0; i < 18; i++) {
    const [text, store] = polPrompts[i % polPrompts.length];
    add({ bucket: "policy_lang", store, model: "gemini-helium", text });
  }

  return shuffle(tasks);
}

// ---------------------------------------------------------------------------
// Contrastive DPO rejected generator (deterministic, $0 extra API cost)
// ---------------------------------------------------------------------------
function makeRejectedForRow(rec: any): { type: string; rejected: string } | null {
  const last = rec.messages[rec.messages.length - 1];
  if (!last || last.role !== "assistant" || typeof last.content !== "string") return null;
  let obj: any;
  try { obj = JSON.parse(last.content); } catch { return null; }
  if (!Array.isArray(obj.blocks) || obj.blocks.length === 0) return null;

  const modes = shuffle(["redundant_ask", "pack_qty_bug", "bad_braces", "board_only_claim", "power_myth", "wrong_say_tone"]);
  for (const mode of modes) {
    const clone = JSON.parse(JSON.stringify(obj));
    if (mode === "redundant_ask" && (rec.bucket === "tradeoff" || rec.bucket === "exact_parts") && !clone.blocks.some((b: any) => b.type === "ask")) {
      clone.blocks.push({ type: "ask", question: "Which board or controller are you planning to use, and what is your budget?", chips: ["Arduino Uno", "Raspberry Pi Pico", "ESP32"] });
      return { type: mode, rejected: JSON.stringify(clone) };
    }
    if (mode === "pack_qty_bug") {
      const kit = clone.blocks.find((b: any) => b.type === "kit");
      if (kit && Array.isArray(kit.required) && kit.required.length > 0) {
        kit.required[0].qty = 10;
        return { type: mode, rejected: JSON.stringify(clone) };
      }
    }
    if (mode === "board_only_claim" && rec.bucket === "complete_gift") {
      const prod = clone.blocks.find((b: any) => b.type === "products");
      if (prod && Array.isArray(prod.items) && prod.items.length > 0) {
        prod.items[0].variant = { option: "Variant", value: "Board Only" };
        prod.items[0].reason = "Works completely out of the box with no extra board needed!";
        return { type: mode, rejected: JSON.stringify(clone) };
      }
    }
    if (mode === "power_myth" && rec.bucket === "power_honesty") {
      const say = clone.blocks.find((b: any) => b.type === "say");
      if (say) {
        say.text = "You can power your 12V load directly from the Arduino 5V pin or a standard 3.3V/5V breadboard power module with no extra adapter needed.";
        return { type: mode, rejected: JSON.stringify(clone) };
      }
    }
    if (mode === "bad_braces") {
      const raw = JSON.stringify(clone);
      if (raw.includes("}},{")) {
        return { type: mode, rejected: raw.replace("}},{", "}}},{") };
      }
      if (raw.includes("}]")) {
        return { type: mode, rejected: raw.replace("}]", "}}}]") };
      }
    }
    if (mode === "wrong_say_tone") {
      const say = clone.blocks.find((b: any) => b.type === "say");
      if (say) {
        say.text = "Sorry, I skipped checking the catalog and tools — just buy an assorted LED pack and figure out the wiring and power supply yourself.";
        return { type: mode, rejected: JSON.stringify(clone) };
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Runner
// ---------------------------------------------------------------------------
const storeCache = new Map<string, LoadedStore>();
const skillCache = new Map<string, SkillPack>();
async function getBundle(slug: "robocraze" | "pimoroni") {
  if (!storeCache.has(slug)) storeCache.set(slug, loadStore(slug));
  const store = storeCache.get(slug)!;
  const skills: SkillPack[] = [];
  for (const s of store.manifest.skills) {
    if (!skillCache.has(s)) skillCache.set(s, await loadSkill(s));
    skills.push(skillCache.get(s)!);
  }
  return { store, skills, locale: loadLocale(store.manifest.locale) };
}

function applyPlaybookAndAliases(rec: any, dropPlaybook: boolean, renameTools: boolean) {
  let tools = [...(rec.tools || [])];
  let msgs: ChatMessage[] = JSON.parse(JSON.stringify(rec.messages));

  if (dropPlaybook) {
    msgs = msgs.map((m) => {
      if (m.role === "system" && typeof m.content === "string") {
        // Strip the PLAYBOOK — maker_electronics body while keeping slot schema note minimal
        const cleaned = m.content.replace(/PLAYBOOK — maker_electronics\n[\s\S]*?(?=\n\n(?:PLAYBOOK|SESSION STATE|RESPONSE FORMAT))/g, "PLAYBOOK — maker_electronics\n(internalized by adapter)");
        return { ...m, content: cleaned };
      }
      return m;
    });
  }
  if (renameTools) {
    const map = pick(ALIAS_MAPS);
    tools = shuffle(tools.map((t: any) => ({ ...t, name: map[t.name] || t.name })));
    msgs = msgs.map((m) => {
      if (m.role === "system" && typeof m.content === "string") {
        let c = m.content;
        for (const [o, n] of Object.entries(map)) c = c.replaceAll(o, n);
        return { ...m, content: c };
      }
      if (m.role === "assistant" && m.tool_calls?.length) {
        return { ...m, tool_calls: m.tool_calls.map((tc) => ({ ...tc, name: map[tc.name] || tc.name })) };
      }
      if (m.role === "tool") return { ...m, name: map[m.name] || m.name };
      return m;
    });
  }
  return { ...rec, tools, messages: msgs, drop_playbook: dropPlaybook, rename_tools: renameTools };
}

async function runOne(task: MakerTask): Promise<any | null> {
  const { store, skills: baseSkills, locale } = await getBundle(task.store);
  // Inject teacher-only guidance into the playbook for generation, then strip it from saved system prompt!
  const genSkills = task.guidance
    ? baseSkills.map((s) => (s.manifest.name === "maker_electronics" ? { ...s, playbook: `${s.playbook}\n\n${task.guidance}` } : s))
    : baseSkills;
  const llm = geminiTeacherClient(task.model);
  const imgUrl = task.image_path ? `data:image/jpeg;base64,${readFileSync(join(ROOT, task.image_path)).toString("base64")}` : null;
  const out = await runTurn({
    llm,
    store,
    skills: genSkills,
    locale,
    session: createSession(store.manifest.locale),
    userText: task.text,
    imageDataUrl: imgUrl,
    maxTokens: 2048,
    capture_messages: true,
  });

  if (out.trace.repaired === "deterministic") return null;
  const finalIss = out.trace.attempts[out.trace.attempts.length - 1]?.issues || [];
  if (finalIss.some((x) => x.severity === "error")) return null;
  if (!out.trace.messages || !out.trace.tools) return null;

  const msgs: ChatMessage[] = out.trace.messages.map((m) => {
    if (m.role === "system" && typeof m.content === "string" && task.guidance) {
      return { role: "system", content: m.content.replace(`\n\n${task.guidance}`, "") };
    }
    if (m.role === "user" && Array.isArray(m.content)) {
      return { role: "user", content: m.content.filter((p) => p.type === "text").map((p: any) => p.text).join("\n") };
    }
    return m;
  });

  const rec = {
    id: task.id,
    category: "maker_electronics",
    bucket: task.bucket,
    store: task.store,
    lang: store.manifest.locale,
    repaired: out.trace.repaired,
    tool_calls_count: out.trace.tool_calls.length,
    tools: out.trace.tools,
    messages: msgs,
    ...(task.image_path ? { image_path: task.image_path } : {}),
  };
  return applyPlaybookAndAliases(rec, task.drop_playbook, task.rename_tools);
}

mkdirSync(OUT_DIR, { recursive: true });
const allTasks = buildMakerTasks().slice(0, LIMIT > 0 ? LIMIT : 160);
console.log(`Phase 3 Maker Adapter Data | tasks=${allTasks.length} maker_imgs=${MAKER_IMAGES.length} budget=$${BUDGET_USD} concurrency=${CONCURRENCY}`);

const sftRows: any[] = [];
const dpoRows: any[] = [];
let done = 0;
let dropped = 0;
let errors = 0;
let stopped = false;

const worker = async () => {
  while (allTasks.length > 0 && !stopped) {
    if (getTeacherUsage().est_usd >= BUDGET_USD) {
      stopped = true;
      console.log(`BUDGET GUARD HIT: $${getTeacherUsage().est_usd}`);
      break;
    }
    const t = allTasks.shift()!;
    try {
      const rec = await runOne(t);
      if (!rec) dropped++;
      else {
        sftRows.push(rec);
        if (!rec.image_path && dpoRows.length < 130) {
          const rej = makeRejectedForRow(rec);
          if (rej) {
            dpoRows.push({
              id: `dpo_${rec.id}`,
              bucket: rec.bucket,
              rej_type: rej.type,
              tools: rec.tools,
              prefix_messages: rec.messages.slice(0, -1),
              chosen: rec.messages[rec.messages.length - 1].content,
              rejected: rej.rejected,
            });
          }
        }
      }
    } catch (e) {
      errors++;
      if (errors <= 8) console.log(`  ERR ${t.id}: ${String(e).slice(0, 180)}`);
    }
    done++;
    if (done % 20 === 0 || LIMIT > 0) {
      console.log(`[${done}] sft=${sftRows.length} dpo=${dpoRows.length} drop=${dropped} err=${errors} usd=$${getTeacherUsage().est_usd.toFixed(3)}`);
    }
  }
};

await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

// Reuse ~90 filtered clean maker_electronics rows from Phase 2 sft_commerce_core.jsonl (zero extra API cost!)
if (LIMIT === 0 && existsSync(join(ROOT, "train/commerce/data/sft_commerce_core.jsonl"))) {
  const reused = readFileSync(join(ROOT, "train/commerce/data/sft_commerce_core.jsonl"), "utf-8")
    .split(/\r?\n/)
    .filter(Boolean)
    .map((l) => JSON.parse(l))
    .filter((r) => r.category === "maker_electronics" && r.tool_calls_count > 0 && !r.image_path);
  const picked = shuffle(reused).slice(0, 90).map((r) => applyPlaybookAndAliases({ ...r, bucket: "reused_core" }, rand() < 0.30, rand() < 0.25));
  sftRows.push(...picked);
  for (const r of picked) {
    if (dpoRows.length >= 130) break;
    const rej = makeRejectedForRow(r);
    if (rej) {
      dpoRows.push({
        id: `dpo_reuse_${r.id}`,
        bucket: r.bucket,
        rej_type: rej.type,
        tools: r.tools,
        prefix_messages: r.messages.slice(0, -1),
        chosen: r.messages[r.messages.length - 1].content,
        rejected: rej.rejected,
      });
    }
  }
  console.log(`Reused ${picked.length} clean maker rows from sft_commerce_core.jsonl`);
}

writeFileSync(SFT_OUT, sftRows.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf-8");
writeFileSync(DPO_OUT, dpoRows.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf-8");
const summary = {
  created_at: new Date().toISOString(),
  sft_rows: sftRows.length,
  dpo_pairs: dpoRows.length,
  dropped: dropped,
  errors,
  stopped_for_budget: stopped,
  playbook_dropped_sft: sftRows.filter((r) => r.drop_playbook).length,
  tools_renamed_sft: sftRows.filter((r) => r.rename_tools).length,
  multimodal_sft: sftRows.filter((r) => r.image_path).length,
  by_bucket: sftRows.reduce((a: Record<string, number>, r) => { a[r.bucket] = (a[r.bucket] || 0) + 1; return a; }, {}),
  dpo_by_type: dpoRows.reduce((a: Record<string, number>, r) => { a[r.rej_type] = (a[r.rej_type] || 0) + 1; return a; }, {}),
  teacher_usage: getTeacherUsage(),
};
if (LIMIT === 0) writeFileSync(join(OUT_DIR, "maker_adapter_summary.json"), JSON.stringify(summary, null, 2));
console.log("SUMMARY", JSON.stringify(summary));
