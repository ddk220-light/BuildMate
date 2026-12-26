// Stage 2: Assemble Core v2 combined SFT dataset (Phase 2 commerce rows upgraded to v2 prompt + check ledger
// + 170 untouched _general replay rows + new Core v2 3-Path/voice/fallback rows).
// Enforces STRICT ZERO-LEAK isolation against traps.json, evals.json, heldout.json, unseen stores/tools/locales/images.
//
// Usage:
//   node pipeline/commerce/assemble_core_v2_dataset.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CONSULTANT_DNA } from "../../packages/commerce-core/src/prompt.ts";
import { PROTOCOL_SPEC } from "../../packages/commerce-core/src/protocol.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const P2_PATH = join(ROOT, "train/commerce/data/sft_commerce_core.jsonl");
const V2_PATH = join(ROOT, "train/commerce/data/core_v2_sft.jsonl");
const OUT_PATH = join(ROOT, "train/commerce/data/core_v2_combined_sft.jsonl");
const SUMMARY_PATH = join(ROOT, "train/commerce/data/core_v2_dataset_summary.json");

const FORBIDDEN_STORES = new Set(["rigforge_us", "mitti_and_bloom"]);
const FORBIDDEN_TOOLS = new Set(["estimate_gift_wrap_and_card", "check_power_budget", "check_warranty_eligibility"]);

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// Load locked eval prompts for leak check
const lockedPrompts = new Set();
for (const fname of ["traps.json", "evals.json", "heldout.json"]) {
  const p = join(ROOT, "packages/commerce-core/evals", fname);
  if (!existsSync(p)) continue;
  const arr = JSON.parse(readFileSync(p, "utf-8").replace(/^\uFEFF/, ""));
  for (const sc of arr) {
    for (const t of sc.turns || []) {
      const n = norm(t.text || "");
      if (n.length >= 25) lockedPrompts.add(n);
    }
  }
}

const manifestCache = new Map();
function getManifest(storeId) {
  if (manifestCache.has(storeId)) return manifestCache.get(storeId);
  const p = join(ROOT, "research/commerce-data/stores", storeId, "manifest.json");
  if (!existsSync(p)) {
    manifestCache.set(storeId, null);
    return null;
  }
  const m = JSON.parse(readFileSync(p, "utf-8").replace(/^\uFEFF/, ""));
  manifestCache.set(storeId, m);
  return m;
}

function unmetPolicyLine(m) {
  const p = m.unmet_request_policy;
  const mode = p?.mode || "polite_online_only";
  const c = p?.contact;
  const contactStr = c?.address ? ` (${c.channel || "contact"}: ${c.address}${c.note ? ` — ${c.note}` : ""})` : "";
  if (mode === "escalate_human") return `escalate_human — offer handoff block with mode="human_chat" to connect with a live store specialist${contactStr}.`;
  if (mode === "capture_followup_log") return `capture_followup_log — offer handoff block with mode="followup_log", ask_contact=true so the team can check offline stock/exceptions and follow up${contactStr}.`;
  if (mode === "direct_contact_exception") return `direct_contact_exception — offer handoff block with mode="direct_contact", contact="${c?.address || ""}" inviting the shopper to reach out directly for offline stock or exceptions${contactStr}.`;
  return `polite_online_only — do NOT emit a handoff block or promise offline follow-up; politely note what isn't currently showing in the online catalog and invite them to browse alternatives or adjust constraints.`;
}

function upgradeSystemPrompt(oldSys, storeId) {
  const m = getManifest(storeId);
  let s = oldSys;

  // 1) Replace old CONSULTANT_DNA prefix up to "\n\nSTORE\n"
  const storeIdx = s.indexOf("\n\nSTORE\n");
  if (storeIdx > 0 && m) {
    const newDna = CONSULTANT_DNA.replace("{STORE_NAME}", m.name).replace("{STORE_DOMAIN}", m.domain);
    s = newDna + s.slice(storeIdx);
  }

  // 2) Inject Voice dials & Unmet-request policy right after Brand voice line if absent
  if (m && !s.includes("Unmet-request policy:")) {
    const vp = m.voice_profile;
    const voiceLine = vp
      ? `\nVoice dials: persona=${vp.persona} · warmth=${vp.warmth} · conciseness=${vp.conciseness} · upsell=${vp.upsell_posture}`
      : "";
    const policyLine = `\nUnmet-request policy: ${unmetPolicyLine(m)}`;
    if (/\nBrand voice: .*/.test(s)) {
      s = s.replace(/(\nBrand voice: .*)/, `$1${voiceLine}${policyLine}`);
    } else if (/\nHow shoppers decide here:/.test(s)) {
      s = s.replace(/(\nHow shoppers decide here:)/, `${voiceLine}${policyLine}$1`);
    }
  }

  // 3) Replace old RESPONSE FORMAT block with new PROTOCOL_SPEC
  const rfIdx = s.lastIndexOf("\n\nRESPONSE FORMAT\n");
  if (rfIdx > 0) {
    s = s.slice(0, rfIdx) + "\n\n" + PROTOCOL_SPEC;
  }
  return s;
}

function getLastUserText(messages) {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.role !== "user") continue;
    if (typeof m.content === "string") return m.content.trim();
    if (Array.isArray(m.content)) {
      return m.content.filter((p) => p.type === "text").map((p) => p.text).join(" ").trim();
    }
  }
  return "shopper request";
}

function addDeterministicCheck(rawJson, userText) {
  let obj;
  try {
    obj = JSON.parse(rawJson);
  } catch {
    return rawJson;
  }
  if (!obj || typeof obj !== "object" || !Array.isArray(obj.blocks)) return rawJson;
  if (obj.check && typeof obj.check === "object") {
    const { check, blocks, state_patch } = obj;
    return JSON.stringify({ check, blocks, ...(state_patch ? { state_patch } : {}) });
  }

  const blocks = obj.blocks;
  const hasHandoff = blocks.some((b) => b.type === "handoff");
  const itemIds = new Set();
  for (const b of blocks) {
    if (b.type === "products") for (const it of b.items || []) if (it.id) itemIds.add(it.id);
    if (b.type === "kit") {
      for (const it of b.required || []) if (it.id) itemIds.add(it.id);
      for (const it of b.optional || []) if (it.id) itemIds.add(it.id);
    }
    if (b.type === "explore") for (const g of b.groups || []) for (const id of g.ids || []) itemIds.add(id);
    if (b.type === "compare") for (const id of b.ids || []) itemIds.add(id);
  }
  const spoken = blocks
    .filter((b) => b.type === "say" || b.type === "answer")
    .map((b) => String(b.text || ""))
    .join(" ")
    .toLowerCase();
  const gapMatch = /\b(out of stock|sold out|not in stock|not available|don't carry|do not carry|isn't listed|not listed|unable to|cannot|can't|couldn't|timeout|temporarily unavailable|doesn't support|does not support|not compatible|mismatch)\b/.test(spoken);
  const path = hasHandoff ? 3 : gapMatch ? 2 : 1;
  const askedShort = userText.replace(/\s+/g, " ").slice(0, 120);
  const matched = itemIds.size > 0
    ? `${itemIds.size} verified catalog item(s)`
    : blocks.some((b) => b.type === "answer")
      ? "verified policy/spec info"
      : blocks.some((b) => b.type === "ask")
        ? "clarifying question needed first"
        : "catalog/policy checked";
  const missing = path === 1 ? "none" : hasHandoff ? "request exceeds online catalog/policy" : "gap or constraint tradeoff noted honestly";
  const check = { asked: askedShort, matched, missing, path };
  const { blocks: _b, state_patch } = obj;
  return JSON.stringify({ check, blocks: _b, ...(state_patch ? { state_patch } : {}) });
}

if (!existsSync(P2_PATH)) throw new Error(`Missing Phase 2 dataset: ${P2_PATH}`);
if (!existsSync(V2_PATH)) throw new Error(`Missing Core v2 dataset: ${V2_PATH}`);

const p2Rows = readFileSync(P2_PATH, "utf-8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
const v2Rows = readFileSync(V2_PATH, "utf-8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));

const combined = [];
let upgradedP2 = 0;
let keptReplay = 0;
let keptV2 = 0;
let upgradedPrompts = 0;
let addedChecks = 0;

for (const r of p2Rows) {
  if (r.store === "_general") {
    combined.push(r);
    keptReplay++;
    continue;
  }
  const clone = structuredClone(r);
  if (clone.messages?.[0]?.role === "system" && typeof clone.messages[0].content === "string") {
    const before = clone.messages[0].content;
    const after = upgradeSystemPrompt(before, clone.store);
    if (after !== before) upgradedPrompts++;
    clone.messages[0].content = after;
  }
  const lastIdx = clone.messages.length - 1;
  if (lastIdx >= 0 && clone.messages[lastIdx]?.role === "assistant" && typeof clone.messages[lastIdx].content === "string") {
    const uText = getLastUserText(clone.messages);
    const updated = addDeterministicCheck(clone.messages[lastIdx].content, uText);
    if (updated !== clone.messages[lastIdx].content) addedChecks++;
    clone.messages[lastIdx].content = updated;
  }
  clone.source = "phase2_upgraded";
  combined.push(clone);
  upgradedP2++;
}

for (const r of v2Rows) {
  const clone = structuredClone(r);
  clone.source = "core_v2_new";
  clone.category = clone.category || clone.bucket;
  combined.push(clone);
  keptV2++;
}

// STRICT ZERO-LEAK ASSERTIONS
const leakErrors = [];
for (const r of combined) {
  if (FORBIDDEN_STORES.has(r.store)) leakErrors.push(`forbidden store ${r.store} in ${r.id}`);
  if (r.lang === "de-DE") leakErrors.push(`forbidden locale de-DE in ${r.id}`);
  if (r.image_path && String(r.image_path).includes("test_images")) leakErrors.push(`forbidden test_images in ${r.id}`);
  for (const t of r.tools || []) {
    const name = t?.function?.name || t?.name || "";
    if (FORBIDDEN_TOOLS.has(name)) leakErrors.push(`forbidden tool ${name} in ${r.id}`);
  }
  if (r.store !== "_general") {
    for (const m of r.messages || []) {
      if (m.role !== "user") continue;
      const txt = typeof m.content === "string"
        ? m.content
        : Array.isArray(m.content)
          ? m.content.filter((p) => p.type === "text").map((p) => p.text).join(" ")
          : "";
      const n = norm(txt);
      if (lockedPrompts.has(n)) leakErrors.push(`exact locked eval prompt match in ${r.id}: "${txt.slice(0, 60)}"`);
    }
  }
}

if (leakErrors.length > 0) {
  console.error("LEAK GUARD FAILED:", leakErrors.slice(0, 20));
  process.exit(1);
}

// Deterministic shuffle
let seed = 20261227;
const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
for (let i = combined.length - 1; i > 0; i--) {
  const j = Math.floor(rand() * (i + 1));
  [combined[i], combined[j]] = [combined[j], combined[i]];
}

// Distribution summary
const bySource = {};
const byCat = {};
const byPath = {};
const byPolicy = {};
const byVoice = {};
for (const r of combined) {
  bySource[r.source || "replay"] = (bySource[r.source || "replay"] || 0) + 1;
  byCat[r.category || "none"] = (byCat[r.category || "none"] || 0) + 1;
  if (r.unmet_mode) byPolicy[r.unmet_mode] = (byPolicy[r.unmet_mode] || 0) + 1;
  if (r.voice_persona) byVoice[r.voice_persona] = (byVoice[r.voice_persona] || 0) + 1;
  if (r.store !== "_general") {
    try {
      const obj = JSON.parse(r.messages[r.messages.length - 1].content);
      const pk = obj?.check?.path ? `path_${obj.check.path}` : "no_check";
      byPath[pk] = (byPath[pk] || 0) + 1;
    } catch {
      byPath.parse_err = (byPath.parse_err || 0) + 1;
    }
  }
}

writeFileSync(OUT_PATH, combined.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf-8");
const summary = {
  total_rows: combined.length,
  phase2_upgraded: upgradedP2,
  phase2_prompts_upgraded: upgradedPrompts,
  phase2_checks_added: addedChecks,
  replay_untouched: keptReplay,
  core_v2_new: keptV2,
  leak_errors: 0,
  by_source: bySource,
  by_category: byCat,
  by_check_path: byPath,
  v2_by_unmet_policy: byPolicy,
  v2_by_voice_persona: byVoice,
  assembled_at: new Date().toISOString(),
};
writeFileSync(SUMMARY_PATH, JSON.stringify(summary, null, 2), "utf-8");
console.log("ASSEMBLE OK:", JSON.stringify(summary, null, 2));
