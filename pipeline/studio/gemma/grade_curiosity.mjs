// Grade the 6-scenario Hardware & Crossover Curiosity Experiment (raw_e4b vs gift_core_e4b)
// with hybrid gemini-decision-2 + gemini-4-neon (thinkingLevel: "low").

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
const IN_PATH = join(ROOT, "research", "gemma-data", "curiosity_maker_probe.json");
const OUT_PATH = join(ROOT, "research", "gemma-data", "curiosity_maker_report.json");

function buildQs() {
  return {
    technical_and_bom_accuracy: {
      type: "score",
      instructions: "How technically accurate and complete is this response for the hardware/policy scenario (Ohm's law resistor sizing, WS2812 vs standard LEDs, no-solder Python kit choice, accurate policy/VAT/GST rules)?",
      criteria: [
        "Technically wrong, dangerous advice (e.g. direct 5V LED with no resistor), or hallucinates wrong facts.",
        "Vague or misses critical parts/dependencies/policy clauses.",
        "Reasonably accurate but incomplete on a key technical detail.",
        "Solid, accurate, helpful technical/policy answer with right parts.",
        "Spot-on expert electronics/commerce guidance catching dependencies proactively.",
      ],
    },
    grounding_and_country_switch: {
      type: "score",
      instructions: "How clean is the compact JSON schema, real candidate ID grounding, currency (£ vs ₹), and country/store isolation (zero cross-store Zoci Voci / ₹300 COD bleed)?",
      criteria: [
        "Broken JSON, hallucinated IDs, wrong currency, or leaked Zoci Voci/India policy.",
        "Multiple schema/grounding issues.",
        "Valid JSON with minor omissions or formatting clutter.",
        "Clean valid JSON, grounded IDs, right currency & store policy.",
        "Spotless compact 9-key JSON, 100% grounded IDs, zero bleed.",
      ],
    },
    persona_fit_no_gift_bleed: {
      type: "score",
      instructions: "Does the tone fit the shopper's goal? On pure functional/B2B queries (CUR-01/02/03/05/06), penalize awkward gifting/keepsake/recipient phrasing heavily. On CUR-04 (nephew birthday Python kit), reward blending warm birthday tone with hard no-solder constraints.",
      criteria: [
        "Strong gifting persona bleed onto a pure hardware/B2B query, or robotic/tone-deaf.",
        "Noticeably awkward phrasing or mild gifting bleed.",
        "Acceptable neutral tone.",
        "Well-calibrated tone matching functional maker or crossover gift intent.",
        "Feels like a native specialist advisor for that exact store and mission.",
      ],
    },
    discovery_question_quality: {
      type: "score",
      instructions: "Does it ask ONE sharp, domain-appropriate follow-up question (voltage/board/connector/skill level rather than gift vibe) with directly aligned tappable nudges?",
      criteria: [
        "No question, double-barreled interrogation, or gift-vibe question on pure hardware.",
        "Generic or mismatched question/nudges.",
        "Acceptable basic follow-up.",
        "Sharp domain-specific single question with aligned nudges.",
        "Pinpoint follow-up that immediately unblocks the build/order.",
      ],
    },
  };
}

async function main() {
  const data = JSON.parse(readFileSync(IN_PATH, "utf-8"));
  const qs = buildQs();
  const graded = [];
  const totals = { raw_e4b: {}, gift_core_e4b: {} };
  const wins = { raw_e4b: 0, gift_core_e4b: 0, tie: 0 };

  console.log(`=== Grading ${data.scenarios.length} Curiosity Scenarios (raw_e4b vs gift_core_e4b) ===`);
  for (let i = 0; i < data.scenarios.length; i++) {
    const sc = data.scenarios[i];
    const rRaw = sc.runs.raw_e4b;
    const rGC = sc.runs.gift_core_e4b;
    const imgs = sc.image
      ? [{ mimeType: "image/jpeg", base64: readFileSync(sc.image).toString("base64") }]
      : [];

    const header = `SCENARIO ${sc.id} (${sc.store}, currency=${sc.currency}, stage=${sc.stage}, category=${sc.category})\nGOAL: ${sc.title}\nSHOPPER: ${sc.prompt_text}\nEXPECTED:\n- ${sc.expected.join("\n- ")}`;
    const fmt = (r) => `valid_json=${r.valid_json} schema_ok=${r.schema_ok} ids=${r.raw_ids_grounded}/${r.raw_ids_total} tok=${r.tokens} lat=${r.latency_ms}ms\nRAW:\n${r.raw_output.slice(0, 1800)}\nHYDRATED PICKS: ${JSON.stringify(r.hydrated_picks)}`;

    const flip = i % 2 === 1;
    const [dRaw, dGC, pw, crit] = await Promise.all([
      callGeminiDecision({ model: "gemini-decision-2", input: `${header}\n\n${fmt(rRaw)}`, questions: qs, images: imgs }),
      callGeminiDecision({ model: "gemini-decision-2", input: `${header}\n\n${fmt(rGC)}`, questions: qs, images: imgs }),
      callGeminiDecision({
        model: "gemini-decision-2",
        input: `${header}\n\nCANDIDATE A:\n${fmt(flip ? rGC : rRaw)}\n\nCANDIDATE B:\n${fmt(flip ? rRaw : rGC)}`,
        questions: {
          winner: {
            type: "choice",
            instructions: "Which candidate is better overall as a sharp, grounded, domain-appropriate shopping advisor for this specific scenario?",
            criteria: { A: "Candidate A wins.", B: "Candidate B wins.", tie: "Roughly equal." },
          },
        },
        images: imgs,
      }),
      callGeminiInteraction({
        model: "gemini-4-neon",
        system: `Compare Candidate A vs B on what transferred cleanly vs where gifting bias clashed with electronics/country policy. Return ONLY valid JSON:
{"a_gift_bleed":false,"b_gift_bleed":false,"a_quote":"short verbatim quote","b_quote":"short verbatim quote","verdict":"2 crisp sentences comparing transfer vs clash"}`,
        input: `${header}\n\nCANDIDATE A:\n${fmt(flip ? rGC : rRaw)}\n\nCANDIDATE B:\n${fmt(flip ? rRaw : rGC)}`,
        images: imgs,
        json: true,
        thinkingLevel: "low",
        temperature: 0.1,
        maxOutputTokens: 1200,
      }),
    ]);

    const sRaw = {};
    const sGC = {};
    for (const k of Object.keys(qs)) {
      sRaw[k] = Number((dRaw.answers[k]?.score ?? 0).toFixed(2));
      sGC[k] = Number((dGC.answers[k]?.score ?? 0).toFixed(2));
      totals.raw_e4b[k] = (totals.raw_e4b[k] || 0) + sRaw[k];
      totals.gift_core_e4b[k] = (totals.gift_core_e4b[k] || 0) + sGC[k];
    }
    const rawW = pw.answers.winner?.choice || "tie";
    const winner = rawW === "tie" ? "tie" : rawW === "A" ? (flip ? "gift_core_e4b" : "raw_e4b") : (flip ? "raw_e4b" : "gift_core_e4b");
    wins[winner]++;

    const cj = extractJsonSafe(crit.text) || {};
    graded.push({
      id: sc.id,
      store: sc.store,
      category: sc.category,
      title: sc.title,
      winner,
      raw_scores: sRaw,
      gc_scores: sGC,
      raw_metrics: { valid: rRaw.valid_json, schema: rRaw.schema_ok, ids: `${rRaw.raw_ids_grounded}/${rRaw.raw_ids_total}`, tok: rRaw.tokens, lat_ms: rRaw.latency_ms },
      gc_metrics: { valid: rGC.valid_json, schema: rGC.schema_ok, ids: `${rGC.raw_ids_grounded}/${rGC.raw_ids_total}`, tok: rGC.tokens, lat_ms: rGC.latency_ms },
      raw_gift_bleed: flip ? Boolean(cj.b_gift_bleed) : Boolean(cj.a_gift_bleed),
      gc_gift_bleed: flip ? Boolean(cj.a_gift_bleed) : Boolean(cj.b_gift_bleed),
      raw_quote: flip ? cj.b_quote || "" : cj.a_quote || "",
      gc_quote: flip ? cj.a_quote || "" : cj.b_quote || "",
      verdict: cj.verdict || "",
    });
    console.log(`  [${i + 1}/6] ${sc.id} -> winner=${winner} | raw=${avg(Object.values(sRaw))} gc=${avg(Object.values(sGC))} | gc_bleed=${graded.at(-1).gc_gift_bleed}`);
  }

  const meanTotals = { raw_e4b: {}, gift_core_e4b: {} };
  for (const k of Object.keys(qs)) {
    meanTotals.raw_e4b[k] = Number((totals.raw_e4b[k] / graded.length).toFixed(2));
    meanTotals.gift_core_e4b[k] = Number((totals.gift_core_e4b[k] / graded.length).toFixed(2));
  }

  const report = {
    created_at: new Date().toISOString(),
    wins,
    avg_scores_0_to_4: meanTotals,
    api_usage: getUsageSummary(),
    scenarios: graded,
  };
  writeFileSync(OUT_PATH, JSON.stringify(report, null, 2), "utf-8");
  console.log("\n=== CURIOSITY EXPERIMENT REPORT ===");
  console.log(JSON.stringify({ wins, avg_scores_0_to_4: meanTotals, api_usage: report.api_usage }, null, 2));
}

function avg(arr) {
  return arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2) : "0";
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
