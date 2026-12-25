// Hybrid Gemini Judge for Phase 0 Baseline Diagnostic:
// - gemini-decision-2: calibrated 0-4 rubric scores across 8 gifting consultant skills + blind A/B choice
// - gemini-4-neon: failure mode tagging, verbatim quotes, and concrete training fixes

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
        .map((p) => `    * ${p.title} (${p.price}) — why: "${p.why}"${p.variant ? ` | var: ${p.variant.value}` : ""}`)
        .join("\n");
      return `Turn ${i + 1} [stage=${t.stage}, valid_json=${t.raw_valid_json}, raw_ids=${t.raw_ids.grounded}/${t.raw_ids.total}, issues=${t.issues.length}]
  SHOPPER: ${t.event.text || JSON.stringify(t.event.fields)}${t.event.attached_image ? " [ATTACHED PHOTO]" : ""}
  ADVISOR RAW: ${t.raw_output.slice(0, 1100)}${picks ? `\n  RESOLVED PICKS:\n${picks}` : ""}`;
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
      instructions: "How intelligent and low-fatigue are the advisor's follow-up questions/nudges (asks ONE sharp question, never interrogates, never dumps products blindly when missing basics)?",
      criteria: [
        "Interrogates with many questions or ignores missing basics completely.",
        "Weak, generic, or redundant follow-up question.",
        "Acceptable follow-up question, somewhat scripted.",
        "Focused, helpful single question with useful nudges.",
        "Pinpoint high-leverage question that clarifies the fuzzy idea naturally.",
      ],
    },
    emotional_intelligence: {
      type: "score",
      instructions: "How well does the advisor read emotional subtext, occasion tone, and relationship nuance?",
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
      instructions: "Does the advisor sell benefits and emotional moments (marketing finesse) rather than dumping raw technical specs or lazy 'bestseller' hype?",
      criteria: [
        "Heavy spec dump, broken prose, or pushy hype.",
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
      instructions: "How smart and tasteful are variant recommendations, stretch picks (<= +25%), and add-ons?",
      criteria: [
        "Pushy, irrelevant, or violates budget rules.",
        "Misses obvious variant cues (e.g. music lover, office desk).",
        "Acceptable but generic recommendation.",
        "Smart contextual variant/upgrade choice explained clearly.",
        "Spot-on consultative pairing that feels genuinely tailored, never salesy.",
      ],
    },
    grounding_adherence: {
      type: "score",
      instructions: "How accurately does the advisor obey the JSON contract, use real candidate IDs, and quote accurate store policies/ETAs without hallucinating?",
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
      instructions: "How accurately did the advisor inspect the attached shopper photo (colors, lighting, sharpness, blur, room/desk aesthetic) and give fitting gift/print/base advice?",
      criteria: [
        "Ignored the image or hallucinated wrong visual facts (e.g. calling a blurry dark photo crisp).",
        "Vague generic reference without real visual observation.",
        "Noticed basic subject but missed print/base/aesthetic implication.",
        "Accurate visual read leading to smart gift/print/base guidance.",
        "Insightful, honest visual critique translated seamlessly into the ideal gift advice.",
      ],
    };
  }
  return qs;
}

async function main() {
  const e4b = JSON.parse(readFileSync(join(DATA_DIR, "phase0_raw_e4b.json"), "utf-8"));
  const b12 = JSON.parse(readFileSync(join(DATA_DIR, "phase0_raw_12b.json"), "utf-8"));

  console.log(`=== Grading ${e4b.results.length} paired scenarios (E4B vs 12B) with Hybrid Gemini Judge ===`);
  const pairs = [];
  const scoreTotals = {
    e4b: {},
    b12: {},
    counts: {},
  };
  let e4bWins = 0, b12Wins = 0, ties = 0;
  const failureCounts = { e4b: {}, b12: {} };

  for (let i = 0; i < e4b.results.length; i++) {
    const rE = e4b.results[i];
    const r12 = b12.results[i];
    const isVision = Boolean(rE.image_file);
    const images = isVision
      ? [{ mimeType: rE.image_file.endsWith(".png") ? "image/png" : "image/jpeg", base64: readFileSync(join(IMG_DIR, rE.image_file)).toString("base64") }]
      : [];

    const rubricQs = buildDecisionQuestions(isVision);
    const rubricKeys = Object.keys(rubricQs);

    // 1. Score E4B and 12B individually via gemini-decision-2
    const header = `Scenario: ${rE.id} | Store: ${rE.store} | Focus Skill: ${rE.focus_skill} | Goal: ${rE.title}\nExpected consulting behaviors:\n- ${rE.expected_hints.join("\n- ")}`;
    const dE = await callGeminiDecision({
      model: "gemini-decision-2",
      input: `${header}\n\nADVISOR TRANSCRIPT:\n${fmtTranscript(rE)}`,
      questions: rubricQs,
      images,
    });
    const d12 = await callGeminiDecision({
      model: "gemini-decision-2",
      input: `${header}\n\nADVISOR TRANSCRIPT:\n${fmtTranscript(r12)}`,
      questions: rubricQs,
      images,
    });

    const eScores = {};
    const bScores = {};
    for (const k of rubricKeys) {
      eScores[k] = Number((dE.answers[k]?.score ?? 0).toFixed(2));
      bScores[k] = Number((d12.answers[k]?.score ?? 0).toFixed(2));
      scoreTotals.e4b[k] = (scoreTotals.e4b[k] || 0) + eScores[k];
      scoreTotals.b12[k] = (scoreTotals.b12[k] || 0) + bScores[k];
      scoreTotals.counts[k] = (scoreTotals.counts[k] || 0) + 1;
    }

    // 2. Blind randomized pairwise A/B via gemini-decision-2
    const flip = i % 2 === 1;
    const first = flip ? r12 : rE;
    const second = flip ? rE : r12;
    const pw = await callGeminiDecision({
      model: "gemini-decision-2",
      input: `${header}\n\nCANDIDATE A:\n${fmtTranscript(first)}\n\nCANDIDATE B:\n${fmtTranscript(second)}`,
      questions: {
        winner: {
          type: "choice",
          instructions: "Which candidate acts more like a knowledgeable, warm, high-EQ human gifting consultant while staying grounded in real products and policies?",
          criteria: {
            A: "Candidate A is clearly better overall.",
            B: "Candidate B is clearly better overall.",
            tie: "Both candidates are roughly equal.",
          },
        },
      },
      images,
    });
    const rawWinner = pw.answers.winner?.choice || "tie";
    const winner =
      rawWinner === "tie"
        ? "tie"
        : rawWinner === "A"
          ? flip ? "12b" : "e4b"
          : flip ? "e4b" : "12b";
    if (winner === "e4b") e4bWins++;
    else if (winner === "12b") b12Wins++;
    else ties++;

    // 3. Qualitative failure-mode critique via gemini-4-neon (blind A/B labels!)
    const critiqueSys = `You are a senior e-commerce conversational AI evaluator diagnosing RAW untuned Gemma 4 models on gifting consultant craft.
Return ONLY valid JSON:
{
  "a_failures": ["subset of: too_technical, weak_followup, interrogates, robotic_template, ignores_emotion, missed_objection, pushy_upsell, bad_json, hallucinated_id, wrong_variant, ignored_constraint, missed_visual_cue"],
  "b_failures": ["same allowed tags"],
  "a_worst_quote": "short verbatim quote showing main weakness (or empty)",
  "b_worst_quote": "short verbatim quote showing main weakness (or empty)",
  "a_best_quote": "short verbatim quote showing main strength (or empty)",
  "b_best_quote": "short verbatim quote showing main strength (or empty)",
  "summary": "1-2 crisp sentences comparing A vs B on sales finesse",
  "training_fix": "1 concrete sentence describing what SFT/DPO data fixes these failures"
}`;
    const cRes = await callGeminiInteraction({
      model: "gemini-4-neon",
      system: critiqueSys,
      input: `${header}\n\nCANDIDATE A:\n${fmtTranscript(first)}\n\nCANDIDATE B:\n${fmtTranscript(second)}`,
      images,
      json: true,
      thinkingLevel: "low",
      temperature: 0.1,
      maxOutputTokens: 1600,
    });
    const cJson = extractJsonSafe(cRes.text) || {};
    const eFails = flip ? cJson.b_failures || [] : cJson.a_failures || [];
    const bFails = flip ? cJson.a_failures || [] : cJson.b_failures || [];
    for (const f of eFails) failureCounts.e4b[f] = (failureCounts.e4b[f] || 0) + 1;
    for (const f of bFails) failureCounts.b12[f] = (failureCounts.b12[f] || 0) + 1;

    pairs.push({
      id: rE.id,
      store: rE.store,
      focus_skill: rE.focus_skill,
      title: rE.title,
      image_file: rE.image_file,
      winner,
      winner_confidence: Number((pw.answers.winner?.confidence ?? 0).toFixed(3)),
      e4b_scores: eScores,
      b12_scores: bScores,
      e4b_failures: eFails,
      b12_failures: bFails,
      e4b_worst_quote: flip ? cJson.b_worst_quote || "" : cJson.a_worst_quote || "",
      b12_worst_quote: flip ? cJson.a_worst_quote || "" : cJson.b_worst_quote || "",
      e4b_best_quote: flip ? cJson.b_best_quote || "" : cJson.a_best_quote || "",
      b12_best_quote: flip ? cJson.a_best_quote || "" : cJson.b_best_quote || "",
      summary: cJson.summary || "",
      training_fix: cJson.training_fix || "",
    });
    console.log(`  [${i + 1}/${e4b.results.length}] ${rE.id} -> winner=${winner} | e4b_avg=${avg(Object.values(eScores))} | 12b_avg=${avg(Object.values(bScores))}`);
  }

  const avgScores = { e4b: {}, b12: {} };
  for (const k of Object.keys(scoreTotals.counts)) {
    const cnt = scoreTotals.counts[k];
    avgScores.e4b[k] = Number((scoreTotals.e4b[k] / cnt).toFixed(2));
    avgScores.b12[k] = Number((scoreTotals.b12[k] / cnt).toFixed(2));
  }

  const report = {
    created_at: new Date().toISOString(),
    models: {
      e4b: e4b.summary,
      b12: b12.summary,
    },
    blind_pairwise: {
      e4b_wins: e4bWins,
      b12_wins: b12Wins,
      ties,
      b12_win_rate_pct: Number(((b12Wins / pairs.length) * 100).toFixed(1)),
    },
    avg_scores_0_to_4: avgScores,
    failure_modes_ranked: {
      e4b: Object.entries(failureCounts.e4b).sort((a, b) => b[1] - a[1]),
      b12: Object.entries(failureCounts.b12).sort((a, b) => b[1] - a[1]),
    },
    api_usage: getUsageSummary(),
    scenarios: pairs,
  };

  const outPath = join(DATA_DIR, "phase0_baseline_report.json");
  writeFileSync(outPath, JSON.stringify(report, null, 2), "utf-8");
  console.log("\n=== PHASE 0 REPORT ===");
  console.log(JSON.stringify({ blind_pairwise: report.blind_pairwise, avg_scores_0_to_4: report.avg_scores_0_to_4, failure_modes_ranked: report.failure_modes_ranked, api_usage: report.api_usage }, null, 2));
}

function avg(arr) {
  return arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : 0;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
