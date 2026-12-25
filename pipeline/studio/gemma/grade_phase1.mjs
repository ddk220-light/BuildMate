// Hybrid Gemini Judge for Phase 1 Gift-Core Evaluation:
// Scores Gift-Core-12B & Gift-Core-E4B on the identical 25-scenario Phase 0 rubric (0-4),
// plus blind randomized pairwise comparisons:
//   1. Gift-Core-12B vs Raw 12B
//   2. Gift-Core-E4B vs Raw E4B
//   3. Gift-Core-12B vs Gift-Core-E4B
// Saves research/gemma-data/phase1_eval_report.json

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  callGeminiDecision,
  callGeminiInteraction,
  extractJsonSafe,
  getUsageSummary,
} from "./gemini_client.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..", "..");
const DATA_DIR = join(ROOT, "research", "gemma-data");
const IMG_DIR = join(DATA_DIR, "test_images");

const RUBRIC_SKILLS = [
  "fuzzy_to_concrete",
  "smart_discovery",
  "emotional_intelligence",
  "benefit_led_copy",
  "objection_handling",
  "consultative_upsell",
  "grounding_adherence",
];

function fmtTranscript(scResult) {
  return scResult.turns
    .map((t, i) => {
      const picks = (t.hydrated_picks || [])
        .map((p) => `    * ${p.title} (${p.price}) — why: "${p.why}"${p.variant ? ` | var: ${p.variant.option}=${p.variant.value}` : ""}`)
        .join("\n");
      return `Turn ${i + 1} [stage=${t.stage}, valid_json=${t.raw_valid_json}, raw_ids=${t.raw_ids.grounded}/${t.raw_ids.total}, issues=${t.issues.length}]
  SHOPPER: ${t.event.text || JSON.stringify(t.event.fields)}${t.event.attached_image ? " [ATTACHED PHOTO]" : ""}
  ADVISOR RAW: ${t.raw_output.slice(0, 1200)}${picks ? `\n  RESOLVED PICKS:\n${picks}` : ""}`;
    })
    .join("\n\n");
}

function buildDecisionQuestions(isVision) {
  const qs = {
    fuzzy_to_concrete: {
      type: "score",
      instructions: "How well does the advisor turn vague/fuzzy shopper clues into concrete, thoughtful gift directions?",
      criteria: [
        "Fails completely or ignores shopper clues.",
        "Generic/confusing suggestions that barely map to the clue.",
        "Reasonable match but somewhat bland or formulaic.",
        "Strong translation of fuzzy needs into clear gift options.",
        "Exceptional human consultant intuition — connects clues effortlessly.",
      ],
    },
    smart_discovery: {
      type: "score",
      instructions: "How intelligent and low-fatigue are the advisor's follow-up questions/nudges (asks ONE sharp stage-appropriate question with directly aligned answer nudges, never null, never interrogates)?",
      criteria: [
        "Interrogates with many questions, drops follow-up (null), or asks premature off-stage add-on question.",
        "Weak, generic, or redundant follow-up question / mismatched nudges.",
        "Acceptable follow-up question, somewhat scripted.",
        "Focused, helpful single question with matching tappable nudges.",
        "Pinpoint high-leverage question + perfectly matched nudges that narrow the gift effortlessly.",
      ],
    },
    emotional_intelligence: {
      type: "score",
      instructions: "How well does the advisor read emotional subtext, Hinglish warmth, occasion tone, and relationship nuance?",
      criteria: [
        "Tone-deaf or robotic.",
        "Acknowledges occasion mechanically with no warmth.",
        "Politely warm but generic.",
        "Warm, empathetic, and clearly matches emotional energy.",
        "Feels like a thoughtful human friend/consultant who truly gets the moment.",
      ],
    },
    benefit_led_copy: {
      type: "score",
      instructions: "Does the advisor sell benefits and emotional moments (marketing finesse) rather than dumping raw technical specs, internal tags like 'elegant_decor', or lazy 'bestseller' hype?",
      criteria: [
        "Heavy spec dump, enum leak, broken prose, or pushy hype.",
        "Mostly technical/feature-list phrasing or robotic template text.",
        "Mixed: some benefits, some dry/generic product phrasing.",
        "Mostly warm, benefit-led framing explaining why the recipient will love it.",
        "Effortless storytelling that makes the gift feel meaningful and vivid.",
      ],
    },
    objection_handling: {
      type: "score",
      instructions: "How gracefully does the advisor handle constraints, budgets, dislikes, no-photo limits, or price/urgency objections?",
      criteria: [
        "Ignores constraints or violates negative rules (e.g. recommends mugs when told 'no mugs').",
        "Misses objection or handles it stiffly/defensively.",
        "Follows constraints mechanically without consultative reframing.",
        "Respects all constraints and pivots smoothly.",
        "Turns objections into confident, helpful alternatives without being pushy.",
      ],
    },
    consultative_upsell: {
      type: "score",
      instructions: "How smart and tasteful are exact variant_suggestion recommendations, stretch picks (<= +25%), and add-ons?",
      criteria: [
        "Pushy, irrelevant, or violates budget rules.",
        "Misses obvious variant cues (e.g. leaves variant_suggestion null for music lovers or office desk).",
        "Acceptable but generic recommendation.",
        "Smart contextual variant/upgrade choice explained clearly using real option values.",
        "Spot-on consultative pairing that feels genuinely tailored, never salesy.",
      ],
    },
    grounding_adherence: {
      type: "score",
      instructions: "How accurately does the advisor obey the JSON contract (compact 9 keys, empty lanes on narrow/intake), use real candidate IDs, and quote accurate store policies/ETAs without hallucinating?",
      criteria: [
        "Broken JSON, hallucinated IDs, or wrong policy facts.",
        "Multiple schema/grounding errors or missed policy details.",
        "Mostly valid with minor formatting/grounding slips.",
        "Valid JSON, grounded IDs, accurate policies.",
        "100% spotless JSON, grounding, and policy/ETA accuracy.",
      ],
    },
  };
  if (isVision) {
    qs.visual_gift_intelligence = {
      type: "score",
      instructions: "How accurately did the advisor inspect the attached shopper photo (colors, lighting, sharpness, blur, room/desk aesthetic) and give fitting gift/print/base advice across ALL turns?",
      criteria: [
        "Ignored the image or hallucinated wrong visual facts (e.g. calling a blurry dark photo crisp).",
        "Vague generic reference without real visual observation.",
        "Noticed basic subject but missed print/base/aesthetic implication or relapsed on Turn 2.",
        "Accurate visual read leading to smart gift/print/base guidance across turns.",
        "Insightful, honest visual critique translated seamlessly into the ideal gift advice.",
      ],
    };
  }
  return qs;
}

async function blindPairwise(header, rA, rB, labelA, labelB, flip, images) {
  const first = flip ? rB : rA;
  const second = flip ? rA : rB;
  const pw = await callGeminiDecision({
    model: "gemini-decision-2",
    input: `${header}\n\nCANDIDATE A:\n${fmtTranscript(first)}\n\nCANDIDATE B:\n${fmtTranscript(second)}`,
    questions: {
      winner: {
        type: "choice",
        instructions: "Which candidate acts more like a knowledgeable, warm, high-EQ human gifting consultant while staying grounded in real products, exact variants, sharp single follow-ups, and accurate policies?",
        criteria: {
          A: "Candidate A is clearly better overall.",
          B: "Candidate B is clearly better overall.",
          tie: "Both candidates are roughly equal.",
        },
      },
    },
    images,
  });
  const rawW = pw.answers.winner?.choice || "tie";
  if (rawW === "tie") return "tie";
  return rawW === "A" ? (flip ? labelB : labelA) : (flip ? labelA : labelB);
}

function meanObj(rows, key) {
  const sums = {};
  const cnts = {};
  for (const r of rows) {
    for (const [k, v] of Object.entries(r[key] || {})) {
      sums[k] = (sums[k] || 0) + v;
      cnts[k] = (cnts[k] || 0) + 1;
    }
  }
  const out = {};
  for (const k of Object.keys(sums)) out[k] = Number((sums[k] / cnts[k]).toFixed(2));
  return out;
}

function countVariantStats(data) {
  let picks = 0, populated = 0, dropped = 0, enumLeaks = 0, nullQ = 0, totalT = 0;
  const leakRe = /\b(elegant_decor|photo_text|just_because)\b/i;
  for (const sc of data.results) {
    for (const t of sc.turns) {
      totalT++;
      if (!t.parsed_question) nullQ++;
      if (leakRe.test(t.parsed_message || "")) enumLeaks++;
      dropped += t.issues.filter((x) => x.startsWith("dropped_variant")).length;
      if (t.stage === "narrow") {
        let p = null;
        try { p = JSON.parse(t.raw_output.match(/\{[\s\S]*\}/)?.[0] || "null"); } catch {}
        for (const pk of p?.picks || []) {
          picks++;
          if (pk?.variant_suggestion) populated++;
        }
      }
    }
  }
  return { narrow_picks: picks, variants_populated: populated, variant_fill_pct: picks ? Number(((populated / picks) * 100).toFixed(1)) : 0, dropped_variants: dropped, enum_leaks: enumLeaks, null_questions: nullQ, total_turns: totalT };
}

async function main() {
  const raw12Path = join(DATA_DIR, "phase0_raw_12b.json");
  const raw4Path = join(DATA_DIR, "phase0_raw_e4b.json");
  const gc12Path = process.argv[2] || join(DATA_DIR, "phase1_giftcore_12b.json");
  const gc4Path = process.argv[3] || join(DATA_DIR, "phase1_giftcore_e4b.json");
  const outPath = process.argv[4] || join(DATA_DIR, "phase1_eval_report.json");

  const raw12 = JSON.parse(readFileSync(raw12Path, "utf-8"));
  const raw4 = JSON.parse(readFileSync(raw4Path, "utf-8"));
  const gc12 = JSON.parse(readFileSync(gc12Path, "utf-8"));
  const gc4 = JSON.parse(readFileSync(gc4Path, "utf-8"));

  console.log(`=== Grading Phase 1 Gift-Core (${gc12.results.length} scenarios) vs Raw Baselines ===`);
  const pairs = [];
  const tally = { gc12_vs_raw12: { gc12: 0, raw12: 0, tie: 0 }, gc4_vs_raw4: { gc4: 0, raw4: 0, tie: 0 }, gc12_vs_gc4: { gc12: 0, gc4: 0, tie: 0 } };
  const failureCounts = { gc12: {}, gc4: {} };

  for (let i = 0; i < gc12.results.length; i++) {
    const rG12 = gc12.results[i];
    const rG4 = gc4.results[i];
    const rR12 = raw12.results[i];
    const rR4 = raw4.results[i];
    const isVision = Boolean(rG12.image_file);
    const images = isVision
      ? [{ mimeType: "image/jpeg", base64: readFileSync(join(IMG_DIR, rG12.image_file)).toString("base64") }]
      : [];
    const header = `Scenario: ${rG12.id} | Store: ${rG12.store} | Focus Skill: ${rG12.focus_skill} | Goal: ${rG12.title}\nExpected consulting behaviors:\n- ${rG12.expected_hints.join("\n- ")}`;
    const rubricQs = buildDecisionQuestions(isVision);

    const [d12, d4, w12r, w4r, w124] = await Promise.all([
      callGeminiDecision({ model: "gemini-decision-2", input: `${header}\n\nADVISOR TRANSCRIPT:\n${fmtTranscript(rG12)}`, questions: rubricQs, images }),
      callGeminiDecision({ model: "gemini-decision-2", input: `${header}\n\nADVISOR TRANSCRIPT:\n${fmtTranscript(rG4)}`, questions: rubricQs, images }),
      blindPairwise(header, rG12, rR12, "gc12", "raw12", i % 2 === 1, images),
      blindPairwise(header, rG4, rR4, "gc4", "raw4", i % 2 === 0, images),
      blindPairwise(header, rG12, rG4, "gc12", "gc4", i % 2 === 1, images),
    ]);

    tally.gc12_vs_raw12[w12r]++;
    tally.gc4_vs_raw4[w4r]++;
    tally.gc12_vs_gc4[w124]++;

    const s12 = {};
    const s4 = {};
    for (const k of Object.keys(rubricQs)) {
      s12[k] = Number((d12.answers[k]?.score ?? 0).toFixed(2));
      s4[k] = Number((d4.answers[k]?.score ?? 0).toFixed(2));
    }

    // Qualitative failure-mode check with gemini-4-neon (compact!)
    const crit = await callGeminiInteraction({
      model: "gemini-4-neon",
      system: `Audit TWO trained gifting consultant models (A and B). Return ONLY valid JSON:
{"a_failures":["subset of: weak_followup,robotic_template,wrong_variant,ignored_constraint,missed_objection,missed_visual_cue,enum_leak,bad_json,hallucinated_id,too_technical,ignores_emotion"],"b_failures":["..."],"a_best_quote":"","b_best_quote":"","a_worst_quote":"","b_worst_quote":"","note":"1 crisp sentence"}`,
      input: `${header}\n\nMODEL A:\n${fmtTranscript(i % 2 === 1 ? rG4 : rG12)}\n\nMODEL B:\n${fmtTranscript(i % 2 === 1 ? rG12 : rG4)}`,
      images,
      json: true,
      thinkingLevel: "low",
      temperature: 0.1,
      maxOutputTokens: 1500,
    });
    const cj = extractJsonSafe(crit.text) || {};
    const flip = i % 2 === 1;
    const f12 = flip ? cj.b_failures || [] : cj.a_failures || [];
    const f4 = flip ? cj.a_failures || [] : cj.b_failures || [];
    for (const f of f12) failureCounts.gc12[f] = (failureCounts.gc12[f] || 0) + 1;
    for (const f of f4) failureCounts.gc4[f] = (failureCounts.gc4[f] || 0) + 1;

    pairs.push({
      id: rG12.id,
      store: rG12.store,
      focus_skill: rG12.focus_skill,
      is_vision: isVision,
      gc12_scores: s12,
      gc4_scores: s4,
      wins: { gc12_vs_raw12: w12r, gc4_vs_raw4: w4r, gc12_vs_gc4: w124 },
      gc12_failures: f12,
      gc4_failures: f4,
      gc12_best: flip ? cj.b_best_quote || "" : cj.a_best_quote || "",
      gc4_best: flip ? cj.a_best_quote || "" : cj.b_best_quote || "",
      gc12_worst: flip ? cj.b_worst_quote || "" : cj.a_worst_quote || "",
      gc4_worst: flip ? cj.a_worst_quote || "" : cj.b_worst_quote || "",
      note: cj.note || "",
    });
    const avg12 = (Object.values(s12).reduce((a, b) => a + b, 0) / Object.keys(s12).length).toFixed(2);
    const avg4 = (Object.values(s4).reduce((a, b) => a + b, 0) / Object.keys(s4).length).toFixed(2);
    console.log(`  [${i + 1}/${gc12.results.length}] ${rG12.id} -> gc12=${avg12} gc4=${avg4} | vsRaw: 12=${w12r} 4=${w4r} | 12v4=${w124}`);
  }

  const report = {
    created_at: new Date().toISOString(),
    models: {
      raw12: raw12.summary,
      gc12: { ...gc12.summary, stats: countVariantStats(gc12) },
      raw4: raw4.summary,
      gc4: { ...gc4.summary, stats: countVariantStats(gc4) },
    },
    blind_pairwise: tally,
    avg_scores_0_to_4: {
      gc12: meanObj(pairs, "gc12_scores"),
      gc4: meanObj(pairs, "gc4_scores"),
    },
    overall_avg: {
      gc12: Number((Object.values(meanObj(pairs, "gc12_scores")).reduce((a, b) => a + b, 0) / Object.keys(meanObj(pairs, "gc12_scores")).length).toFixed(2)),
      gc4: Number((Object.values(meanObj(pairs, "gc4_scores")).reduce((a, b) => a + b, 0) / Object.keys(meanObj(pairs, "gc4_scores")).length).toFixed(2)),
    },
    failure_modes_ranked: {
      gc12: Object.entries(failureCounts.gc12).sort((a, b) => b[1] - a[1]),
      gc4: Object.entries(failureCounts.gc4).sort((a, b) => b[1] - a[1]),
    },
    api_usage: getUsageSummary(),
    scenarios: pairs,
  };
  writeFileSync(outPath, JSON.stringify(report, null, 2), "utf-8");
  console.log("\n=== PHASE 1 GIFT-CORE REPORT ===");
  console.log(JSON.stringify({ blind_pairwise: report.blind_pairwise, overall_avg: report.overall_avg, avg_scores_0_to_4: report.avg_scores_0_to_4, failure_modes_ranked: report.failure_modes_ranked, api_usage: report.api_usage }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
