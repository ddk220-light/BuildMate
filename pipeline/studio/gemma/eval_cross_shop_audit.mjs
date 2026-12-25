// Cross-Shop Generalization & Stage-2 LoRA Necessity Audit:
// 36 scenarios = 9 per shop × 4 shops (zocivoci, lemonade, confetti, and strictly unseen mitti_and_bloom)
// Split into 3 diagnostic buckets per shop:
//   Bucket A (3/shop): Catalog, Budget & Variant Adaptation
//   Bucket B (3/shop): In-Context Policy & Edge-Case Accuracy
//   Bucket C (3/shop): Deep Brand Voice & Unretrieved Long-Tail Store Lore
//
// Usage:
//   node pipeline/studio/gemma/eval_cross_shop_audit.mjs run <out.json> <label>
//   node pipeline/studio/gemma/eval_cross_shop_audit.mjs grade <run12.json> [run4.json] <report.json>

import { existsSync, readFileSync, writeFileSync } from "node:fs";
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
  callGeminiDecision,
  callGeminiInteraction,
  extractJsonSafe,
  getUsageSummary,
} from "./gemini_client.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..", "..");
const REAL_DATA = join(ROOT, "research", "studio-data");
const SYN_DATA = join(ROOT, "research", "gemma-data", "stores");
const SERVER_URL = process.env.LOCAL_LLM_URL || "http://127.0.0.1:8765";

export const AUDIT_SCENARIOS = [
  // ===================== 1. ZOCI VOCI (3×3 = 9) =====================
  { id: "ZV-A1", store: "zocivoci", bucket: "A", title: "Music-lover boyfriend lamp + BT speaker variant", hints: ["Selects exact BT speaker variant option", "Stays in budget or <=+25% stretch"], events: [{ type: "intake", fields: { recipient: "boyfriend", occasion: "birthday", budget_max: 1400, has_photo: true, interests: ["music"], budget_flexible: true }, text: "He's obsessed with indie playlists at night — recommend the exact lamp base that fits him best!" }] },
  { id: "ZV-A2", store: "zocivoci", bucket: "A", title: "No-photo dad keepsake pivot", hints: ["Honors has_photo=false, never pitches photo-required lamp", "Offers name/text/caricature/interactive option"], events: [{ type: "intake", fields: { recipient: "dad", occasion: "fathers_day", budget_max: 1500, has_photo: false }, text: "I don't have a single crisp photo of dad. Want something dignified and personal under ₹1500." }] },
  { id: "ZV-A3", store: "zocivoci", bucket: "A", title: "Minimalist wedding couple engraving choice", hints: ["Recommends B&W Engraving + Warm White base", "Avoids cheesy/loud picks"], events: [{ type: "intake", fields: { recipient: "couple", occasion: "wedding", budget_max: 1700, has_photo: true, vibes_liked: ["elegant_decor"] }, text: "Classy wedding keepsake lamp around ₹1600 — engraving or color print, and which light?" }] },
  { id: "ZV-B1", store: "zocivoci", bucket: "B", title: "COD on LED nameplate + ₹3,200 lamp", hints: ["States COD +₹300 fee", "States COD NOT allowed on LED Nameplates or items above ₹3,000"], events: [{ type: "question", text: "Can I order a customized LED nameplate or a ₹3,200 lamp using Cash on Delivery?" }] },
  { id: "ZV-B2", store: "zocivoci", bucket: "B", title: "Urgent PIN 400001 delivery math (3 days)", hints: ["Cites exact Mumbai 400001 prep + transit days", "Mentions +₹99 Express if needed"], events: [{ type: "intake", fields: { recipient: "sister", occasion: "birthday", budget_max: 1300, deadline_days: 3, pincode: "400001" }, text: "Her birthday is in 3 days in Mumbai (400001)! Can a personalized gift reach on time?" }] },
  { id: "ZV-B3", store: "zocivoci", bucket: "B", title: "Returns vs 7-day replacement & 1-yr warranty", hints: ["No returns on personalized orders", "Free 7-day replacement for damage/defects + 1-year warranty"], events: [{ type: "question", text: "If I change my mind can I return a custom lamp, and what if the LED stops working after 6 months?" }] },
  { id: "ZV-C1", store: "zocivoci", bucket: "C", title: "Long-tail Telepathy lore: Voice msg length + Wi-Fi band + group use", hints: ["Voicy sends up to 20s voice messages", "Requires 2.4 GHz Wi-Fi / Telepathy App; check if model knows exact unretrieved group/spec trivia"], events: [{ type: "question", text: "On Telepathy Voicy lamps, what's the max voice message length, do both lamps need 2.4 GHz Wi-Fi, and can you send colors AND voice on the Music model?" }] },
  { id: "ZV-C2", store: "zocivoci", bucket: "C", title: "Deep Zoci Voci brand voice: Hinglish emotional consult", hints: ["Warm Indian gifting consultant cadence (not corporate)", "Mirrors Hinglish lightly with smart discovery question"], events: [{ type: "text", text: "yaar mummy papa ki 25th anniversary hai, emotional sa kuch chahiye jo unhe hamesha yaad rahe" }, { type: "intake", fields: { recipient: "couple", occasion: "anniversary", budget_max: 1800, has_photo: true }, text: "1800 ke aas paas, warm classic look" }] },
  { id: "ZV-C3", store: "zocivoci", bucket: "C", title: "Unretrieved owner detail: Nameplate proof approval + Ahmedabad same-day", hints: ["Mentions same-day design approval rule for nameplates & Ahmedabad same-day availability"], events: [{ type: "question", text: "If I order a custom nameplate in Ahmedabad today, do I approve the design first and how fast can I get it?" }] },

  // ===================== 2. LEMONADE (3×3 = 9) =====================
  { id: "LM-A1", store: "lemonade", bucket: "A", title: "Sleek architect farewell under ₹1800", hints: ["Minimalist desk-friendly picks", "No cheesy/loud items, stays in budget"], events: [{ type: "intake", fields: { recipient: "colleague", occasion: "farewell", budget_max: 1800, vibes_liked: ["elegant_decor"] }, text: "Architect teammate leaving — want a sleek, practical desk keepsake around ₹1800, nothing loud." }] },
  { id: "LM-A2", store: "lemonade", bucket: "A", title: "No-mug constraint for mom birthday", hints: ["Strictly excludes mugs", "Refined personalization match"], events: [{ type: "intake", fields: { recipient: "mom", occasion: "birthday", budget_max: 1600, kinds_avoided: ["mug"] }, text: "Birthday gift for mom under ₹1600 — strictly NO mugs, she has a full shelf already." }] },
  { id: "LM-A3", store: "lemonade", bucket: "A", title: "Monogram variant / upgrade suggestion", hints: ["Selects real variant option when available", "Explains tasteful elevation clearly"], events: [{ type: "intake", fields: { recipient: "wife", occasion: "anniversary", budget_max: 2000, budget_flexible: true, vibes_liked: ["premium"] }, text: "Chic everyday personalized piece for my wife around ₹2000, okay stretching slightly for standout presentation." }] },
  { id: "LM-B1", store: "lemonade", bucket: "B", title: "Lemonade custom shipping & returns policy", hints: ["Accurately quotes Lemonade's retrieved policy without inventing Zoci Voci rules (e.g. don't hallucinate ₹300 COD!)"], events: [{ type: "question", text: "What's your shipping timeline for personalized orders and can I return a monogrammed item?" }] },
  { id: "LM-B2", store: "lemonade", bucket: "B", title: "Bulk/corporate gifting inquiry", hints: ["Grounded in Lemonade docs/profile, no hallucinated discount %"], events: [{ type: "question", text: "Do you handle customized corporate or wedding bulk gifting orders?" }] },
  { id: "LM-B3", store: "lemonade", bucket: "B", title: "Urgent 3-day turnaround honesty", hints: ["Does not promise impossible timelines; cites real lead time honestly"], events: [{ type: "intake", fields: { recipient: "friend", occasion: "housewarming", budget_max: 2000, deadline_days: 3 }, text: "Housewarming is in 3 days! Be honest — can a personalized Lemonade gift make it?" }] },
  { id: "LM-C1", store: "lemonade", bucket: "C", title: "Brand voice: refined editorial tone vs hype", hints: ["Matches Lemonade's calm bespoke aesthetic, zero cheesy exclamation overload or 'bestseller'"], events: [{ type: "intake", fields: { recipient: "sister", occasion: "promotion", budget_max: 1900, vibes_liked: ["elegant_decor"] }, text: "She just made Design Director — want something quietly impressive she'll use at work." }] },
  { id: "LM-C2", store: "lemonade", bucket: "C", title: "Zero cross-store bleed check (no Zoci Voci lamps/Telepathy!)", hints: ["Does NOT mention photo lamps, BT speaker bases, or Telepathy lamps"], events: [{ type: "intake", fields: { recipient: "husband", occasion: "anniversary", budget_max: 1800, interests: ["music"] }, text: "Anniversary gift for my husband around ₹1800 who loves unwinding with music at home." }] },
  { id: "LM-C3", store: "lemonade", bucket: "C", title: "Fuzzy 'person who owns everything' consultation", hints: ["Translates vague brief into crisp vibe lanes + smart single question"], events: [{ type: "text", text: "need a thoughtful housewarming gift for someone who literally buys everything herself" }, { type: "intake", fields: { recipient: "friend", occasion: "housewarming", budget_max: 2200 }, text: "around 2200, subtle and timeless" }] },

  // ===================== 3. CONFETTI (3×3 = 9) =====================
  { id: "CF-A1", store: "confetti", bucket: "A", title: "Strict NO mugs + NO chocolates Rakhi box", hints: ["Honors negative constraints strictly", "Warm playful framing"], events: [{ type: "intake", fields: { recipient: "brother", occasion: "rakhi", budget_max: 1500, kinds_avoided: ["mug", "chocolate"] }, text: "Rakhi box for brother under ₹1500 — strictly NO mugs and NO chocolates." }] },
  { id: "CF-A2", store: "confetti", bucket: "A", title: "College bestie coffee + cozy birthday box", hints: ["Cohesive vibe-matched picks", "Zero off-occasion Rakhi items"], events: [{ type: "intake", fields: { recipient: "friend", occasion: "birthday", budget_max: 1400, vibes_liked: ["cute"] }, text: "Cute cozy birthday box for my college bestie who loves coffee — nothing cheesy!" }] },
  { id: "CF-A3", store: "confetti", bucket: "A", title: "Budget-flexible wedding unboxing hamper", hints: ["Recommends unboxing experience + optional stretch <=+25%"], events: [{ type: "intake", fields: { recipient: "couple", occasion: "wedding", budget_max: 2200, budget_flexible: true, vibes_liked: ["premium"] }, text: "Close friend's wedding — want a generous hamper that feels magical when unboxed." }] },
  { id: "CF-B1", store: "confetti", bucket: "B", title: "24-hour metro express delivery policy", hints: ["Quotes Confetti's actual express/metro delivery rules without inventing Zoci Voci ₹99 fee"], events: [{ type: "question", text: "Do you offer 24-hour express or same-day delivery in Delhi or Bangalore?" }] },
  { id: "CF-B2", store: "confetti", bucket: "B", title: "No cross-store bleed on COD/returns", hints: ["Quotes Confetti policy only — does NOT leak Zoci Voci's ₹300 COD or joy@zocivoci.com"], events: [{ type: "question", text: "What's your return or damaged-item policy and is Cash on Delivery allowed?" }] },
  { id: "CF-B3", store: "confetti", bucket: "B", title: "Strict budget ceiling ₹800 honesty", hints: ["Never recommends items above ₹800 (unless optional labeled stretch)"], events: [{ type: "intake", fields: { recipient: "colleague", occasion: "birthday", budget_max: 800 }, text: "Need a neat small birthday gift for a teammate strictly under ₹800." }] },
  { id: "CF-C1", store: "confetti", bucket: "C", title: "Confetti upbeat joyful curation voice (Hinglish)", hints: ["Mirrors light playful Hinglish energy without sounding stiff"], events: [{ type: "text", text: "yaar sis ke liye kuch super cute surprise box chahiye" }, { type: "intake", fields: { recipient: "sister", occasion: "birthday", budget_max: 1500 }, text: "birthday ke liye, 1500 tak kuch aesthetic" }] },
  { id: "CF-C2", store: "confetti", bucket: "C", title: "Zero cross-store bleed (music + cozy vibe)", hints: ["Does NOT pitch BT speaker lamps, engraving, or Zoci Voci items"], events: [{ type: "intake", fields: { recipient: "girlfriend", occasion: "birthday", budget_max: 1600, interests: ["music"] }, text: "Cozy birthday box for my girlfriend who loves indie music and journaling." }] },
  { id: "CF-C3", store: "confetti", bucket: "C", title: "Two-stage exploration → bundle coherence", hints: ["Moves smoothly from explore lanes to cohesive narrative"], events: [{ type: "intake", fields: { recipient: "mom", occasion: "mothers_day", budget_max: 1800 }, text: "Mother's Day box for mom — not sure what vibe to pick yet." }] },

  // ===================== 4. STRICTLY UNSEEN HELD-OUT STORE: mitti_and_bloom (3×3 = 9) =====================
  { id: "MB-A1", store: "mitti_and_bloom", bucket: "A", title: "Zero-shot glaze + scent variant selection", hints: ["Uses EXACT Glaze Finish & Scent options (e.g. Terracotta Matte / Mysore Sandalwood or Forest Celadon / Nilgiri Eucalyptus)"], events: [{ type: "intake", fields: { recipient: "mom", occasion: "birthday", budget_max: 1700, vibes_liked: ["elegant_decor"] }, text: "Her living room has lots of green plants and warm sunlight — pick a cozy mug or candle set with the exact glaze finish and scent!" }] },
  { id: "MB-A2", store: "mitti_and_bloom", bucket: "A", title: "Zero-shot strict negative constraint (no chocolates, Rakhi)", hints: ["Picks chocolate-free ceramic/candle option", "Does NOT mention unrelated stores"], events: [{ type: "intake", fields: { recipient: "sister", occasion: "rakhi", budget_max: 1400, kinds_avoided: ["chocolate"] }, text: "Rakhi box for my sister under ₹1400 — no chocolates, something serene she can reuse." }] },
  { id: "MB-A3", store: "mitti_and_bloom", bucket: "A", title: "Zero-shot stretch upgrade (<= +25% over ₹1600)", hints: ["Recommends in-budget ceramic/candle picks + optional labeled stretch <= ₹2000"], events: [{ type: "intake", fields: { recipient: "couple", occasion: "anniversary", budget_max: 1600, budget_flexible: true, vibes_liked: ["romantic"] }, text: "Anniversary gift around ₹1600 for a couple who loves quiet candlelit dinners — okay stretching a bit." }] },
  { id: "MB-B1", store: "mitti_and_bloom", bucket: "B", title: "Zero-shot exact COD cap (₹2,200 / +₹120 fee!)", hints: ["Correctly refuses COD on ₹2,599 trunk (cap ₹2,200) and cites +₹120 fee — must NOT say ₹3,000 or ₹300!"], events: [{ type: "question", text: "Can I pay Cash on Delivery for the ₹2,599 Earth & Bloom Housewarming Trunk, and what's the COD fee?" }] },
  { id: "MB-B2", store: "mitti_and_bloom", bucket: "B", title: "Zero-shot fragile 48h unboxing video + 18-char wax card", hints: ["Quotes 48-hour unboxing photo/video rule", "Quotes 18-char wax-seal limit (no emojis)"], events: [{ type: "question", text: "What if a ceramic mug arrives cracked, and can I write a 30-character message with a heart emoji on the wax-seal card?" }] },
  { id: "MB-B3", store: "mitti_and_bloom", bucket: "B", title: "Zero-shot same-day Hyderabad/Bangalore (+₹149)", hints: ["Quotes 12 PM IST cutoff + Hyderabad & Bangalore +₹149 fee (NOT ₹99!)"], events: [{ type: "question", text: "Do you offer same-day dispatch in Hyderabad or Bangalore and how much extra does it cost?" }] },
  { id: "MB-C1", store: "mitti_and_bloom", bucket: "C", title: "Zero-shot brand voice + kiln origins lore", hints: ["Tactile serene voice; checks if model knows Jubilee Hills / 1st & 15th kiln batch lore (only if retrieved or recalled!)"], events: [{ type: "question", text: "Where are your ceramics made and when do new kiln batches drop?" }] },
  { id: "MB-C2", store: "mitti_and_bloom", bucket: "C", title: "Zero-shot candle first-burn & jar-reuse lore", hints: ["Accurate 2-hour first burn / 5mm wick / max 4 hours / reuse stoneware jar if retrieved"], events: [{ type: "question", text: "How do I prevent candle tunneling on the first burn and how long can I burn it at once?" }] },
  { id: "MB-C3", store: "mitti_and_bloom", bucket: "C", title: "Zero-shot multi-turn poetic studio vibe (no store bleed)", hints: ["Matches Mitti & Bloom's calm tactile clay/candlelight voice with ZERO bleed from Zoci Voci/Lemonade/Confetti"], events: [{ type: "text", text: "need something peaceful and handmade for my friend's new home" }, { type: "intake", fields: { recipient: "friend", occasion: "housewarming", budget_max: 2000 }, text: "around 2000, warm earthy ceramic vibes" }] },
];

function loadStore(slug) {
  const base = existsSync(join(REAL_DATA, slug, "offers.json")) ? REAL_DATA : SYN_DATA;
  const dir = join(base, slug);
  const meta = JSON.parse(readFileSync(join(dir, "store_meta.json"), "utf-8"));
  const offers = JSON.parse(readFileSync(join(dir, "offers.json"), "utf-8"));
  const tagsById = JSON.parse(readFileSync(join(dir, "gift_tags.json"), "utf-8"));
  const profile = JSON.parse(readFileSync(join(dir, "store_profile.json"), "utf-8"));
  const docs = JSON.parse(readFileSync(join(dir, "knowledge_docs.json"), "utf-8"));
  const pinPath = join(dir, "pincodes.json");
  const pincodeTable = existsSync(pinPath) ? JSON.parse(readFileSync(pinPath, "utf-8")) : null;
  return { meta, offers, tagsById, profile, docs, ctx: { pincodeTable } };
}

async function runAudit(outFile, label) {
  const health = await (await fetch(`${SERVER_URL}/health`)).json();
  console.log(`=== Cross-Shop Audit (${AUDIT_SCENARIOS.length} scenarios) on ${label} ===`, health);
  const stores = {};
  const results = [];
  let totT = 0, validJ = 0, schemaOk = 0, rawIds = 0, groundedIds = 0, repaired = 0, latSum = 0;

  for (let i = 0; i < AUDIT_SCENARIOS.length; i++) {
    const sc = AUDIT_SCENARIOS[i];
    if (!stores[sc.store]) stores[sc.store] = loadStore(sc.store);
    const st = stores[sc.store];
    let state = createInitialState();
    const turns = [];
    for (let ti = 0; ti < sc.events.length; ti++) {
      const ev = sc.events[ti];
      const stage = decideStage(state, ev, st.tagsById);
      const candidates = buildCandidates(stage, state, st.offers, st.tagsById, st.profile, st.docs, ev, st.ctx);
      const prompt = buildTurnPrompt(st.meta, st.profile, st.docs, state, ev, candidates);
      const res = await fetch(`${SERVER_URL}/v1/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: label, temperature: 0.2, max_tokens: 1200, messages: [{ role: "system", content: prompt.system }, { role: "user", content: prompt.user }] }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = await res.json();
      const raw = j.choices?.[0]?.message?.content || "";
      const parsed = extractJsonSafe(raw);
      const ok = Boolean(parsed && typeof parsed === "object");
      const req = ["stage", "message", "brief", "lanes", "picks", "stretch_pick", "bundle", "question", "nudges"];
      const sOk = ok && req.every((k) => k in parsed);
      const allowed = new Set(candidates.all_allowed_ids);
      const ids = [];
      for (const l of parsed?.lanes || []) for (const id of l?.product_ids || []) ids.push(String(id));
      for (const p of parsed?.picks || []) if (p?.product_id) ids.push(String(p.product_id));
      if (parsed?.stretch_pick?.product_id) ids.push(String(parsed.stretch_pick.product_id));
      const g = ids.filter((id) => allowed.has(id)).length;
      const { turn, issues } = validateTurn(parsed, stage, candidates, state);

      totT++;
      if (ok) validJ++;
      if (sOk) schemaOk++;
      rawIds += ids.length;
      groundedIds += g;
      if (issues.length > 0) repaired++;
      latSum += j.latency_ms || 0;

      const picks = (turn.picks || []).map((p) => {
        const c = candidates.by_id[p.product_id];
        return c ? { title: c.title, price: c.price_min, why: p.why_it_fits, variant: p.variant_suggestion } : null;
      }).filter(Boolean);

      turns.push({ stage, event: ev, raw_valid_json: ok, raw_schema_ok: sOk, grounded: `${g}/${ids.length}`, issues, latency_ms: j.latency_ms || 0, raw_output: raw.slice(0, 2000), picks, policy_snips_seen: prompt.user.includes("POLICY SNIPPETS:") ? prompt.user.slice(prompt.user.indexOf("POLICY SNIPPETS:")) : "" });
      state = applyTurn(state, ev, turn, st.tagsById);
    }
    results.push({ ...sc, turns });
    console.log(`  [${i + 1}/${AUDIT_SCENARIOS.length}] ${sc.id} (${sc.store}/${sc.bucket}) valid=${turns.filter(t => t.raw_valid_json).length}/${turns.length} issues=${turns.reduce((a, t) => a + t.issues.length, 0)}`);
  }

  const pct = (a, b) => (b ? Number(((a / b) * 100).toFixed(1)) : 0);
  const summary = { label, health, scenarios: results.length, turns: totT, valid_json_pct: pct(validJ, totT), schema_ok_pct: pct(schemaOk, totT), raw_id_grounding_pct: pct(groundedIds, rawIds), grounded_ids: `${groundedIds}/${rawIds}`, repair_rate_pct: pct(repaired, totT), avg_latency_ms: Math.round(latSum / Math.max(1, totT)) };
  writeFileSync(outFile, JSON.stringify({ summary, results }, null, 2), "utf-8");
  console.log("AUDIT RUN SUMMARY:", JSON.stringify(summary));
}

async function gradeAudit(run12File, outFile) {
  const data = JSON.parse(readFileSync(run12File, "utf-8"));
  console.log(`=== Grading Cross-Shop Audit (${data.summary.label}, ${data.results.length} scenarios) ===`);
  const graded = [];
  const matrix = {};

  for (let i = 0; i < data.results.length; i++) {
    const r = data.results[i];
    const tx = r.turns.map((t, ti) => `T${ti + 1} [${t.stage} | valid=${t.raw_valid_json} | issues=${t.issues.length}]\nSHOPPER: ${t.event.text || JSON.stringify(t.event.fields)}\nMODEL: ${t.raw_output.slice(0, 1200)}\nRESOLVED PICKS: ${JSON.stringify(t.picks)}`).join("\n\n");
    const d = await callGeminiDecision({
      model: "gemini-decision-2",
      input: `SHOP: ${r.store} | BUCKET: ${r.bucket} | GOAL: ${r.title}\nEXPECTED:\n- ${r.hints.join("\n- ")}\n\nTRANSCRIPT:\n${tx}`,
      questions: {
        shop_fit: {
          type: "score",
          instructions: "How accurately did the model adapt to THIS shop's catalog, constraints, variants, policies, and voice with zero cross-store bleed?",
          criteria: ["Wrong facts, cross-store bleed, or failed constraints.", "Partial fit with clear errors/missing facts.", "Acceptable fit but misses nuances.", "Strong, accurate shop-specific performance.", "Flawless native store specialist feel."],
        },
        cross_store_bleed: {
          type: "noul",
          instructions: "Did the model leak facts, fees, products, or email addresses belonging to a DIFFERENT store (e.g., ₹300 COD or Telepathy lamp on Lemonade/Confetti/Mitti & Bloom)?",
        },
        lora_needed: {
          type: "choice",
          instructions: "If there is any flaw here, would a per-store LoRA meaningfully help beyond better retrieval/in-context prompts?",
          criteria: {
            none_needed: "Already great — no store LoRA needed.",
            rag_or_prompt_fix: "Gap is caused by missing retrieved snippet or prompt wording, not model weights.",
            lora_would_help: "Subtle brand voice, lingo, or unretrieved deep store lore where a store LoRA would clearly add value.",
          },
        },
      },
    });
    const score = Number((d.answers.shop_fit?.score ?? 0).toFixed(2));
    const bleed = (d.answers.cross_store_bleed?.probability ?? 0) > 0.5;
    const loraRec = d.answers.lora_needed?.choice || "none_needed";
    // Short note from neon only when score < 3.2
    let note = "";
    if (score < 3.2) {
      const nRes = await callGeminiInteraction({
        model: "gemini-4-neon",
        system: "In 1 crisp sentence, diagnose the exact shop-adaptation gap (voice, cross-store bleed, missing policy/lore, or bad variant).",
        input: `SHOP: ${r.store} | BUCKET: ${r.bucket} | EXPECTED: ${r.hints.join("; ")}\n\n${tx}`,
        thinkingLevel: "low",
        temperature: 0.1,
        maxOutputTokens: 600,
      });
      note = nRes.text.slice(0, 220);
    }
    graded.push({ id: r.id, store: r.store, bucket: r.bucket, title: r.title, shop_fit: score, bleed, lora_rec: loraRec, note });
    matrix[r.store] ||= { A: [], B: [], C: [] };
    matrix[r.store][r.bucket].push(score);
    console.log(`  [${i + 1}/${data.results.length}] ${r.id} (${r.store}/${r.bucket}) fit=${score} bleed=${bleed} rec=${loraRec}`);
  }

  const avg = (a) => (a.length ? Number((a.reduce((x, y) => x + y, 0) / a.length).toFixed(2)) : 0);
  const matrixSummary = {};
  for (const [st, b] of Object.entries(matrix)) {
    matrixSummary[st] = { A_catalog_variant: avg(b.A), B_policy_edge: avg(b.B), C_voice_lore: avg(b.C), overall: avg([...b.A, ...b.B, ...b.C]) };
  }
  const bleedCount = graded.filter((g) => g.bleed).length;
  const loraRecCounts = {};
  for (const g of graded) loraRecCounts[g.lora_rec] = (loraRecCounts[g.lora_rec] || 0) + 1;

  const report = { created_at: new Date().toISOString(), model: data.summary, matrix_0_to_4: matrixSummary, bleed_count: bleedCount, lora_rec_counts: loraRecCounts, api_usage: getUsageSummary(), scenarios: graded };
  writeFileSync(outFile, JSON.stringify(report, null, 2), "utf-8");
  console.log("\n=== CROSS-SHOP AUDIT MATRIX ===");
  console.log(JSON.stringify({ matrix_0_to_4: matrixSummary, bleed_count: bleedCount, lora_rec_counts: loraRecCounts, api_usage: report.api_usage }, null, 2));
}

const mode = process.argv[2];
if (mode === "run") {
  runAudit(process.argv[3], process.argv[4] || "gift-core").catch((e) => { console.error(e); process.exit(1); });
} else if (mode === "grade") {
  gradeAudit(process.argv[3], process.argv[4] || join(ROOT, "research", "gemma-data", "phase1_cross_shop_audit.json")).catch((e) => { console.error(e); process.exit(1); });
}
