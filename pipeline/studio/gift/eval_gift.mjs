import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  GIFT_STORES,
  createInitialState,
  decideStage,
  buildCandidates,
  buildTurnPrompt,
  validateTurn,
  applyTurn,
} from "../../../apps/model-studio/api/_lib/giftEngine.ts";
import {
  mulberry32,
  computeUtility,
  buildIntakeEvent,
  reactToTurn,
} from "./simulator.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..", "..");
const DATA_ROOT = join(ROOT, "research", "studio-data");
const SECRETS_PATH = join(ROOT, "deploy", "modal-studio", ".secrets.local");
const LLM_BASE = "https://ddk220-light--buildmate-model-studio-llm-serve.us-east.modal.run/v1";

const CONCURRENCY = Number(process.env.EVAL_CONCURRENCY || 12);
const CANDIDATE_MODEL = process.env.CANDIDATE_MODEL || "gift-skill-v1";
const BASE_LIMIT = Number(process.env.BASE_LIMIT || 150);
const CAND_LIMIT = Number(process.env.CAND_LIMIT || 500);

function getApiKey() {
  const txt = readFileSync(SECRETS_PATH, "utf-8");
  const m = txt.match(/STUDIO_API_KEY\s*=\s*(.+)/);
  if (!m) throw new Error("STUDIO_API_KEY missing in .secrets.local");
  return m[1].trim().replace(/^["']|["']$/g, "");
}

function extractJsonObject(raw) {
  if (!raw) return null;
  const s = String(raw).trim();
  const start = s.indexOf("{");
  if (start === -1) return null;
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = start; i < s.length; i++) {
    const ch = s[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(s.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

async function callModel(apiKey, model, system, user) {
  const body = JSON.stringify({
    model,
    temperature: 0.2,
    max_tokens: 900,
    stop: ["<|im_end|>", "<|im_start|>"],
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  });
  let lastErr = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 90000);
    const t0 = Date.now();
    try {
      const res = await fetch(`${LLM_BASE}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body,
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (res.status === 503 || res.status === 429 || res.status >= 500) {
        await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 120)}`);
      const j = await res.json();
      return {
        raw: j?.choices?.[0]?.message?.content || "",
        usage: j?.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
        latency_ms: Date.now() - t0,
      };
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    }
  }
  throw lastErr || new Error("LLM call failed");
}

function measureRawTurn(rawParsed, stage, candidates, state, offersById, tagsById, profile, hidden) {
  const validJson = Boolean(rawParsed && typeof rawParsed === "object");
  const requiredKeys = ["stage", "message", "brief", "lanes", "picks", "bundle", "nudges"];
  const schemaOk = validJson && requiredKeys.every((k) => k in rawParsed);
  const allowed = new Set(candidates.all_allowed_ids);

  let rawIds = 0;
  let groundedIds = 0;
  let budgetTotal = 0;
  let budgetOk = 0;
  let laneDivOk = null;
  let reactOk = null;
  let bundleValid = null;
  let alignTotal = 0;
  let alignOk = 0;

  const checkId = (id) => {
    const s = String(id || "");
    if (!s) return;
    rawIds++;
    if (allowed.has(s)) groundedIds++;
  };

  if (validJson) {
    if (stage === "explore" && Array.isArray(rawParsed.lanes)) {
      const vibes = new Set();
      for (const l of rawParsed.lanes) {
        if (l?.vibe) vibes.add(String(l.vibe).toLowerCase());
        for (const id of Array.isArray(l?.product_ids) ? l.product_ids : []) checkId(id);
      }
      laneDivOk = vibes.size >= Math.min(3, candidates.lanes.length);
    }
    if (stage === "narrow") {
      const cap = typeof state.brief.budget_max === "number" ? state.brief.budget_max : null;
      const rejSet = new Set(state.rejected.map(String));
      const likedVibes = new Set(state.brief.vibes_liked || []);
      let reShownRejected = false;
      let matchedLikedVibe = likedVibes.size === 0;
      for (const p of Array.isArray(rawParsed.picks) ? rawParsed.picks : []) {
        const pid = String(p?.product_id || "");
        checkId(pid);
        if (rejSet.has(pid)) reShownRejected = true;
        const o = offersById.get(pid);
        const t = tagsById[pid];
        if (o) {
          if (cap !== null) {
            budgetTotal++;
            if (o.price_min <= cap) budgetOk++;
          }
          alignTotal++;
          if (profile.hero_kinds.includes(o.enriched?.product_kind) || (t?.vibes || []).some((v) => profile.signature_vibes.includes(v))) {
            alignOk++;
          }
          if ((t?.vibes || []).some((v) => likedVibes.has(v))) matchedLikedVibe = true;
        }
      }
      if (rawParsed.stretch_pick?.product_id) {
        const spid = String(rawParsed.stretch_pick.product_id);
        checkId(spid);
        const o = offersById.get(spid);
        if (o && cap !== null) {
          budgetTotal++;
          if (o.price_min <= Math.round(cap * 1.25)) budgetOk++;
        }
      }
      reactOk = !reShownRejected && matchedLikedVibe;
    }
    if (stage === "bundle" && rawParsed.bundle && typeof rawParsed.bundle === "object") {
      const hid = String(rawParsed.bundle.hero_product_id || "");
      checkId(hid);
      const addons = Array.isArray(rawParsed.bundle.addons) ? rawParsed.bundle.addons : [];
      let allAddonsValid = true;
      for (const a of addons) {
        const aid = String(a?.product_id || "");
        checkId(aid);
        if (!allowed.has(aid)) allAddonsValid = false;
      }
      bundleValid = hid === String(candidates.hero?.product_id || "") && allAddonsValid;
    }
  }

  let briefAcc = null;
  if (validJson && rawParsed.brief && typeof rawParsed.brief === "object") {
    const rOk = !hidden.recipient || rawParsed.brief.recipient === hidden.recipient;
    const oOk = !hidden.occasion || rawParsed.brief.occasion === hidden.occasion;
    briefAcc = Boolean(rOk && oOk);
  }

  return {
    validJson,
    schemaOk,
    rawIds,
    groundedIds,
    budgetTotal,
    budgetOk,
    laneDivOk,
    reactOk,
    bundleValid,
    alignTotal,
    alignOk,
    briefAcc,
  };
}

async function runClosedLoopSession(apiKey, model, testSess, meta, offers, offersById, tagsById, profile, docs, testUtts, ctx = {}) {
  const rng = mulberry32(testSess.seed || 12345);
  const hidden = testSess.hidden_brief;
  let state = createInitialState();
  let event = testSess.turns?.[0]?.event || buildIntakeEvent(rng, hidden, testUtts);
  const transcript = [];
  const turnMetrics = [];
  let totalTokens = 0;
  let totalLatency = 0;
  let repairs = 0;

  for (let step = 0; step < 6; step++) {
    const stage = decideStage(state, event, tagsById);
    const candidates = buildCandidates(stage, state, offers, tagsById, profile, docs, event, ctx);
    const prompt = buildTurnPrompt(meta, profile, docs, state, event, candidates);

    const res = await callModel(apiKey, model, prompt.system, prompt.user);
    totalTokens += Number(res.usage?.total_tokens || 0);
    totalLatency += res.latency_ms;
    const rawParsed = extractJsonObject(res.raw);
    const rawM = measureRawTurn(rawParsed, stage, candidates, state, offersById, tagsById, profile, hidden);
    turnMetrics.push(rawM);

    const { turn, issues } = validateTurn(rawParsed, stage, candidates, state);
    if (issues.length > 0) repairs++;

    transcript.push({ event, stage, raw_valid_json: rawM.validJson, issues, turn });
    state = applyTurn(state, event, turn, tagsById);

    if (turn.stage === "bundle") break;
    const nextEv = reactToTurn(rng, turn, state, hidden, offersById, tagsById, testUtts);
    if (!nextEv) break;
    event = nextEv;
  }

  const bundleTurn = transcript.find((t) => t.stage === "bundle");
  const chosenId = bundleTurn?.turn?.bundle?.hero_product_id || null;
  const chosenUtility = chosenId && offersById.has(chosenId)
    ? computeUtility(offersById.get(chosenId), tagsById[chosenId], hidden)
    : 0;
  const roundsToPick = bundleTurn
    ? transcript.slice(0, transcript.indexOf(bundleTurn)).filter((t) => t.stage === "explore" || t.stage === "narrow").length
    : null;
  const successAt3 = Boolean(chosenId && chosenUtility >= 0.7 && roundsToPick !== null && roundsToPick <= 3);

  return {
    id: testSess.id,
    seed: testSess.seed,
    hidden_brief: hidden,
    chosen_id: chosenId,
    chosen_utility: chosenUtility,
    rounds_to_pick: roundsToPick,
    success_at_3: successAt3,
    abandoned: !bundleTurn,
    repairs,
    turns_count: transcript.length,
    total_tokens: totalTokens,
    total_latency_ms: totalLatency,
    turn_metrics: turnMetrics,
    transcript,
  };
}

function aggregateMetrics(label, results) {
  const n = results.length || 1;
  let turns = 0, vJson = 0, schema = 0, rawIds = 0, gIds = 0, bTot = 0, bOk = 0;
  let lTot = 0, lOk = 0, rTot = 0, rOk = 0, bnTot = 0, bnOk = 0, aTot = 0, aOk = 0, brTot = 0, brOk = 0;
  let repairedTurns = 0, tokSum = 0, latSum = 0;
  const outcomes = { 1: 0, 2: 0, 3: 0, abandoned: 0 };
  let succ = 0, pickedRoundsSum = 0, pickedCount = 0;

  for (const r of results) {
    if (r.success_at_3) succ++;
    if (r.abandoned) outcomes.abandoned++;
    else if (r.rounds_to_pick !== null) {
      const k = Math.max(1, Math.min(3, r.rounds_to_pick));
      outcomes[k] = (outcomes[k] || 0) + 1;
      pickedRoundsSum += r.rounds_to_pick;
      pickedCount++;
    }
    tokSum += r.total_tokens;
    latSum += r.total_latency_ms;
    repairedTurns += r.repairs;
    for (const m of r.turn_metrics) {
      turns++;
      if (m.validJson) vJson++;
      if (m.schemaOk) schema++;
      rawIds += m.rawIds;
      gIds += m.groundedIds;
      bTot += m.budgetTotal;
      bOk += m.budgetOk;
      if (m.laneDivOk !== null) { lTot++; if (m.laneDivOk) lOk++; }
      if (m.reactOk !== null) { rTot++; if (m.reactOk) rOk++; }
      if (m.bundleValid !== null) { bnTot++; if (m.bundleValid) bnOk++; }
      aTot += m.alignTotal;
      aOk += m.alignOk;
      if (m.briefAcc !== null) { brTot++; if (m.briefAcc) brOk++; }
    }
  }
  const pct = (a, b) => (b ? Number(((a / b) * 100).toFixed(1)) : 0);
  return {
    label,
    sessions: results.length,
    turns,
    valid_json_pct: pct(vJson, turns),
    schema_ok_pct: pct(schema, turns),
    id_grounding_pct: pct(gIds, rawIds),
    grounded_ids: `${gIds}/${rawIds}`,
    budget_ok_pct: pct(bOk, bTot),
    lane_diversity_pct: pct(lOk, lTot),
    reaction_adherence_pct: pct(rOk, rTot),
    bundle_valid_pct: pct(bnOk, bnTot),
    store_alignment_pct: pct(aOk, aTot),
    brief_accuracy_pct: pct(brOk, brTot),
    repair_rate_pct: pct(repairedTurns, turns),
    success_at_3_pct: pct(succ, n),
    abandon_rate_pct: pct(outcomes.abandoned, n),
    avg_rounds_to_pick: pickedCount ? Number((pickedRoundsSum / pickedCount).toFixed(2)) : 0,
    outcome_rounds: outcomes,
    avg_tokens_per_session: Math.round(tokSum / n),
    avg_latency_ms_per_session: Math.round(latSum / n),
  };
}

async function runPool(items, concurrency, fn, label) {
  const out = new Array(items.length);
  let idx = 0;
  let done = 0;
  const t0 = Date.now();
  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= items.length) break;
      out[i] = await fn(items[i], i);
      done++;
      if (done % 25 === 0 || done === items.length) {
        console.log(`  [${label}] ${done}/${items.length} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));
  return out;
}

async function evalStore(apiKey, slug) {
  const meta = JSON.parse(readFileSync(join(DATA_ROOT, slug, "store_meta.json"), "utf-8"));
  const offers = JSON.parse(readFileSync(join(DATA_ROOT, slug, "offers.json"), "utf-8"));
  const offersById = new Map(offers.map((o) => [String(o.product_id), o]));
  const tagsById = JSON.parse(readFileSync(join(DATA_ROOT, slug, "gift_tags.json"), "utf-8"));
  const profile = JSON.parse(readFileSync(join(DATA_ROOT, slug, "store_profile.json"), "utf-8"));
  const docs = JSON.parse(readFileSync(join(DATA_ROOT, slug, "knowledge_docs.json"), "utf-8"));
  const utterances = JSON.parse(readFileSync(join(DATA_ROOT, slug, "utterances.json"), "utf-8"));
  const testUtts = utterances.filter((u) => u.split === "test");
  const testSessions = JSON.parse(readFileSync(join(DATA_ROOT, slug, "test_sessions.json"), "utf-8"));
  const pinPath = join(DATA_ROOT, slug, "pincodes.json");
  const ctx = { pincodeTable: existsSync(pinPath) ? JSON.parse(readFileSync(pinPath, "utf-8")) : null };

  const candItems = testSessions.slice(0, CAND_LIMIT);
  const baseItems = testSessions.slice(0, BASE_LIMIT);

  console.log(`\n=== Closed-Loop Eval: ${slug} | candidate=${CANDIDATE_MODEL} (${candItems.length}) | base (${baseItems.length}) ===`);

  const candRes = await runPool(
    candItems,
    CONCURRENCY,
    (s) => runClosedLoopSession(apiKey, CANDIDATE_MODEL, s, meta, offers, offersById, tagsById, profile, docs, testUtts, ctx),
    `${slug}:${CANDIDATE_MODEL}`
  );
  const candMetrics = aggregateMetrics(CANDIDATE_MODEL, candRes);
  console.log(`  CANDIDATE ${slug}:`, JSON.stringify(candMetrics));

  const baseRes = await runPool(
    baseItems,
    CONCURRENCY,
    (s) => runClosedLoopSession(apiKey, "base", s, meta, offers, offersById, tagsById, profile, docs, testUtts, ctx),
    `${slug}:base`
  );
  const baseMetrics = aggregateMetrics("base", baseRes);
  console.log(`  BASE ${slug}:`, JSON.stringify(baseMetrics));

  // Save 40 paired replays (base vs candidate on same session seed)
  const replays = baseRes.slice(0, 40).map((b, i) => {
    const c = candRes[i];
    return {
      id: b.id,
      seed: b.seed,
      hidden_brief: b.hidden_brief,
      base: {
        success_at_3: b.success_at_3,
        chosen_utility: b.chosen_utility,
        rounds_to_pick: b.rounds_to_pick,
        abandoned: b.abandoned,
        transcript: b.transcript.map((t) => ({
          stage: t.stage,
          event: t.event,
          raw_valid_json: t.raw_valid_json,
          issues: t.issues,
          message: t.turn.message,
          question: t.turn.question,
          lanes: t.turn.lanes,
          picks: t.turn.picks,
          stretch_pick: t.turn.stretch_pick,
          bundle: t.turn.bundle,
        })),
      },
      candidate: {
        success_at_3: c.success_at_3,
        chosen_utility: c.chosen_utility,
        rounds_to_pick: c.rounds_to_pick,
        abandoned: c.abandoned,
        transcript: c.transcript.map((t) => ({
          stage: t.stage,
          event: t.event,
          raw_valid_json: t.raw_valid_json,
          issues: t.issues,
          message: t.turn.message,
          question: t.turn.question,
          lanes: t.turn.lanes,
          picks: t.turn.picks,
          stretch_pick: t.turn.stretch_pick,
          bundle: t.turn.bundle,
        })),
      },
      judge: null,
    };
  });

  const report = {
    store: slug,
    candidate_model: CANDIDATE_MODEL,
    base_model: "base",
    evaluated_at: new Date().toISOString(),
    base_metrics: baseMetrics,
    candidate_metrics: candMetrics,
    judge_summary: null,
    replays,
  };
  const outPath = join(DATA_ROOT, slug, "gift_eval_report.json");
  writeFileSync(outPath, JSON.stringify(report, null, 2), "utf-8");
  console.log(`  Wrote ${outPath}`);
}

async function main() {
  const apiKey = getApiKey();
  const only = process.argv.slice(2);
  const slugs = only.length ? only : [...GIFT_STORES];
  for (const s of slugs) await evalStore(apiKey, s);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
