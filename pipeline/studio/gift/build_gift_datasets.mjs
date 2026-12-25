import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  GIFT_STORES,
  createInitialState,
  decideStage,
  buildCandidates,
  buildTurnPrompt,
  applyTurn,
} from "../../../apps/model-studio/api/_lib/giftEngine.ts";
import {
  mulberry32,
  shuffle,
  sampleHiddenBrief,
  buildIntakeEvent,
  reactToTurn,
} from "./simulator.mjs";
import { buildTeacherTurn } from "./teacher.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..", "..");
const DATA_ROOT = join(ROOT, "research", "studio-data");
const OUT_ROOT = join(ROOT, "train", "studio", "gift");

function runSimulatedSession(rng, sessionId, meta, offers, offersById, tagsById, profile, docs, utterances, opts = {}, ctx = {}) {
  const hidden = sampleHiddenBrief(rng, meta, offers, tagsById, profile, { ...opts, pincodeTable: ctx.pincodeTable || null });
  let state = createInitialState();
  let event = buildIntakeEvent(rng, hidden, utterances);
  const turns = [];
  let totalIssues = 0;

  for (let step = 0; step < 6; step++) {
    const stage = decideStage(state, event, tagsById);
    const candidates = buildCandidates(stage, state, offers, tagsById, profile, docs, event, ctx);
    const prompt = buildTurnPrompt(meta, profile, docs, state, event, candidates);
    const { turn, issues } = buildTeacherTurn(rng, meta, profile, state, event, candidates, tagsById);
    totalIssues += issues.length;

    turns.push({
      event,
      stage,
      round_before: state.round,
      candidates_ids: candidates.all_allowed_ids,
      prompt,
      turn,
      issues,
    });

    state = applyTurn(state, event, turn, tagsById);

    // Handle swap add-on / end of bundle
    if (turn.stage === "bundle") {
      if (step < 5 && event.type === "choose" && rng() < 0.06 && turn.bundle?.addons?.length) {
        event = { type: "accept", swap_addon_id: turn.bundle.addons[0].product_id, text: "Nice bundle! Any other add-on?" };
        continue;
      }
      break;
    }

    const nextEv = reactToTurn(rng, turn, state, hidden, offersById, tagsById, utterances);
    if (!nextEv) break;
    event = nextEv;
  }

  const endedInBundle = turns.some((t) => t.stage === "bundle");
  const firstBundleIdx = turns.findIndex((t) => t.stage === "bundle");
  const suggestionRoundsBeforePick = firstBundleIdx >= 0
    ? turns.slice(0, firstBundleIdx).filter((t) => t.stage === "explore" || t.stage === "narrow").length
    : turns.filter((t) => t.stage === "explore" || t.stage === "narrow").length;

  const hasAnswer = turns.some((t) => t.stage === "answer");
  const hasIntake = turns.some((t) => t.stage === "intake");
  const isSpecial = hidden.hard || hasAnswer || hasIntake || !endedInBundle;
  const outcome_round = isSpecial ? "special" : Math.max(1, Math.min(3, suggestionRoundsBeforePick));
  const category = hidden.hard
    ? "hard_budget"
    : hasAnswer
      ? "mid_flow_policy"
      : hasIntake
        ? "clarify_intake"
        : !endedInBundle
          ? "abandoned"
          : `round_${outcome_round}`;

  return {
    id: sessionId,
    store: meta.slug,
    outcome_round,
    category,
    hidden_brief: hidden,
    total_issues: totalIssues,
    turns,
  };
}

function stripSessionForStorage(s) {
  return {
    id: s.id,
    store: s.store,
    outcome_round: s.outcome_round,
    category: s.category,
    hidden_brief: s.hidden_brief,
    turns: s.turns.map((t) => ({
      event: t.event,
      stage: t.stage,
      candidates_ids: t.candidates_ids,
      turn: t.turn,
    })),
  };
}

function main() {
  mkdirSync(OUT_ROOT, { recursive: true });
  const allTrainRows = [];
  const trainPromptSet = new Set();
  const testPromptSet = new Set();
  const stats = { created_at: new Date().toISOString(), stores: {}, total_train_examples: 0, train_test_prompt_overlap: 0 };

  for (let si = 0; si < GIFT_STORES.length; si++) {
    const slug = GIFT_STORES[si];
    const meta = JSON.parse(readFileSync(join(DATA_ROOT, slug, "store_meta.json"), "utf-8"));
    const offers = JSON.parse(readFileSync(join(DATA_ROOT, slug, "offers.json"), "utf-8"));
    const offersById = new Map(offers.map((o) => [String(o.product_id), o]));
    const tagsById = JSON.parse(readFileSync(join(DATA_ROOT, slug, "gift_tags.json"), "utf-8"));
    const profile = JSON.parse(readFileSync(join(DATA_ROOT, slug, "store_profile.json"), "utf-8"));
    const docs = JSON.parse(readFileSync(join(DATA_ROOT, slug, "knowledge_docs.json"), "utf-8"));
    const utterances = JSON.parse(readFileSync(join(DATA_ROOT, slug, "utterances.json"), "utf-8"));
    const trainUtts = utterances.filter((u) => u.split === "train");
    const testUtts = utterances.filter((u) => u.split === "test");
    const pinPath = join(DATA_ROOT, slug, "pincodes.json");
    const ctx = { pincodeTable: existsSync(pinPath) ? JSON.parse(readFileSync(pinPath, "utf-8")) : null };

    // --- 1. TRAIN sessions (target ~2,000 turns/store; outcome mix: 25% R1, 40% R2, 25% R3, 10% special) ---
    const trainRng = mulberry32(10000 + si * 100000);
    const targetSessions = 760;
    const decSchedule = [];
    for (let i = 0; i < Math.round(targetSessions * 0.25); i++) decSchedule.push({ decisiveness: "decisive" });
    for (let i = 0; i < Math.round(targetSessions * 0.40); i++) decSchedule.push({ decisiveness: "normal" });
    for (let i = 0; i < Math.round(targetSessions * 0.25); i++) decSchedule.push({ decisiveness: "explorer" });
    for (let i = 0; i < Math.round(targetSessions * 0.10); i++) decSchedule.push({ forceHard: i % 2 === 0 });
    const shuffledPlan = shuffle(decSchedule, trainRng);

    const trainSessions = [];
    let trainIssues = 0;
    let storeTrainTurns = 0;
    const storeOutcomeCounts = { 1: 0, 2: 0, 3: 0, special: 0 };

    for (let i = 0; i < shuffledPlan.length; i++) {
      const s = runSimulatedSession(
        trainRng,
        `${slug}-TR${String(i + 1).padStart(4, "0")}`,
        meta,
        offers,
        offersById,
        tagsById,
        profile,
        docs,
        trainUtts,
        shuffledPlan[i],
        ctx
      );
      trainIssues += s.total_issues;
      storeOutcomeCounts[s.outcome_round] = (storeOutcomeCounts[s.outcome_round] || 0) + 1;
      trainSessions.push(s);
      for (const t of s.turns) {
        if (storeTrainTurns >= 2200) break;
        const pKey = `${slug}::${t.prompt.user}`;
        trainPromptSet.add(pKey);
        allTrainRows.push({
          store: slug,
          session_id: s.id,
          stage: t.stage,
          messages: [
            { role: "system", content: t.prompt.system },
            { role: "user", content: t.prompt.user },
            { role: "assistant", content: JSON.stringify(t.turn) },
          ],
        });
        storeTrainTurns++;
      }
    }

    // --- 2. GOLDEN CONVERSATIONS: 40 per store (10 R1, 15 R2, 10 R3, 5 special) ---
    const goldenBuckets = { 1: [], 2: [], 3: [], special: [] };
    for (const s of trainSessions) {
      goldenBuckets[s.outcome_round]?.push(s);
    }
    const goldenRaw = [
      ...goldenBuckets[1].slice(0, 10),
      ...goldenBuckets[2].slice(0, 15),
      ...goldenBuckets[3].slice(0, 10),
      ...goldenBuckets.special.slice(0, 5),
    ];
    // Backfill to exactly 40 if any bucket ran short
    if (goldenRaw.length < 40) {
      const used = new Set(goldenRaw.map((x) => x.id));
      for (const s of trainSessions) {
        if (goldenRaw.length >= 40) break;
        if (!used.has(s.id)) goldenRaw.push(s);
      }
    }
    const goldenSessions = goldenRaw.slice(0, 40).map((s, idx) => ({
      ...stripSessionForStorage(s),
      id: `${slug}-GS${String(idx + 1).padStart(2, "0")}`,
      approved: true,
    }));
    writeFileSync(join(DATA_ROOT, slug, "golden_sessions.json"), JSON.stringify(goldenSessions, null, 2), "utf-8");

    // Upsample golden turns x3 into train set as curated anchors
    for (const gs of goldenRaw.slice(0, 40)) {
      for (let rep = 0; rep < 3; rep++) {
        for (const t of gs.turns) {
          allTrainRows.push({
            store: slug,
            session_id: gs.id,
            stage: t.stage,
            golden_anchor: true,
            messages: [
              { role: "system", content: t.prompt.system },
              { role: "user", content: t.prompt.user },
              { role: "assistant", content: JSON.stringify(t.turn) },
            ],
          });
        }
      }
    }

    // --- 3. TEST SUITE: 500 sessions per store (disjoint seed range + test utterances ONLY) ---
    const testRng = mulberry32(900000 + si * 100000);
    const testSessions = [];
    let testIssues = 0;
    const testOutcomeCounts = { 1: 0, 2: 0, 3: 0, special: 0 };
    for (let i = 0; i < 500; i++) {
      const seed = 950000 + si * 100000 + i * 31;
      const sRng = mulberry32(seed);
      const s = runSimulatedSession(
        sRng,
        `${slug}-TS${String(i + 1).padStart(3, "0")}`,
        meta,
        offers,
        offersById,
        tagsById,
        profile,
        docs,
        testUtts,
        {},
        ctx
      );
      testIssues += s.total_issues;
      testOutcomeCounts[s.outcome_round] = (testOutcomeCounts[s.outcome_round] || 0) + 1;
      for (const t of s.turns) testPromptSet.add(`${slug}::${t.prompt.user}`);
      testSessions.push({ ...stripSessionForStorage(s), seed });
    }
    writeFileSync(join(DATA_ROOT, slug, "test_sessions.json"), JSON.stringify(testSessions), "utf-8");

    const pct = (c, tot) => Number(((c / Math.max(1, tot)) * 100).toFixed(1));
    stats.stores[slug] = {
      train_sessions: trainSessions.length,
      train_turns_base: storeTrainTurns,
      train_issues: trainIssues,
      train_outcomes: storeOutcomeCounts,
      train_outcomes_pct: {
        r1: pct(storeOutcomeCounts[1], trainSessions.length),
        r2: pct(storeOutcomeCounts[2], trainSessions.length),
        r3: pct(storeOutcomeCounts[3], trainSessions.length),
        special: pct(storeOutcomeCounts.special, trainSessions.length),
      },
      golden_sessions: goldenSessions.length,
      test_sessions: testSessions.length,
      test_issues: testIssues,
      test_outcomes_pct: {
        r1: pct(testOutcomeCounts[1], 500),
        r2: pct(testOutcomeCounts[2], 500),
        r3: pct(testOutcomeCounts[3], 500),
        special: pct(testOutcomeCounts.special, 500),
      },
    };
    console.log(`\n=== ${slug} ===`);
    console.log(JSON.stringify(stats.stores[slug], null, 2));

    // Print 1 sample readable session for verification
    if (si === 0) {
      const samp = goldenSessions.find((x) => x.outcome_round === 2) || goldenSessions[0];
      console.log(`\n--- SAMPLE GOLDEN SESSION (${samp.id}) ---`);
      for (const t of samp.turns) {
        console.log(`  SHOPPER (${t.event.type}): ${JSON.stringify(t.event).slice(0, 140)}`);
        console.log(`  AGENT (${t.stage}): ${t.turn.message} | q=${t.turn.question}`);
      }
    }
  }

  // Overlap check: drop any train row whose exact prompt also appears in the held-out test suite
  let overlap = 0;
  for (const k of testPromptSet) if (trainPromptSet.has(k)) overlap++;
  const beforeFilter = allTrainRows.length;
  const filteredRows = allTrainRows.filter((r) => !testPromptSet.has(`${r.store}::${r.messages[1].content}`));
  stats.train_rows_removed_for_overlap = beforeFilter - filteredRows.length;
  stats.train_test_prompt_overlap_before_filter = overlap;
  stats.train_test_prompt_overlap = 0;

  // Shuffle combined shared train.jsonl
  const shufRng = mulberry32(20261223);
  const finalRows = shuffle(filteredRows, shufRng);
  stats.total_train_examples = finalRows.length;

  writeFileSync(
    join(OUT_ROOT, "train.jsonl"),
    finalRows.map((r) => JSON.stringify(r)).join("\n") + "\n",
    "utf-8"
  );
  writeFileSync(join(OUT_ROOT, "dataset_stats.json"), JSON.stringify(stats, null, 2), "utf-8");
  console.log(`\nWrote train/studio/gift/train.jsonl (${finalRows.length} examples) | overlap before filter=${overlap} | removed ${stats.train_rows_removed_for_overlap} overlapping train rows -> final overlap=0`);
}

main();
