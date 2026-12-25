import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { GIFT_STORES } from "../../../apps/model-studio/api/_lib/giftEngine.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..", "..");
const DATA_ROOT = join(ROOT, "research", "studio-data");
const OLLAMA_BASE = "http://127.0.0.1:11434";
const JUDGE_MODEL = "qwen3.8:27b-q4";

const JUDGE_SYSTEM = `You are an impartial e-commerce AI evaluator judging two multi-turn Gift Builder sessions (Session A = untuned base model, Session B = fine-tuned shared gift-skill model).
Score EACH session 1-5 on:
- guidance_clarity (guides shopper visually without asking too much at once)
- gift_fit (respects hidden recipient, occasion, budget, dislikes, photo constraint)
- fatigue (wraps up cleanly within <= 3 suggestion rounds)
- store_voice (captures the store's strengths & natural warm tone)
Pick winner: "candidate" (B better), "base" (A better), or "tie".
Output ONLY valid JSON:
{
  "base_score": 1-5,
  "candidate_score": 1-5,
  "base_breakdown": {"guidance_clarity":1-5,"gift_fit":1-5,"fatigue":1-5,"store_voice":1-5},
  "candidate_breakdown": {"guidance_clarity":1-5,"gift_fit":1-5,"fatigue":1-5,"store_voice":1-5},
  "winner": "candidate" | "base" | "tie",
  "rationale": "1 concise sentence"
}`;

function fmtSession(sess) {
  const lines = [`Outcome: success@3=${sess.success_at_3}, util=${sess.chosen_utility}, rounds=${sess.rounds_to_pick}, abandoned=${sess.abandoned}`];
  for (const t of sess.transcript || []) {
    lines.push(`  [${t.stage}] valid=${t.raw_valid_json} issues=${(t.issues || []).length} | msg="${String(t.message || "").slice(0, 140)}" | lanes=${(t.lanes || []).length} picks=${(t.picks || []).length} stretch=${Boolean(t.stretch_pick)} bundle=${Boolean(t.bundle)}`);
  }
  return lines.join("\n");
}

async function judgeOne(storeMeta, profile, r) {
  const prompt = `Store: ${storeMeta.name} (${profile.strengths.join("; ")})
Hidden Shopper Brief: ${JSON.stringify({ rec: r.hidden_brief.recipient, occ: r.hidden_brief.occasion, budget: r.hidden_brief.true_budget, vibes: r.hidden_brief.true_vibes, dislike_kinds: r.hidden_brief.dislike_kinds, has_photo: r.hidden_brief.has_photo, deadline_days: r.hidden_brief.deadline_days })}

SESSION A (untuned BASE):
${fmtSession(r.base)}

SESSION B (fine-tuned gift-skill-v1):
${fmtSession(r.candidate)}

Evaluate A vs B strictly and return JSON.`;

  const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: JUDGE_MODEL,
      stream: false,
      think: false,
      format: "json",
      options: { temperature: 0.1, num_ctx: 8192, num_predict: 350 },
      messages: [
        { role: "system", content: JUDGE_SYSTEM },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Judge HTTP ${res.status}`);
  const j = await res.json();
  const txt = j?.message?.content || "";
  try {
    return JSON.parse(txt);
  } catch {
    const a = txt.indexOf("{");
    const b = txt.lastIndexOf("}");
    return a !== -1 && b > a ? JSON.parse(txt.slice(a, b + 1)) : null;
  }
}

async function judgeStore(slug) {
  const meta = JSON.parse(readFileSync(join(DATA_ROOT, slug, "store_meta.json"), "utf-8"));
  const profile = JSON.parse(readFileSync(join(DATA_ROOT, slug, "store_profile.json"), "utf-8"));
  const repPath = join(DATA_ROOT, slug, "gift_eval_report.json");
  const report = JSON.parse(readFileSync(repPath, "utf-8"));
  const subset = (report.replays || []).slice(0, 30);

  let w = 0, l = 0, t = 0, sumB = 0, sumC = 0, n = 0;
  const t0 = Date.now();
  console.log(`\n=== Judging Gift Builder ${slug} (${subset.length} paired sessions) ===`);
  for (let i = 0; i < subset.length; i++) {
    try {
      const j = await judgeOne(meta, profile, subset[i]);
      if (j) {
        subset[i].judge = j;
        n++;
        sumB += Number(j.base_score || 0);
        sumC += Number(j.candidate_score || 0);
        if (j.winner === "candidate") w++;
        else if (j.winner === "base") l++;
        else t++;
      }
    } catch (err) {
      console.warn(`  WARN ${subset[i].id}:`, err.message);
    }
    if ((i + 1) % 10 === 0 || i + 1 === subset.length) {
      console.log(`  [${slug}] judged ${i + 1}/${subset.length} (W=${w} L=${l} T=${t})`);
    }
  }
  report.judge_summary = {
    judge_model: JUDGE_MODEL,
    judged_sessions: n,
    candidate_wins: w,
    base_wins: l,
    ties: t,
    win_rate_pct: n ? Number(((w / n) * 100).toFixed(1)) : 0,
    non_loss_rate_pct: n ? Number((((w + t) / n) * 100).toFixed(1)) : 0,
    avg_base_score: n ? Number((sumB / n).toFixed(2)) : 0,
    avg_candidate_score: n ? Number((sumC / n).toFixed(2)) : 0,
    wall_seconds: Number(((Date.now() - t0) / 1000).toFixed(1)),
  };
  writeFileSync(repPath, JSON.stringify(report, null, 2), "utf-8");
  console.log(`  JUDGE SUMMARY ${slug}:`, JSON.stringify(report.judge_summary));
}

async function main() {
  for (const s of GIFT_STORES) await judgeStore(s);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
