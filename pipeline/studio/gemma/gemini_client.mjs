// Reusable Gemini API client (Interactions API v1 + Decisions API v1beta)
// Never prints or logs API keys. Tracks token usage and estimated USD cost.

import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..", "..");

const KEY_CANDIDATES = [
  join(ROOT, "deploy", "modal-studio", ".gemini_key.local"),
  join(ROOT, "GEMINI_API_KEY.txt.txt"),
  join(ROOT, "GEMINI_API_KEY.txt"),
];

// Conservative USD per 1M token pricing estimates (updated when known; flagged as estimate)
const PRICING_PER_1M = {
  "gemini-4-neon": { input: 2.0, output: 10.0 },
  "gemini-helium": { input: 0.5, output: 2.5 },
  "gemini-decision-2": { input: 0.1, output: 0.0 },
  "gemini-decision-1": { input: 0.1, output: 0.0 },
};

const usageTotals = {
  calls: 0,
  by_model: {},
};

let cachedKey = null;

export function loadGeminiKey() {
  if (cachedKey) return cachedKey;
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()) {
    cachedKey = process.env.GEMINI_API_KEY.trim().replace(/^["']|["']$/g, "");
    return cachedKey;
  }
  for (const p of KEY_CANDIDATES) {
    if (!existsSync(p)) continue;
    const raw = readFileSync(p, "utf-8").trim();
    if (!raw) continue;
    const val = raw.includes("=") ? raw.split("=").slice(1).join("=").trim() : raw;
    cachedKey = val.replace(/^["']|["']$/g, "");
    if (cachedKey) return cachedKey;
  }
  throw new Error("GEMINI_API_KEY not found in env or deploy/modal-studio/.gemini_key.local");
}

function recordUsage(model, usage) {
  usageTotals.calls += 1;
  if (!usageTotals.by_model[model]) {
    usageTotals.by_model[model] = {
      calls: 0,
      input_tokens: 0,
      output_tokens: 0,
      thought_tokens: 0,
      cached_tokens: 0,
      est_usd: 0,
    };
  }
  const bucket = usageTotals.by_model[model];
  const inp = Number(usage?.total_input_tokens ?? usage?.input_tokens ?? 0);
  const out = Number(usage?.total_output_tokens ?? usage?.output_tokens ?? 0);
  const tht = Number(usage?.total_thought_tokens ?? 0);
  const cch = Number(usage?.total_cached_tokens ?? 0);
  bucket.calls += 1;
  bucket.input_tokens += inp;
  bucket.output_tokens += out;
  bucket.thought_tokens += tht;
  bucket.cached_tokens += cch;
  const price = PRICING_PER_1M[model] || { input: 1.0, output: 5.0 };
  const billedInput = Math.max(0, inp - cch) + cch * 0.1;
  bucket.est_usd += (billedInput / 1e6) * price.input + ((out + tht) / 1e6) * price.output;
}

export function getUsageSummary() {
  let totalUsd = 0;
  const byModel = {};
  for (const [m, b] of Object.entries(usageTotals.by_model)) {
    byModel[m] = { ...b, est_usd: Number(b.est_usd.toFixed(4)) };
    totalUsd += b.est_usd;
  }
  return {
    total_calls: usageTotals.calls,
    est_total_usd: Number(totalUsd.toFixed(4)),
    by_model: byModel,
  };
}

export function resetUsageSummary() {
  usageTotals.calls = 0;
  usageTotals.by_model = {};
}

async function fetchWithRetry(url, init, maxRetries = 4) {
  let lastErr = null;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 90000);
    try {
      const res = await fetch(url, { ...init, signal: ctrl.signal });
      clearTimeout(timer);
      if (res.status === 429 || res.status >= 500) {
        const body = await res.text();
        lastErr = new Error(`HTTP ${res.status}: ${body.slice(0, 240)}`);
        const waitMs = Math.min(16000, 1200 * 2 ** attempt);
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
      const waitMs = Math.min(16000, 1200 * 2 ** attempt);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw lastErr || new Error("Gemini request failed after retries");
}

/**
 * Call Gemini Interactions API (v1/interactions).
 * images: optional array of { mimeType: "image/png"|"image/jpeg", base64: "..." }
 */
export async function callGeminiInteraction({
  model = "gemini-4-neon",
  system = "",
  input = "",
  images = [],
  json = false,
  schema = null,
  thinkingLevel = "low",
  temperature = 0.2,
  maxOutputTokens = 2048,
  maxRetries = 4,
}) {
  const key = loadGeminiKey();
  const formattedInput =
    images && images.length > 0
      ? [
          { type: "text", text: String(input || "") },
          ...images.map((img) => ({
            type: "image",
            data: img.base64,
            mime_type: img.mimeType || "image/png",
          })),
        ]
      : String(input || "");

  const body = {
    model,
    store: false,
    input: formattedInput,
    generation_config: {
      temperature,
      max_output_tokens: maxOutputTokens,
      ...(thinkingLevel ? { thinking_level: thinkingLevel } : {}),
    },
  };
  if (system) body.system_instruction = system;
  if (json || schema) {
    body.response_format = {
      type: "text",
      mime_type: "application/json",
      ...(schema ? { schema } : {}),
    };
  }

  const res = await fetchWithRetry(
    "https://generativelanguage.googleapis.com/v1/interactions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key,
      },
      body: JSON.stringify(body),
    },
    maxRetries
  );

  const rawText = await res.text();
  if (!res.ok) {
    throw new Error(`Gemini Interactions HTTP ${res.status} (${model}): ${rawText.slice(0, 320)}`);
  }
  const j = JSON.parse(rawText);
  recordUsage(model, j.usage || {});

  const text = (j.steps || [])
    .filter((s) => s.type === "model_output")
    .flatMap((s) => (Array.isArray(s.content) ? s.content : []))
    .filter((p) => p.type === "text" && typeof p.text === "string")
    .map((p) => p.text)
    .join("")
    .trim();

  return { text, usage: j.usage || {}, model: j.model || model };
}

/**
 * Call Gemini Decisions API (v1beta/decisions) for calibrated noul/choice/score decisions.
 * input may be a string or an array of content parts (text + inline image objects).
 */
export async function callGeminiDecision({
  model = "gemini-decision-2",
  input,
  images = [],
  questions,
  maxRetries = 4,
}) {
  const key = loadGeminiKey();
  const formattedInput =
    images && images.length > 0 && typeof input === "string"
      ? [
          { type: "text", text: input },
          ...images.map((img) => ({
            type: "image",
            data: img.base64,
            mime_type: img.mimeType || "image/png",
          })),
        ]
      : input;

  const res = await fetchWithRetry(
    "https://generativelanguage.googleapis.com/v1beta/decisions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key,
      },
      body: JSON.stringify({ model, input: formattedInput, questions }),
    },
    maxRetries
  );
  const rawText = await res.text();
  if (!res.ok) {
    throw new Error(`Gemini Decisions HTTP ${res.status} (${model}): ${rawText.slice(0, 320)}`);
  }
  const j = JSON.parse(rawText);
  recordUsage(model, j.usage || {});
  return { answers: j.answers || {}, usage: j.usage || {} };
}

export function extractJsonSafe(raw) {
  if (!raw) return null;
  const s = String(raw).trim();
  try {
    return JSON.parse(s);
  } catch {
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
}
