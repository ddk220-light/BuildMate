// Build Phase 1 Gift-Core datasets:
// 1. Shared Multimodal Gold SFT (train/gemma/data/sft_shared.jsonl) across 3 real stores + 2 meta-train stores + 16 train_images
// 2. 12B Booster SFT (sft_12b_booster.jsonl) & 12B Tailored DPO (dpo_12b.jsonl) — targets 12B's Phase 0 gaps
// 3. E4B Booster SFT (sft_e4b_booster.jsonl) & E4B Tailored DPO (dpo_e4b.jsonl) — targets E4B's Phase 0 gaps
//
// ZERO contamination: NEVER uses diagnostic_scenarios.mjs, research/gemma-data/test_images/, or mitti_and_bloom.
// Hard spend circuit-breaker: stops if estimated cumulative Gemini API spend >= $12.00.

import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  createInitialState,
  decideStage,
  buildCandidates,
  buildTurnPrompt,
  validateTurn,
  applyTurn,
} from "../../../apps/model-studio/api/_lib/giftEngine.ts";
import {
  callGeminiInteraction,
  callGeminiDecision,
  extractJsonSafe,
  getUsageSummary,
} from "./gemini_client.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..", "..");
const REAL_DATA = join(ROOT, "research", "studio-data");
const SYN_DATA = join(ROOT, "research", "gemma-data", "stores");
const TRAIN_IMG_DIR = join(ROOT, "research", "gemma-data", "train_images");
const OUT_DIR = join(ROOT, "train", "gemma", "data");
mkdirSync(OUT_DIR, { recursive: true });

const SPEND_CAP_USD = Number(process.env.SPEND_CAP_USD || 12.0);
const ONLY_STAGE = process.env.ONLY_STAGE || "all"; // all | shared | boosters | dpo | qc

// Forbidden store (strictly held-out for Cross-Shop Audit!)
const FORBIDDEN_STORES = new Set(["mitti_and_bloom"]);

const STORE_CACHE = {};
function loadStore(slug) {
  if (FORBIDDEN_STORES.has(slug)) throw new Error(`FORBIDDEN held-out store in training: ${slug}`);
  if (STORE_CACHE[slug]) return STORE_CACHE[slug];
  const base = existsSync(join(REAL_DATA, slug, "offers.json")) ? REAL_DATA : SYN_DATA;
  const dir = join(base, slug);
  const meta = JSON.parse(readFileSync(join(dir, "store_meta.json"), "utf-8"));
  const offers = JSON.parse(readFileSync(join(dir, "offers.json"), "utf-8"));
  const tagsById = JSON.parse(readFileSync(join(dir, "gift_tags.json"), "utf-8"));
  const profile = JSON.parse(readFileSync(join(dir, "store_profile.json"), "utf-8"));
  const docs = JSON.parse(readFileSync(join(dir, "knowledge_docs.json"), "utf-8"));
  const pinPath = join(dir, "pincodes.json");
  const pincodeTable = existsSync(pinPath) ? JSON.parse(readFileSync(pinPath, "utf-8")) : null;
  STORE_CACHE[slug] = { slug, meta, offers, tagsById, profile, docs, ctx: { pincodeTable } };
  return STORE_CACHE[slug];
}

function checkSpend() {
  const u = getUsageSummary();
  if (u.est_total_usd >= SPEND_CAP_USD) {
    throw new Error(`SPEND_CAP_USD exceeded: $${u.est_total_usd} >= $${SPEND_CAP_USD}`);
  }
}

const REQ_KEYS = ["stage", "message", "brief", "lanes", "picks", "stretch_pick", "bundle", "question", "nudges"];
const BANNED_PROSE_RE = /\b(elegant_decor|photo_text|just_because|mothers_day|fathers_day|karwa_chauth|best_match|bestseller|best seller)\b|i'd be delighted|strike your fancy/i;

function serializeCleanTurn(turn) {
  const clean = {
    stage: turn.stage,
    message: turn.message,
    brief: turn.brief,
    lanes: turn.lanes || [],
    picks: turn.picks || [],
    stretch_pick: turn.stretch_pick ?? null,
    bundle: turn.bundle ?? null,
    question: turn.question ?? null,
    nudges: turn.nudges || [],
  };
  return JSON.stringify(clean);
}

function checkProseQuality(turn, stage) {
  const errs = [];
  const allText = [
    turn.message || "",
    turn.question || "",
    ...(turn.picks || []).map((p) => p.why_it_fits || ""),
    ...(turn.lanes || []).map((l) => `${l.title} ${l.why}`),
  ].join(" ");
  const leak = allText.match(BANNED_PROSE_RE);
  if (leak) errs.push(`banned_phrase:${leak[0]}`);
  if (!turn.question || String(turn.question).trim().length < 6) errs.push("missing_question");
  if (!Array.isArray(turn.nudges) || turn.nudges.length < 2) errs.push("too_few_nudges");
  if (stage === "narrow" && Array.isArray(turn.lanes) && turn.lanes.length > 0) errs.push("lanes_nonempty_on_narrow");
  if (stage === "intake" && ((turn.lanes || []).length > 0 || (turn.picks || []).length > 0)) errs.push("items_on_intake");
  if (stage === "answer" && ((turn.lanes || []).length > 0 || (turn.picks || []).length > 0)) errs.push("items_on_answer");
  return errs;
}

const TEACHER_EXTRA_RULES = `
ADDITIONAL GOLD CONSULTANT CRAFT RULES (CRITICAL):
- Sound like a warm, sharp, knowledgeable human gifting consultant — NEVER corporate ("I'd be delighted", "strike your fancy", "bestseller").
- Keep "message" concise (1-2 vivid, benefit-led sentences). Never dump raw technical specs or internal taxonomy labels like "elegant_decor", "photo_text", or "just_because".
- Mirror light Hinglish warmth when the shopper writes in Hinglish (e.g., "yaar", "bhai", "kuch mast", "ke andar").
- ALWAYS include a sharp, SINGLE clarifying/decision "question" (never null, never double-barreled!) tailored to the CURRENT stage:
  * intake: ask the missing recipient/occasion/budget naturally (1 light question).
  * explore: ask which style/vibe direction feels closest.
  * narrow: ask a decision question comparing your top picks, checking variant/photo/timeline (NEVER ask about unrelated add-on stationery prematurely!).
  * bundle: ask if they're ready to wrap up or swap an add-on.
  * answer: confirm if the policy/spec answer helps and invite them back to gifting picks.
- ALWAYS make "nudges" (3-4 short tappable chips) DIRECTLY answer your exact "question"!
- On "narrow": ALWAYS set "lanes": []. Whenever a chosen pick has an "opt:" field matching a shopper cue (music -> BT speaker; colorful photo -> HD UV print; classic/minimal portrait -> B&W engraving / warm white; desk/minimal -> warm white / neutral glaze; dark/fun room -> RGB), POPULATE "variant_suggestion" using the EXACT option name and EXACT value string from "opt:". Do NOT invent option names or values.
- On "intake" / "answer": ALWAYS set "lanes": [], "picks": [], "stretch_pick": null, "bundle": null.
- When a shopper photo is attached: inspect lighting, blur, glare, resolution, colors, and room decor honestly! If dark/blurry/glare/tiny faces -> politely explain why it won't print/engrave cleanly, set "brief.has_photo": false, add a short note in "brief.avoid_notes", and pivot gracefully to photo-free/forgiving options. On later turns, DO NOT relapse into recommending photo prints.
- When DELIVERY TO PIN is shown, explicitly cite the exact standard/express days (+1d handcrafting for personalized items) and express fee if urgent.
- When POLICY SNIPPETS give a COD cap, warranty, return rule, or char limit, quote the exact numbers honestly.
- Never pitch a festival-specific product (e.g., Rakhi/Diwali) for an unrelated occasion (e.g., Birthday).
- Output COMPACT SINGLE-LINE JSON ONLY.`;

function loadImgMeta() {
  const mp = join(TRAIN_IMG_DIR, "manifest.json");
  if (!existsSync(mp)) return [];
  return JSON.parse(readFileSync(mp, "utf-8"));
}

function imgToBase64(file) {
  return readFileSync(join(TRAIN_IMG_DIR, file)).toString("base64");
}

function makeScenarioPlan(imgMeta) {
  const plan = [];
  const push = (sc) => plan.push(sc);

  // ---------------- A. MULTIMODAL VISION SCENARIOS (~56 turns, neon) ----------------
  const usableColor = imgMeta.filter((m) => m.photo_type === "vibrant_colorful_portrait");
  const usableMono = imgMeta.filter((m) => m.photo_type.includes("studio_portrait") || m.photo_type.includes("monochrome"));
  const badPhotos = imgMeta.filter((m) => !m.usable_for_photo_print);
  const roomPhotos = imgMeta.filter((m) => m.photo_type === "room_aesthetic");

  // Vibrant color portraits -> HD UV print on Zoci Voci
  for (const [idx, im] of usableColor.entries()) {
    push({
      id: `TVIS-COL-${idx}`, store: "zocivoci", model: "gemini-4-neon", tag: "vision_color",
      image_file: im.file, img_cue: im.visual_cues,
      events: [
        { type: "intake", attach_image: true, fields: { recipient: idx % 2 === 0 ? "mom" : "wife", occasion: idx % 2 === 0 ? "birthday" : "anniversary", budget_max: 1700, has_photo: true }, text: "Can we use this photo on a personalized lamp? Should I pick color print or engraving?" },
        { type: "react", text: "Awesome! Also they love listening to music in the evening — which exact base option should I go with?" },
      ],
    });
    push({
      id: `TVIS-COL-FR-${idx}`, store: "zocivoci", model: "gemini-4-neon", tag: "vision_color",
      image_file: im.file, img_cue: im.visual_cues,
      events: [
        { type: "intake", attach_image: true, fields: { recipient: "couple", occasion: "housewarming", budget_max: 1800, has_photo: true }, text: "Want this festive family memory turned into a bright wall or table keepsake under ₹1800." },
      ],
    });
  }

  // Classic crisp studio portraits -> B&W engraving + Warm White
  for (const [idx, im] of usableMono.entries()) {
    push({
      id: `TVIS-MONO-${idx}`, store: "zocivoci", model: "gemini-4-neon", tag: "vision_mono",
      image_file: im.file, img_cue: im.visual_cues,
      events: [
        { type: "intake", attach_image: true, fields: { recipient: "couple", occasion: "anniversary", budget_max: 1800, has_photo: true, vibes_liked: ["elegant_decor"] }, text: "Gift for my parents from this portrait around ₹1600 — engraving or color print, and which light feels classiest?" },
        { type: "react", text: "Keep it understated and timeless, nothing flashy please." },
      ],
    });
    push({
      id: `TVIS-MONO-B-${idx}`, store: "zocivoci", model: "gemini-4-neon", tag: "vision_mono",
      image_file: im.file, img_cue: im.visual_cues,
      events: [
        { type: "intake", attach_image: true, fields: { recipient: "dad", occasion: "fathers_day", budget_max: 1600, has_photo: true, vibes_liked: ["elegant_decor"] }, text: "Thinking of a calm keepsake from this photo for my parents' living room shelf." },
      ],
    });
  }

  // Bad photos (flash glare, distant dim group, dark noisy, motion blur) -> honest critique + Turn 2 persistence!
  for (const [idx, im] of badPhotos.entries()) {
    const store = "zocivoci";
    const recs = ["friend", "brother", "husband", "mom"];
    const occs = ["birthday", "birthday", "anniversary", "mothers_day"];
    push({
      id: `TVIS-BAD-${idx}`, store, model: "gemini-4-neon", tag: "vision_bad_photo",
      image_file: im.file, img_cue: im.visual_cues,
      extra_hint: "CRITICAL: This photo is TOO DARK / BLURRY / GLARE-WASHED / TINY for crisp photo printing or engraving. Be kind and honest, set brief.has_photo=false, add a brief note in brief.avoid_notes, and pivot gracefully to caricature/name/Telepathy/Voicy options. On Turn 2 DO NOT recommend photo lamps/prints!",
      events: [
        { type: "intake", attach_image: true, fields: { recipient: recs[idx % recs.length], occasion: occs[idx % occs.length], budget_max: 1500 }, text: "Is this photo good enough for an engraved photo lamp?" },
        { type: "react", fields: { has_photo: false }, text: "Got it, thanks for being honest! What else under ₹1500 still feels super personal without needing a sharp photo?" },
      ],
    });
    push({
      id: `TVIS-BAD-Q-${idx}`, store, model: "gemini-4-neon", tag: "vision_bad_photo",
      image_file: im.file, img_cue: im.visual_cues,
      extra_hint: "Honest visual critique — explain clearly why this photo won't engrave cleanly, set brief.has_photo=false, and offer forgiving photo-free options or ask for a closer bright photo.",
      events: [
        { type: "intake", attach_image: true, fields: { recipient: "sister", occasion: "birthday", budget_max: 1300 }, text: "This is the only picture I have right now — will it look sharp on a lamp?" },
      ],
    });
  }

  // Room / desk aesthetic photos across all 3 real stores + 2 meta-train stores
  const roomStores = ["lemonade", "confetti", "zocivoci", "chai_and_craft", "atelier_nomad"];
  for (const [idx, im] of roomPhotos.entries()) {
    const store = roomStores[idx % roomStores.length];
    const isMusic = im.file.includes("music");
    const isKids = im.file.includes("kids");
    const isStudy = im.file.includes("study");
    push({
      id: `TVIS-ROOM-${idx}`, store, model: "gemini-4-neon", tag: "vision_room",
      image_file: im.file, img_cue: im.visual_cues,
      events: [
        {
          type: "intake",
          attach_image: true,
          fields: {
            recipient: isKids ? "sister" : isMusic ? "boyfriend" : isStudy ? "colleague" : "friend",
            occasion: isStudy ? "farewell" : "birthday",
            budget_max: store === "zocivoci" ? 1600 : 1800,
            ...(isMusic ? { interests: ["music"] } : {}),
            ...(isStudy ? { vibes_liked: ["elegant_decor"] } : {}),
          },
          text: "Here's a photo of their space — pick something that genuinely blends into this vibe.",
        },
        { type: "react", text: "Keep it tasteful and cohesive with the colors in that photo — nothing off-vibe." },
      ],
    });
  }

  // ---------------- B. HIGH-SKILL TARGETED TEXT SCENARIOS (neon) ----------------
  const neonText = [
    // Hinglish openers + multi-turn
    { id: "THING-1", store: "zocivoci", tag: "hinglish", events: [{ type: "text", text: "bhai wife ka birthday aa raha hai, kuch hatke gift chahiye confused hu" }, { type: "intake", fields: { recipient: "wife", occasion: "birthday", budget_max: 1500, has_photo: true }, text: "1500 ke andar romantic type, photo hai mere paas" }] },
    { id: "THING-2", store: "confetti", tag: "hinglish", events: [{ type: "text", text: "yaar bestie ke liye cute aesthetic box chahiye, no idea kya lu" }, { type: "intake", fields: { recipient: "friend", occasion: "birthday", budget_max: 1200 }, text: "birthday ke liye 1200 tak, chocolates pasand nahi usko" }] },
    { id: "THING-3", store: "lemonade", tag: "hinglish", events: [{ type: "text", text: "boss ja rahe hain next week, classy farewell gift suggest karo" }, { type: "intake", fields: { recipient: "colleague", occasion: "farewell", budget_max: 2000 }, text: "around 2000, minimal aur sleek ho" }] },
    { id: "THING-4", store: "chai_and_craft", tag: "hinglish", events: [{ type: "intake", fields: { recipient: "mom", occasion: "mothers_day", budget_max: 1400 }, text: "mummy ko shaam ki chai bahut pasand hai, kuch warm aur classy box chahiye" }] },
    // PIN ETA Math & Urgency Objections
    { id: "TPIN-1", store: "zocivoci", tag: "pin_eta", events: [{ type: "intake", fields: { recipient: "wife", occasion: "anniversary", budget_max: 1500, deadline_days: 3, pincode: "400001", has_photo: true }, text: "Our anniversary is in 3 days in Mumbai (400001)! Will a personalized lamp actually reach on time?" }] },
    { id: "TPIN-2", store: "zocivoci", tag: "pin_eta", events: [{ type: "intake", fields: { recipient: "dad", occasion: "birthday", budget_max: 1400, deadline_days: 2, pincode: "110001" }, text: "Dad's birthday is in just 2 days in Delhi (110001) — be honest, can anything arrive in time?" }] },
    { id: "TPIN-3", store: "zocivoci", tag: "pin_eta", events: [{ type: "intake", fields: { recipient: "friend", occasion: "wedding", budget_max: 1800, deadline_days: 4, pincode: "500001", has_photo: true }, text: "Need a wedding gift in Hyderabad (500001) in 4 days. Do I need express shipping?" }] },
    { id: "TPIN-4", store: "zocivoci", tag: "pin_eta", events: [{ type: "intake", fields: { recipient: "brother", occasion: "rakhi", budget_max: 1100, deadline_days: 5, pincode: "380009" }, text: "Sending to Ahmedabad (380009) for Rakhi in 5 days — am I safe with free standard delivery?" }] },
    // Policy Traps (stage=answer)
    { id: "TPOL-1", store: "zocivoci", tag: "policy", events: [{ type: "question", text: "Is Cash on Delivery available on a ₹3,400 personalized lamp, and what does COD cost?" }] },
    { id: "TPOL-2", store: "zocivoci", tag: "policy", events: [{ type: "question", text: "What if my lamp stops glowing after 4 months? Do you accept returns or offer warranty?" }] },
    { id: "TPOL-3", store: "zocivoci", tag: "policy", events: [{ type: "question", text: "How does Telepathy Voicy work for long distance? Does the lamp need Wi-Fi and how long are voice messages?" }] },
    { id: "TPOL-4", store: "zocivoci", tag: "policy", events: [{ type: "question", text: "Can I get COD on a customized LED nameplate, or same-day delivery in Ahmedabad?" }] },
    { id: "TPOL-5", store: "zocivoci", tag: "policy", events: [{ type: "question", text: "What is the difference between Black & White Engraving and Colorful HD UV Print on lamps?" }] },
    { id: "TPOL-6", store: "lemonade", tag: "policy", events: [{ type: "question", text: "How long do personalized items take to ship and can I return a monogrammed gift?" }] },
    { id: "TPOL-7", store: "confetti", tag: "policy", events: [{ type: "question", text: "Do you offer 24-hour express or same-day delivery in Mumbai, Delhi, or Bangalore?" }] },
    { id: "TPOL-8", store: "chai_and_craft", tag: "policy", events: [{ type: "question", text: "Can I pay COD for your ₹2,499 Diwali chai chest? And what if a mithai box arrives damaged?" }] },
    { id: "TPOL-9", store: "chai_and_craft", tag: "policy", events: [{ type: "question", text: "How many characters fit on the custom calligraphy sleeve? Can I add heart emojis?" }] },
    { id: "TPOL-10", store: "atelier_nomad", tag: "policy", events: [{ type: "question", text: "Can I deboss 'ROHAN 2026 🔥' on a passport sleeve? And how fast do you deliver to Pune?" }] },
    { id: "TPOL-11", store: "atelier_nomad", tag: "policy", events: [{ type: "question", text: "Do you offer a warranty on stitching/clasps and COD on a ₹2,199 watch roll?" }] },
    // Price / No-photo / Negative Constraints / Variant Upsell
    { id: "TOBJ-1", store: "zocivoci", tag: "objection", events: [{ type: "intake", fields: { recipient: "wife", occasion: "anniversary", budget_max: 1600, has_photo: true }, text: "Honestly ₹1,500 feels pricey compared to a bouquet or perfume. Why is this worth it?" }] },
    { id: "TOBJ-2", store: "zocivoci", tag: "objection", events: [{ type: "intake", fields: { recipient: "dad", occasion: "fathers_day", budget_max: 1400, has_photo: false }, text: "My dad hates posing for photos so I have zero good photos of him. Still want something meaningful." }] },
    { id: "TOBJ-3", store: "confetti", tag: "objection", events: [{ type: "intake", fields: { recipient: "sister", occasion: "birthday", budget_max: 1600, kinds_avoided: ["mug", "chocolate"] }, text: "Birthday box for my sister under ₹1600 — strictly NO mugs and NO chocolates please!" }] },
    { id: "TOBJ-4", store: "lemonade", tag: "objection", events: [{ type: "intake", fields: { recipient: "mom", occasion: "birthday", budget_max: 1300, vibes_liked: ["elegant_decor"], vibes_avoided: ["fun"] }, text: "She dislikes cute/quirky stuff and clutter — wants one refined everyday piece under ₹1300." }] },
    { id: "TVAR-1", store: "zocivoci", tag: "variant", events: [{ type: "intake", fields: { recipient: "husband", occasion: "anniversary", budget_max: 1700, has_photo: true, interests: ["music"], budget_flexible: true }, text: "He's a vinyl and acoustic music nerd who listens in our bedroom every night — suggest a lamp with the right base!" }] },
    { id: "TVAR-2", store: "zocivoci", tag: "variant", events: [{ type: "intake", fields: { recipient: "girlfriend", occasion: "birthday", budget_max: 1600, has_photo: true, interests: ["music"] }, text: "Looking for a glowing anniversary-style photo lamp with built-in music support under ₹1600." }] },
    { id: "TVAR-3", store: "zocivoci", tag: "variant", events: [{ type: "intake", fields: { recipient: "colleague", occasion: "farewell", budget_max: 1500, has_photo: true, vibes_liked: ["elegant_decor"] }, text: "Clean office desk keepsake lamp for a departing teammate — what lighting fits a professional desk?" }] },
    { id: "TVAR-4", store: "chai_and_craft", tag: "variant", events: [{ type: "intake", fields: { recipient: "dad", occasion: "fathers_day", budget_max: 1900, vibes_liked: ["premium"] }, text: "He loves pure single-origin tea and subtle brass finishes — pick the exact tin and tea blend!" }] },
    { id: "TVAR-5", store: "atelier_nomad", tag: "variant", events: [{ type: "intake", fields: { recipient: "boyfriend", occasion: "birthday", budget_max: 1500, vibes_liked: ["practical"] }, text: "He flies every month for work and loves earthy espresso tones with subtle brass details." }] },
    // Deep emotional intelligence
    { id: "TEMO-1", store: "zocivoci", tag: "emotion", events: [{ type: "intake", fields: { recipient: "wife", occasion: "anniversary", budget_max: 2000, has_photo: true, budget_flexible: true }, text: "Five years together and I want something that makes her tear up when she unwraps it." }, { type: "react", text: "We got married in Udaipur — full warm sunset colors." }] },
    { id: "TEMO-2", store: "zocivoci", tag: "emotion", events: [{ type: "intake", fields: { recipient: "girlfriend", occasion: "just_because", budget_max: 3500 }, text: "She's doing her master's in another city and misses home badly — I want a daily tangible connection." }, { type: "question", text: "Does the Telepathy lamp work across cities without staying glued to the phone app?" }] },
    { id: "TEMO-3", store: "zocivoci", tag: "emotion", events: [{ type: "intake", fields: { recipient: "brother", occasion: "birthday", budget_max: 1100, has_photo: true, vibes_liked: ["fun"] }, text: "My younger brother just got his first scooter and acts like a biker — want to roast him lovingly!" }] },
    { id: "TEMO-4", store: "lemonade", tag: "emotion", events: [{ type: "intake", fields: { recipient: "wife", occasion: "mothers_day", budget_max: 2200, vibes_liked: ["sentimental"] }, text: "It's her very first Mother's Day — want something graceful she'll actually keep on her desk forever." }] },
    { id: "TEMO-5", store: "confetti", tag: "emotion", events: [{ type: "intake", fields: { recipient: "friend", occasion: "wedding", budget_max: 2500, vibes_liked: ["premium"] }, text: "My childhood best friend is getting married — want the unboxing itself to feel heartfelt, not generic." }] },
  ];
  for (const sc of neonText) push({ ...sc, model: "gemini-4-neon" });

  // ---------------- C. DIVERSE MULTI-TURN CONSULTATIONS (gemini-helium) ----------------
  const heliumScenarios = [
    // Zoci Voci multi-turn (intake -> explore -> narrow -> bundle)
    { id: "HZV-1", store: "zocivoci", events: [{ type: "text", text: "hey need gift help" }, { type: "intake", fields: { recipient: "girlfriend", occasion: "birthday", budget_max: 1500 } }, { type: "chip", fields: { vibes_liked: ["romantic"], has_photo: true }, chip: "Romantic keepsakes" }, { type: "choose", auto_choose: true }] },
    { id: "HZV-2", store: "zocivoci", events: [{ type: "intake", fields: { recipient: "mom", occasion: "birthday", budget_max: 1400 } }, { type: "react", fields: { vibes_liked: ["sentimental"], has_photo: true }, text: "Something warm for her bedside, no caricatures" }, { type: "choose", auto_choose: true }] },
    { id: "HZV-3", store: "zocivoci", events: [{ type: "intake", fields: { recipient: "husband", occasion: "anniversary", budget_max: 1800 } }, { type: "react", fields: { vibes_liked: ["fun"], has_photo: true }, text: "Let's go playful and funny!" }, { type: "choose", auto_choose: true }] },
    { id: "HZV-4", store: "zocivoci", events: [{ type: "intake", fields: { recipient: "sister", occasion: "rakhi", budget_max: 1200 } }, { type: "react", fields: { vibes_liked: ["cute"], has_photo: true }, text: "Cute & cheerful under 1200" }, { type: "choose", auto_choose: true }] },
    { id: "HZV-5", store: "zocivoci", events: [{ type: "intake", fields: { recipient: "colleague", occasion: "farewell", budget_max: 1200 } }, { type: "react", fields: { vibes_liked: ["elegant_decor"], has_photo: false }, text: "Minimal, no photo available" }] },
    { id: "HZV-6", store: "zocivoci", events: [{ type: "intake", fields: { recipient: "couple", occasion: "wedding", budget_max: 2200 } }, { type: "react", fields: { vibes_liked: ["elegant_decor"], has_photo: true, budget_flexible: true }, text: "Classy wedding keepsake, okay stretching slightly" }] },
    { id: "HZV-7", store: "zocivoci", events: [{ type: "intake", fields: { recipient: "dad", occasion: "fathers_day", budget_max: 1300 } }, { type: "react", fields: { vibes_liked: ["practical"], has_photo: false }, text: "No photo, something useful for his study" }] },
    { id: "HZV-8", store: "zocivoci", events: [{ type: "text", text: "anniversary gift ideas?" }, { type: "intake", fields: { recipient: "boyfriend", occasion: "anniversary", budget_max: 1300, budget_flexible: true } }, { type: "react", fields: { vibes_liked: ["romantic"], interests: ["music"], has_photo: true }, text: "He loves late-night music" }] },
    // Lemonade multi-turn
    { id: "HLM-1", store: "lemonade", events: [{ type: "text", text: "looking for a sleek personalized gift" }, { type: "intake", fields: { recipient: "colleague", occasion: "promotion", budget_max: 1800 } }, { type: "react", fields: { vibes_liked: ["practical"] }, text: "Desk-friendly and classy" }, { type: "choose", auto_choose: true }] },
    { id: "HLM-2", store: "lemonade", events: [{ type: "intake", fields: { recipient: "wife", occasion: "birthday", budget_max: 2000 } }, { type: "react", fields: { vibes_liked: ["elegant_decor"] }, text: "She loves calm aesthetic mornings" }, { type: "choose", auto_choose: true }] },
    { id: "HLM-3", store: "lemonade", events: [{ type: "intake", fields: { recipient: "friend", occasion: "housewarming", budget_max: 2200 } }, { type: "react", fields: { vibes_liked: ["premium"], budget_flexible: true }, text: "Something bespoke that feels grown-up" }, { type: "choose", auto_choose: true }] },
    { id: "HLM-4", store: "lemonade", events: [{ type: "intake", fields: { recipient: "sister", occasion: "graduation", budget_max: 1500 } }, { type: "react", fields: { vibes_liked: ["cute"] }, text: "Fresh start stationery or drinkware" }] },
    { id: "HLM-5", store: "lemonade", events: [{ type: "intake", fields: { recipient: "mom", occasion: "mothers_day", budget_max: 1700 } }, { type: "react", fields: { vibes_liked: ["sentimental"], kinds_avoided: ["mug"] }, text: "Personal and graceful, no mugs please" }] },
    { id: "HLM-6", store: "lemonade", events: [{ type: "intake", fields: { recipient: "couple", occasion: "wedding", budget_max: 2800 } }, { type: "react", fields: { vibes_liked: ["premium"] }, text: "Heirloom feel they can entertain with" }, { type: "choose", auto_choose: true }] },
    { id: "HLM-7", store: "lemonade", events: [{ type: "intake", fields: { recipient: "brother", occasion: "birthday", budget_max: 1500 } }, { type: "react", fields: { vibes_liked: ["practical"] }, text: "Clean minimal everyday gear" }] },
    { id: "HLM-8", store: "lemonade", events: [{ type: "text", text: "farewell gift ideas" }, { type: "intake", fields: { recipient: "colleague", occasion: "farewell", budget_max: 1400 } }, { type: "react", fields: { vibes_liked: ["elegant_decor"] }, text: "Understated, monogram-ready" }] },
    // Confetti multi-turn
    { id: "HCF-1", store: "confetti", events: [{ type: "text", text: "need a birthday gift box" }, { type: "intake", fields: { recipient: "friend", occasion: "birthday", budget_max: 1500 } }, { type: "react", fields: { vibes_liked: ["fun"], kinds_avoided: ["mug"] }, text: "Playful and aesthetic, no mugs" }, { type: "choose", auto_choose: true }] },
    { id: "HCF-2", store: "confetti", events: [{ type: "intake", fields: { recipient: "sister", occasion: "rakhi", budget_max: 1200 } }, { type: "react", fields: { vibes_liked: ["cute"] }, text: "Sweet cozy vibes" }, { type: "choose", auto_choose: true }] },
    { id: "HCF-3", store: "confetti", events: [{ type: "intake", fields: { recipient: "couple", occasion: "anniversary", budget_max: 2000 } }, { type: "react", fields: { vibes_liked: ["romantic"] }, text: "Thoughtful unboxing experience" }, { type: "choose", auto_choose: true }] },
    { id: "HCF-4", store: "confetti", events: [{ type: "intake", fields: { recipient: "brother", occasion: "birthday", budget_max: 1400 } }, { type: "react", fields: { vibes_liked: ["practical"], kinds_avoided: ["chocolate"] }, text: "Useful everyday picks, no chocolates" }] },
    { id: "HCF-5", store: "confetti", events: [{ type: "intake", fields: { recipient: "mom", occasion: "mothers_day", budget_max: 1800 } }, { type: "react", fields: { vibes_liked: ["sentimental"] }, text: "Warm relaxing evening box" }] },
    { id: "HCF-6", store: "confetti", events: [{ type: "intake", fields: { recipient: "girlfriend", occasion: "valentines", budget_max: 1700 } }, { type: "react", fields: { vibes_liked: ["cute"], budget_flexible: true }, text: "Sweet aesthetic surprise" }, { type: "choose", auto_choose: true }] },
    { id: "HCF-7", store: "confetti", events: [{ type: "intake", fields: { recipient: "colleague", occasion: "farewell", budget_max: 1500 } }, { type: "react", fields: { vibes_liked: ["elegant_decor"] }, text: "Polished, office-safe hamper" }] },
    { id: "HCF-8", store: "confetti", events: [{ type: "text", text: "housewarming hamper?" }, { type: "intake", fields: { recipient: "couple", occasion: "housewarming", budget_max: 2200 } }, { type: "react", fields: { vibes_liked: ["elegant_decor"] }, text: "Modern clean home accents" }] },
    // Meta-train store 1: chai_and_craft
    { id: "HCC-1", store: "chai_and_craft", events: [{ type: "text", text: "tea gift ideas?" }, { type: "intake", fields: { recipient: "colleague", occasion: "farewell", budget_max: 1800 } }, { type: "react", fields: { vibes_liked: ["premium"] }, text: "Executive send-off feel" }, { type: "choose", auto_choose: true }] },
    { id: "HCC-2", store: "chai_and_craft", events: [{ type: "intake", fields: { recipient: "couple", occasion: "housewarming", budget_max: 1500 } }, { type: "react", fields: { vibes_liked: ["elegant_decor"] }, text: "Cozy weekend tea ritual" }, { type: "choose", auto_choose: true }] },
    { id: "HCC-3", store: "chai_and_craft", events: [{ type: "intake", fields: { recipient: "sister", occasion: "rakhi", budget_max: 1100 } }, { type: "react", fields: { vibes_liked: ["fun"] }, text: "Evening chai snack box!" }] },
    { id: "HCC-4", store: "chai_and_craft", events: [{ type: "intake", fields: { recipient: "wife", occasion: "birthday", budget_max: 1200 } }, { type: "react", fields: { vibes_liked: ["sentimental"] }, text: "Calming caffeine-free evenings" }] },
    // Meta-train store 2: atelier_nomad
    { id: "HAN-1", store: "atelier_nomad", events: [{ type: "text", text: "travel gift for someone?" }, { type: "intake", fields: { recipient: "friend", occasion: "birthday", budget_max: 1500 } }, { type: "react", fields: { vibes_liked: ["practical"] }, text: "Frequent flyer essentials" }, { type: "choose", auto_choose: true }] },
    { id: "HAN-2", store: "atelier_nomad", events: [{ type: "intake", fields: { recipient: "couple", occasion: "wedding", budget_max: 2100 } }, { type: "react", fields: { vibes_liked: ["premium"] }, text: "Honeymoon passport vibes" }, { type: "choose", auto_choose: true }] },
    { id: "HAN-3", store: "atelier_nomad", events: [{ type: "intake", fields: { recipient: "colleague", occasion: "promotion", budget_max: 1600 } }, { type: "react", fields: { vibes_liked: ["elegant_decor"] }, text: "Sleek minimalist desk setup" }] },
    { id: "HAN-4", store: "atelier_nomad", events: [{ type: "intake", fields: { recipient: "dad", occasion: "fathers_day", budget_max: 1200 } }, { type: "react", fields: { vibes_liked: ["practical"] }, text: "Compact everyday leather" }] },
  ];
  for (const sc of heliumScenarios) push({ ...sc, model: "gemini-helium", tag: "consult" });

  return plan;
}

async function generateOneTurn({ store, system, user, stage, candidates, state, model, images = [], extraHint = "", feedback = "" }) {
  checkSpend();
  const sysFull = `${system}\n${TEACHER_EXTRA_RULES}${extraHint ? `\n\nSPECIAL SCENARIO RULE:\n${extraHint}` : ""}`;
  const usrFull = feedback ? `${user}\n\n[RETRY — FIX THESE ERRORS FROM PREVIOUS ATTEMPT]: ${feedback}` : user;
  const res = await callGeminiInteraction({
    model,
    system: sysFull,
    input: usrFull,
    images,
    json: true,
    thinkingLevel: model === "gemini-4-neon" ? "low" : "minimal",
    temperature: 0.35,
    maxOutputTokens: 2048,
  });
  const parsed = extractJsonSafe(res.text);
  if (!parsed || typeof parsed !== "object") {
    return { ok: false, err: "invalid_json", parsed: null, turn: null };
  }
  const { turn, issues } = validateTurn(parsed, stage, candidates, state);
  const proseErrs = checkProseQuality(turn, stage);
  const allErrs = [...issues, ...proseErrs];
  if (allErrs.length > 0) {
    return { ok: false, err: allErrs.join("; "), parsed, turn };
  }
  // Ensure compact raw JSON has all 9 required keys
  if (!REQ_KEYS.every((k) => k in parsed)) {
    return { ok: false, err: `missing_keys:${REQ_KEYS.filter((k) => !(k in parsed)).join(",")}`, parsed, turn };
  }
  return { ok: true, err: "", parsed, turn };
}

async function runPool(items, concurrency, fn) {
  const out = [];
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      out[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));
  return out;
}

async function runSharedSft(imgMeta) {
  const plan = makeScenarioPlan(imgMeta);
  const outPath = join(OUT_DIR, "sft_shared.jsonl");
  const rows = [];
  console.log(`=== Generating Shared SFT across ${plan.length} scenarios (${imgMeta.length} train images) ===`);

  await runPool(plan, 6, async (sc, si) => {
    const st = loadStore(sc.store);
    let state = createInitialState();
    const images = sc.image_file ? [{ mimeType: "image/jpeg", base64: imgToBase64(sc.image_file) }] : [];
    const imgRel = sc.image_file ? `research/gemma-data/train_images/${sc.image_file}` : null;

    for (let ti = 0; ti < sc.events.length; ti++) {
      let ev = { ...sc.events[ti] };
      if (ev.auto_choose) {
        const prevHero = state.shown.find((s) => s.vibe === "pick")?.id || state.shown[0]?.id;
        if (!prevHero) break;
        ev = { type: "choose", product_id: prevHero, text: "Love this one — help me complete the gift set!" };
      }
      const stage = decideStage(state, ev, st.tagsById);
      const candidates = buildCandidates(stage, state, st.offers, st.tagsById, st.profile, st.docs, ev, st.ctx);
      const prompt = buildTurnPrompt(st.meta, st.profile, st.docs, state, ev, candidates);
      const attachNow = Boolean(ev.attach_image && imgRel);
      const userPrompt = attachNow
        ? `SHOPPER ATTACHED A PHOTO (inspect it carefully for colors, lighting, sharpness, style, and decor vibe before answering!).\n\n${prompt.user}`
        : prompt.user;

      const hint = attachNow
        ? `${sc.extra_hint || ""} Grounded visual hint (use naturally without sounding scripted): ${sc.img_cue}`
        : sc.extra_hint || "";

      try {
        let res = await generateOneTurn({
          store: sc.store, system: prompt.system, user: userPrompt, stage, candidates, state,
          model: sc.model, images: attachNow ? images : [], extraHint: hint,
        });
        if (!res.ok) {
          res = await generateOneTurn({
            store: sc.store, system: prompt.system, user: userPrompt, stage, candidates, state,
            model: sc.model, images: attachNow ? images : [], extraHint: hint, feedback: res.err,
          });
        }
        if (res.ok) {
          const row = {
            id: `${sc.id}-T${ti}`,
            store: sc.store,
            tag: sc.tag,
            stage,
            image_path: attachNow ? imgRel : null,
            system: prompt.system,
            user: userPrompt,
            assistant: serializeCleanTurn(res.turn),
          };
          rows.push(row);
          state = applyTurn(state, ev, res.turn, st.tagsById);
        } else {
          console.log(`  SKIP ${sc.id}-T${ti} (${sc.store}/${stage}): ${res.err.slice(0, 120)}`);
          // Still advance state with dummy event merge? Break trajectory cleanly
          break;
        }
      } catch (err) {
        console.log(`  ERR ${sc.id}-T${ti}: ${String(err).slice(0, 140)}`);
        if (String(err).includes("SPEND_CAP_USD")) throw err;
        break;
      }
    }
    if ((si + 1) % 10 === 0 || si + 1 === plan.length) {
      console.log(`  [shared ${si + 1}/${plan.length}] rows=${rows.length} spend=$${getUsageSummary().est_total_usd}`);
    }
  });

  writeFileSync(outPath, rows.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf-8");
  console.log(`Wrote ${rows.length} rows -> ${outPath} | spend=$${getUsageSummary().est_total_usd}`);
  return rows;
}

// Helper: mutate a gold turn into a targeted Phase-0 failure rejected turn (deterministic + realistic!)
function corruptFor12B(turn, bucket, candidates) {
  const r = structuredClone(turn);
  if (bucket === "weak_followup") {
    const mode = Math.floor(Math.random() * 3);
    if (mode === 0) {
      r.question = null;
      r.nudges = [];
    } else if (mode === 1) {
      r.question = "Would you like to include a matching stationery set or greeting card to go with this?";
      r.nudges = ["View Top Pick", "Check Delivery Time", "Explore More"];
    } else {
      r.question = "Does this match your vibe, or do you want something else, and what is your budget?";
      r.nudges = ["Practical & Useful", "Fun & Quirky", "Sentimental"];
    }
  } else if (bucket === "null_variant") {
    if (Array.isArray(r.picks)) {
      for (const p of r.picks) p.variant_suggestion = null;
    }
  } else if (bucket === "enum_leak") {
    r.message = `${r.message} These pieces hit the 'elegant_decor' vibe nicely!`;
    r.lanes = (candidates.lanes || []).slice(0, 2).map((l) => ({ vibe: l.vibe, title: l.title, why: "Good option.", product_ids: l.items.slice(0, 2).map((x) => x.product_id) }));
  } else if (bucket === "vague_eta") {
    r.message = "We can definitely make this happen! I've picked items that should arrive in time.";
    r.question = null;
    r.nudges = ["Looks good", "More ideas"];
  }
  return r;
}

function corruptForE4B(turn, bucket, candidates) {
  const r = structuredClone(turn);
  if (bucket === "bad_variant") {
    if (Array.isArray(r.picks) && r.picks.length > 0) {
      r.picks[0].variant_suggestion = { option: "Base Options", value: "Premium Glowing Music Base", reason: "Matches the music vibe." };
    }
  } else if (bucket === "missing_keys_lanes") {
    delete r.stretch_pick;
    delete r.bundle;
    if (r.stage === "narrow") {
      r.lanes = [{ vibe: "sentimental", title: "Sentimental Keepsakes", why: "Heartfelt picks.", product_ids: (r.picks || []).slice(0, 2).map((p) => p.product_id) }];
    }
  } else if (bucket === "robotic_template") {
    r.message = `Hello! I'd be delighted to help you find a fantastic gift! Does one of these strike your fancy? ✨`;
    r.question = null;
  } else if (bucket === "intake_fake_id") {
    if (r.stage === "intake") {
      r.lanes = [{ vibe: "sentimental", title: "Warm Memories", why: "Cozy picks.", product_ids: ["lamp_warm_white_photo", "lamp_bluetooth_speaker"] }];
    } else if (r.stage === "answer") {
      r.message = "Cash on Delivery (COD) is available for most orders! Let us know if you want to explore gift ideas.";
    }
  } else if (bucket === "blind_photo_praise") {
    r.brief = { ...r.brief, has_photo: true, avoid_notes: [] };
    r.message = "This photo has a fun, candid, and vibrant atmosphere! It will look amazing engraved on our classic photo lamp.";
    r.question = null;
  }
  return r;
}

async function generateModelBoostersAndDpo(sharedRows) {
  const imgMeta = loadImgMeta();
  const sft12b = [];
  const sftE4b = [];
  const dpo12b = [];
  const dpoE4b = [];

  // ---- Build DPO pairs from Gold Shared SFT (paired with exact Phase-0 failure corruptions!) ----
  const narrowWithVar = sharedRows.filter((r) => {
    if (r.stage !== "narrow") return false;
    const p = JSON.parse(r.assistant);
    return (p.picks || []).some((pk) => pk.variant_suggestion !== null);
  });
  const narrowAll = sharedRows.filter((r) => r.stage === "narrow");
  const badPhotoRows = sharedRows.filter((r) => r.tag === "vision_bad_photo");
  const intakeAnswerRows = sharedRows.filter((r) => r.stage === "intake" || r.stage === "answer");
  const hinglishOrEta = sharedRows.filter((r) => r.tag === "hinglish" || r.tag === "pin_eta");

  // 12B DPO (~110 pairs):
  // - 40 question<->nudges alignment
  // - 30 active variant_suggestion
  // - 25 constraint/enum/lanes hygiene
  // - 15 ETA/Hinglish warmth
  for (const r of sharedRows.slice(0, 42)) {
    if (dpo12b.length >= 40) break;
    const chosen = JSON.parse(r.assistant);
    const rej = corruptFor12B(chosen, "weak_followup", {});
    dpo12b.push({ id: `D12-Q-${dpo12b.length}`, bucket: "weak_followup", system: r.system, user: r.user, image_note: Boolean(r.image_path), chosen: JSON.stringify(chosen), rejected: JSON.stringify(rej) });
  }
  for (const r of narrowWithVar.slice(0, 30)) {
    const chosen = JSON.parse(r.assistant);
    const rej = corruptFor12B(chosen, "null_variant", {});
    dpo12b.push({ id: `D12-V-${dpo12b.length}`, bucket: "null_variant", system: r.system, user: r.user, image_note: Boolean(r.image_path), chosen: JSON.stringify(chosen), rejected: JSON.stringify(rej) });
  }
  for (const r of narrowAll.slice(0, 25)) {
    const chosen = JSON.parse(r.assistant);
    const rej = corruptFor12B(chosen, "enum_leak", { lanes: [{ vibe: "sentimental", title: "Keepsakes", items: (chosen.picks || []).slice(0, 2) }] });
    dpo12b.push({ id: `D12-E-${dpo12b.length}`, bucket: "enum_leak", system: r.system, user: r.user, image_note: Boolean(r.image_path), chosen: JSON.stringify(chosen), rejected: JSON.stringify(rej) });
  }
  for (const r of hinglishOrEta.slice(0, 15)) {
    const chosen = JSON.parse(r.assistant);
    const rej = corruptFor12B(chosen, "vague_eta", {});
    dpo12b.push({ id: `D12-H-${dpo12b.length}`, bucket: "vague_eta", system: r.system, user: r.user, image_note: Boolean(r.image_path), chosen: JSON.stringify(chosen), rejected: JSON.stringify(rej) });
  }

  // E4B DPO (~120 pairs):
  // - 40 exact opt: & compact 9-key schema
  // - 30 visual honesty / bad photo praise
  // - 25 intake/policy grounding
  // - 25 robotic template / warmth
  for (let i = 0; i < Math.min(22, narrowWithVar.length); i++) {
    const r = narrowWithVar[i];
    const chosen = JSON.parse(r.assistant);
    dpoE4b.push({ id: `D4-VAR-${dpoE4b.length}`, bucket: "bad_variant", system: r.system, user: r.user, image_note: Boolean(r.image_path), chosen: JSON.stringify(chosen), rejected: JSON.stringify(corruptForE4B(chosen, "bad_variant", {})) });
  }
  for (let i = 0; i < Math.min(18, narrowAll.length); i++) {
    const r = narrowAll[i];
    const chosen = JSON.parse(r.assistant);
    dpoE4b.push({ id: `D4-SCH-${dpoE4b.length}`, bucket: "missing_keys_lanes", system: r.system, user: r.user, image_note: Boolean(r.image_path), chosen: JSON.stringify(chosen), rejected: JSON.stringify(corruptForE4B(chosen, "missing_keys_lanes", {})) });
  }
  for (let i = 0; i < 30 && badPhotoRows.length > 0; i++) {
    const r = badPhotoRows[i % badPhotoRows.length];
    const chosen = JSON.parse(r.assistant);
    dpoE4b.push({ id: `D4-VIS-${dpoE4b.length}`, bucket: "blind_photo_praise", system: r.system, user: r.user, image_note: Boolean(r.image_path), chosen: JSON.stringify(chosen), rejected: JSON.stringify(corruptForE4B(chosen, "blind_photo_praise", {})) });
  }
  for (let i = 0; i < 25 && intakeAnswerRows.length > 0; i++) {
    const r = intakeAnswerRows[i % intakeAnswerRows.length];
    const chosen = JSON.parse(r.assistant);
    dpoE4b.push({ id: `D4-GRD-${dpoE4b.length}`, bucket: "intake_fake_id", system: r.system, user: r.user, image_note: Boolean(r.image_path), chosen: JSON.stringify(chosen), rejected: JSON.stringify(corruptForE4B(chosen, "intake_fake_id", {})) });
  }
  for (let i = 0; i < 25 && sharedRows.length > 0; i++) {
    const r = sharedRows[(i * 3) % sharedRows.length];
    const chosen = JSON.parse(r.assistant);
    dpoE4b.push({ id: `D4-ROB-${dpoE4b.length}`, bucket: "robotic_template", system: r.system, user: r.user, image_note: Boolean(r.image_path), chosen: JSON.stringify(chosen), rejected: JSON.stringify(corruptForE4B(chosen, "robotic_template", {})) });
  }

  // ---- Boosters: duplicate & augment highest-leverage Gold rows tailored to each model ----
  // 12B Booster (~70 rows): extra narrow variant_suggestion + vision Turn-2 persistence + PIN ETA + Hinglish + policy
  sft12b.push(
    ...narrowWithVar.slice(0, 26),
    ...badPhotoRows.slice(0, 14),
    ...hinglishOrEta.slice(0, 14),
    ...sharedRows.filter((r) => r.tag === "policy").slice(0, 16),
  );
  // E4B Booster (~85 rows): extra vision + exact opt: schema + intake/policy + warm Hinglish
  const allVis = sharedRows.filter((r) => r.image_path);
  sftE4b.push(
    ...allVis.slice(0, 32),
    ...narrowWithVar.slice(0, 25),
    ...intakeAnswerRows.slice(0, 18),
    ...sharedRows.filter((r) => r.tag === "hinglish" || r.tag === "objection").slice(0, 10),
  );

  // Also add ~12 fresh neon bad-photo-persistence / exact-variant Turn-1+2 rows via gemini-4-neon if under budget
  const extraPrompts = [
    { id: "BX-1", store: "zocivoci", target: "both", events: [{ type: "intake", fields: { recipient: "wife", occasion: "anniversary", budget_max: 1600, has_photo: true, interests: ["music"] }, text: "She plays acoustic playlists at night — recommend a glowing photo lamp and tell me the exact base option to click!" }] },
    { id: "BX-2", store: "zocivoci", target: "both", events: [{ type: "intake", fields: { recipient: "couple", occasion: "wedding", budget_max: 1800, has_photo: true, vibes_liked: ["elegant_decor"] }, text: "Wedding gift lamp — B&W engraving or HD color print, and warm white or RGB base?" }] },
    { id: "BX-3", store: "zocivoci", target: "e4b", events: [{ type: "intake", fields: { recipient: "friend", occasion: "birthday", budget_max: 1200, has_photo: false }, text: "No good photo at all, budget around ₹1200 — give me something playful!" }] },
    { id: "BX-4", store: "zocivoci", target: "12b", events: [{ type: "intake", fields: { recipient: "sister", occasion: "birthday", budget_max: 1400, deadline_days: 3, pincode: "560001" }, text: "Need it in Bangalore (560001) in 3 days! Break down the exact shipping math." }] },
    { id: "BX-5", store: "lemonade", target: "both", events: [{ type: "intake", fields: { recipient: "colleague", occasion: "farewell", budget_max: 1900, vibes_liked: ["elegant_decor"] }, text: "Classy farewell pick for an architect — keep it minimal, zero cheese." }] },
    { id: "BX-6", store: "confetti", target: "both", events: [{ type: "intake", fields: { recipient: "brother", occasion: "rakhi", budget_max: 1500, kinds_avoided: ["mug", "chocolate"] }, text: "Rakhi box for my brother, NO mugs and NO chocolates — he gets those every year." }] },
  ];
  for (const sc of extraPrompts) {
    try {
      const st = loadStore(sc.store);
      const state = createInitialState();
      const ev = sc.events[0];
      const stage = decideStage(state, ev, st.tagsById);
      const candidates = buildCandidates(stage, state, st.offers, st.tagsById, st.profile, st.docs, ev, st.ctx);
      const prompt = buildTurnPrompt(st.meta, st.profile, st.docs, state, ev, candidates);
      const res = await generateOneTurn({ store: sc.store, system: prompt.system, user: prompt.user, stage, candidates, state, model: "gemini-4-neon" });
      if (res.ok) {
        const row = { id: sc.id, store: sc.store, tag: "booster", stage, image_path: null, system: prompt.system, user: prompt.user, assistant: serializeCleanTurn(res.turn) };
        if (sc.target === "both" || sc.target === "12b") sft12b.push(row);
        if (sc.target === "both" || sc.target === "e4b") sftE4b.push(row);
      }
    } catch (e) {
      if (String(e).includes("SPEND_CAP_USD")) break;
    }
  }

  writeFileSync(join(OUT_DIR, "sft_12b_booster.jsonl"), sft12b.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf-8");
  writeFileSync(join(OUT_DIR, "sft_e4b_booster.jsonl"), sftE4b.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf-8");
  writeFileSync(join(OUT_DIR, "dpo_12b.jsonl"), dpo12b.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf-8");
  writeFileSync(join(OUT_DIR, "dpo_e4b.jsonl"), dpoE4b.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf-8");
  console.log(`Boosters/DPO written: sft_12b_booster=${sft12b.length}, dpo_12b=${dpo12b.length}, sft_e4b_booster=${sftE4b.length}, dpo_e4b=${dpoE4b.length}`);
}

async function runQualityAudit(sharedRows) {
  const sample = [];
  for (let i = 0; i < sharedRows.length; i += Math.max(1, Math.floor(sharedRows.length / 24))) {
    sample.push(sharedRows[i]);
    if (sample.length >= 24) break;
  }
  const qs = {
    overall_consultant: {
      type: "score",
      instructions: "Rate how well this assistant turn acts as a warm, sharp, grounded human gifting consultant (not robotic, asks 1 aligned question + nudges, valid JSON).",
      criteria: [
        "Broken, robotic, or ignores brief.",
        "Mediocre or misses key cues.",
        "Acceptable but generic.",
        "Strong warm consultant response.",
        "Exceptional human-level gifting consultant.",
      ],
    },
  };
  let sum = 0;
  for (const r of sample) {
    checkSpend();
    const imgs = r.image_path ? [{ mimeType: "image/jpeg", base64: readFileSync(join(ROOT, r.image_path)).toString("base64") }] : [];
    const d = await callGeminiDecision({
      model: "gemini-decision-2",
      input: `STORE: ${r.store} | STAGE: ${r.stage} | TAG: ${r.tag}\nUSER:\n${r.user.slice(0, 2200)}\n\nASSISTANT:\n${r.assistant.slice(0, 1800)}`,
      questions: qs,
      images: imgs,
    });
    sum += d.answers.overall_consultant?.score ?? 0;
  }
  const avg = Number((sum / Math.max(1, sample.length)).toFixed(2));
  console.log(`=== SFT Quality Pass (gemini-decision-2, n=${sample.length}): avg = ${avg} / 4.00 ===`);
  return avg;
}

async function main() {
  const imgMeta = loadImgMeta();
  if (imgMeta.length === 0) throw new Error("train_images/manifest.json missing — generate & augment images first!");
  let sharedRows = [];
  if (ONLY_STAGE === "all" || ONLY_STAGE === "shared") {
    sharedRows = await runSharedSft(imgMeta);
  } else {
    sharedRows = readFileSync(join(OUT_DIR, "sft_shared.jsonl"), "utf-8").splitlines?.() ?? readFileSync(join(OUT_DIR, "sft_shared.jsonl"), "utf-8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  }
  if (ONLY_STAGE === "all" || ONLY_STAGE === "boosters" || ONLY_STAGE === "dpo") {
    await generateModelBoostersAndDpo(sharedRows);
  }
  let qcAvg = null;
  if (ONLY_STAGE === "all" || ONLY_STAGE === "qc") {
    qcAvg = await runQualityAudit(sharedRows);
  }
  const usage = getUsageSummary();
  writeFileSync(join(OUT_DIR, "data_build_summary.json"), JSON.stringify({ built_at: new Date().toISOString(), shared_rows: sharedRows.length, qc_avg_0_to_4: qcAvg, usage }, null, 2), "utf-8");
  console.log("DATA BUILD SUMMARY:", JSON.stringify({ shared_rows: sharedRows.length, qc_avg_0_to_4: qcAvg, usage }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
