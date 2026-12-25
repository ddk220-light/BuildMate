// Run the 25-scenario multimodal diagnostic suite against local_llm_server.py
// using the exact shared giftEngine.ts prompts and validators.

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
import { DIAGNOSTIC_SCENARIOS } from "./diagnostic_scenarios.mjs";
import { extractJsonSafe } from "./gemini_client.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..", "..");
const DATA_ROOT = join(ROOT, "research", "studio-data");
const IMG_ROOT = join(ROOT, "research", "gemma-data", "test_images");

const SERVER_URL = process.env.LOCAL_LLM_URL || "http://127.0.0.1:8765";
const OUT_FILE = process.argv[2] || join(ROOT, "research", "gemma-data", "phase0_raw_out.json");
const LABEL = process.argv[3] || "model";

function loadStore(slug) {
  const dir = join(DATA_ROOT, slug);
  const meta = JSON.parse(readFileSync(join(dir, "store_meta.json"), "utf-8"));
  const offers = JSON.parse(readFileSync(join(dir, "offers.json"), "utf-8"));
  const tagsById = JSON.parse(readFileSync(join(dir, "gift_tags.json"), "utf-8"));
  const profile = JSON.parse(readFileSync(join(dir, "store_profile.json"), "utf-8"));
  const docs = JSON.parse(readFileSync(join(dir, "knowledge_docs.json"), "utf-8"));
  const pinPath = join(dir, "pincodes.json");
  const pincodeTable = existsSync(pinPath) ? JSON.parse(readFileSync(pinPath, "utf-8")) : null;
  return { meta, offers, tagsById, profile, docs, ctx: { pincodeTable } };
}

function loadImageDataUrl(filename) {
  const p = join(IMG_ROOT, filename);
  const b64 = readFileSync(p).toString("base64");
  const mime = filename.endsWith(".png") ? "image/png" : "image/jpeg";
  return `data:${mime};base64,${b64}`;
}

async function callLocal(system, userText, imageDataUrl = null) {
  const userContent = imageDataUrl
    ? [
        { type: "image_url", image_url: { url: imageDataUrl } },
        { type: "text", text: userText },
      ]
    : userText;

  const t0 = Date.now();
  const res = await fetch(`${SERVER_URL}/v1/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: LABEL,
      temperature: 0.2,
      max_tokens: 1600,
      messages: [
        { role: "system", content: system },
        { role: "user", content: userContent },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Local server HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const j = await res.json();
  return {
    raw: j.choices?.[0]?.message?.content || "",
    usage: j.usage || {},
    latency_ms: j.latency_ms ?? (Date.now() - t0),
  };
}

function countRawIds(parsed, allowedSet) {
  if (!parsed || typeof parsed !== "object") return { total: 0, grounded: 0 };
  const ids = [];
  for (const l of Array.isArray(parsed.lanes) ? parsed.lanes : []) {
    for (const id of Array.isArray(l?.product_ids) ? l.product_ids : []) ids.push(String(id));
  }
  for (const p of Array.isArray(parsed.picks) ? parsed.picks : []) {
    if (p?.product_id) ids.push(String(p.product_id));
  }
  if (parsed.stretch_pick?.product_id) ids.push(String(parsed.stretch_pick.product_id));
  if (parsed.bundle?.hero_product_id) ids.push(String(parsed.bundle.hero_product_id));
  for (const a of Array.isArray(parsed.bundle?.addons) ? parsed.bundle.addons : []) {
    if (a?.product_id) ids.push(String(a.product_id));
  }
  const grounded = ids.filter((id) => allowedSet.has(id)).length;
  return { total: ids.length, grounded };
}

async function main() {
  const health = await (await fetch(`${SERVER_URL}/health`)).json();
  console.log(`=== Running ${DIAGNOSTIC_SCENARIOS.length} diagnostic scenarios against ${LABEL} ===`, health);

  const stores = {};
  const results = [];
  let totTurns = 0, validJson = 0, schemaOk = 0, rawIds = 0, groundedIds = 0, repaired = 0, latSum = 0;

  for (let si = 0; si < DIAGNOSTIC_SCENARIOS.length; si++) {
    const sc = DIAGNOSTIC_SCENARIOS[si];
    if (!stores[sc.store]) stores[sc.store] = loadStore(sc.store);
    const st = stores[sc.store];

    let state = createInitialState();
    const turns = [];

    for (let ti = 0; ti < sc.events.length; ti++) {
      const ev = sc.events[ti];
      const stage = decideStage(state, ev, st.tagsById);
      const candidates = buildCandidates(stage, state, st.offers, st.tagsById, st.profile, st.docs, ev, st.ctx);
      const prompt = buildTurnPrompt(st.meta, st.profile, st.docs, state, ev, candidates);
      const imgUrl = ev.attach_image && sc.image_file ? loadImageDataUrl(sc.image_file) : null;

      // Add a short visual cue note when image is attached so the model knows a shopper photo is provided
      const userPrompt = imgUrl
        ? `SHOPPER ATTACHED A PHOTO (inspect it carefully for colors, lighting, sharpness, style, and decor vibe before answering!).\n\n${prompt.user}`
        : prompt.user;

      const resp = await callLocal(prompt.system, userPrompt, imgUrl);
      const parsed = extractJsonSafe(resp.raw);
      const isValidJson = Boolean(parsed && typeof parsed === "object");
      const reqKeys = ["stage", "message", "brief", "lanes", "picks", "bundle", "nudges"];
      const isSchemaOk = isValidJson && reqKeys.every((k) => k in parsed);
      const idStats = countRawIds(parsed, new Set(candidates.all_allowed_ids));
      const { turn, issues } = validateTurn(parsed, stage, candidates, state);

      totTurns++;
      if (isValidJson) validJson++;
      if (isSchemaOk) schemaOk++;
      rawIds += idStats.total;
      groundedIds += idStats.grounded;
      if (issues.length > 0) repaired++;
      latSum += resp.latency_ms;

      // Hydrate concise candidate names for human/judge readability
      const recNames = [];
      for (const p of turn.picks || []) {
        const c = candidates.by_id[p.product_id];
        if (c) recNames.push({ id: c.product_id, title: c.title, price: c.price_min, why: p.why_it_fits, variant: p.variant_suggestion });
      }

      turns.push({
        turn_index: ti,
        event: { type: ev.type, text: ev.text || "", fields: ev.fields || null, attached_image: Boolean(imgUrl) },
        stage,
        raw_valid_json: isValidJson,
        raw_schema_ok: isSchemaOk,
        raw_ids: idStats,
        issues,
        latency_ms: resp.latency_ms,
        usage: resp.usage,
        raw_output: resp.raw.slice(0, 2600),
        parsed_message: parsed?.message || resp.raw.slice(0, 400),
        parsed_question: parsed?.question || null,
        parsed_nudges: parsed?.nudges || [],
        parsed_stretch: parsed?.stretch_pick || null,
        hydrated_picks: recNames,
      });

      state = applyTurn(state, ev, turn, st.tagsById);
    }

    results.push({
      id: sc.id,
      store: sc.store,
      focus_skill: sc.focus_skill,
      title: sc.title,
      image_file: sc.image_file || null,
      expected_hints: sc.expected_hints,
      turns,
    });
    const scTok = turns.reduce((a, t) => a + (t.usage?.completion_tokens || 0), 0);
    const scLat = (turns.reduce((a, t) => a + (t.latency_ms || 0), 0) / 1000).toFixed(1);
    const tokPerSec = Number(scLat) > 0 ? (scTok / Number(scLat)).toFixed(1) : "?";
    console.log(`  [${si + 1}/${DIAGNOSTIC_SCENARIOS.length}] ${sc.id} (${sc.store}/${sc.focus_skill}) -> turns=${turns.length}, valid=${turns.filter(t => t.raw_valid_json).length}/${turns.length}, issues=${turns.reduce((a, t) => a + t.issues.length, 0)}, tokens=${scTok}, lat=${scLat}s (${tokPerSec} tok/s)`);

    // Save incrementally after every scenario
    const pctInc = (a, b) => (b ? Number(((a / b) * 100).toFixed(1)) : 0);
    writeFileSync(OUT_FILE, JSON.stringify({
      summary: {
        label: LABEL,
        health,
        ran_at: new Date().toISOString(),
        partial: si + 1 < DIAGNOSTIC_SCENARIOS.length,
        scenarios: results.length,
        turns: totTurns,
        valid_json_pct: pctInc(validJson, totTurns),
        schema_ok_pct: pctInc(schemaOk, totTurns),
        raw_id_grounding_pct: pctInc(groundedIds, rawIds),
        grounded_ids: `${groundedIds}/${rawIds}`,
        repair_rate_pct: pctInc(repaired, totTurns),
        avg_latency_ms: Math.round(latSum / Math.max(1, totTurns)),
      },
      results,
    }, null, 2), "utf-8");
  }

  const pct = (a, b) => (b ? Number(((a / b) * 100).toFixed(1)) : 0);
  const summary = {
    label: LABEL,
    health,
    ran_at: new Date().toISOString(),
    scenarios: results.length,
    turns: totTurns,
    valid_json_pct: pct(validJson, totTurns),
    schema_ok_pct: pct(schemaOk, totTurns),
    raw_id_grounding_pct: pct(groundedIds, rawIds),
    grounded_ids: `${groundedIds}/${rawIds}`,
    repair_rate_pct: pct(repaired, totTurns),
    avg_latency_ms: Math.round(latSum / Math.max(1, totTurns)),
  };

  writeFileSync(OUT_FILE, JSON.stringify({ summary, results }, null, 2), "utf-8");
  console.log(`\nSUMMARY ${LABEL}:`, JSON.stringify(summary));
  console.log(`Wrote ${OUT_FILE}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
