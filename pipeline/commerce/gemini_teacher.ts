// Gemini Interactions API (v1/interactions) LlmClient adapter for stateless tool-in-the-loop teacher trajectories.
// Uses gemini-helium (thinking_level: "minimal") or gemini-4-neon (thinking_level: "low").
// Never prints API keys.
import type { ChatMessage, ChatReply, ChatRequest, LlmClient, ToolDeclaration } from "../../packages/commerce-core/src/contracts.ts";
import { loadGeminiKey } from "../studio/gemma/gemini_client.mjs";

const PRICING: Record<string, { input: number; output: number }> = {
  "gemini-4-neon": { input: 2.0, output: 10.0 },
  "gemini-helium": { input: 0.5, output: 2.5 },
};

export interface TeacherUsage {
  calls: number;
  input_tokens: number;
  output_tokens: number;
  thought_tokens: number;
  cached_tokens: number;
  est_usd: number;
  by_model: Record<string, { calls: number; est_usd: number; input_tokens: number; output_tokens: number; thought_tokens: number }>;
}

const usage: TeacherUsage = {
  calls: 0,
  input_tokens: 0,
  output_tokens: 0,
  thought_tokens: 0,
  cached_tokens: 0,
  est_usd: 0,
  by_model: {},
};

export function getTeacherUsage(): TeacherUsage {
  return {
    ...usage,
    est_usd: Number(usage.est_usd.toFixed(4)),
    by_model: Object.fromEntries(
      Object.entries(usage.by_model).map(([k, v]) => [k, { ...v, est_usd: Number(v.est_usd.toFixed(4)) }]),
    ),
  };
}

function recordUsage(model: string, u: any) {
  const inp = Number(u?.total_input_tokens ?? u?.input_tokens ?? 0);
  const out = Number(u?.total_output_tokens ?? u?.output_tokens ?? 0);
  const tht = Number(u?.total_thought_tokens ?? 0);
  const cch = Number(u?.total_cached_tokens ?? 0);
  const p = PRICING[model] || { input: 1.0, output: 5.0 };
  const billedIn = Math.max(0, inp - cch) + cch * 0.1;
  const usd = (billedIn / 1e6) * p.input + ((out + tht) / 1e6) * p.output;
  usage.calls++;
  usage.input_tokens += inp;
  usage.output_tokens += out;
  usage.thought_tokens += tht;
  usage.cached_tokens += cch;
  usage.est_usd += usd;
  const b = (usage.by_model[model] ||= { calls: 0, est_usd: 0, input_tokens: 0, output_tokens: 0, thought_tokens: 0 });
  b.calls++;
  b.input_tokens += inp;
  b.output_tokens += out;
  b.thought_tokens += tht;
  b.est_usd += usd;
}

function toGeminiTools(decls: ToolDeclaration[]) {
  return decls.map((d) => ({
    type: "function",
    name: d.name,
    description: d.description,
    parameters: d.parameters,
  }));
}

function dataUrlToImagePart(url: string) {
  const m = url.match(/^data:([^;]+);base64,(.+)$/s);
  if (!m) return null;
  return { type: "image", mime_type: m[1], data: m[2] };
}

function toGeminiSteps(messages: ChatMessage[], stepCache: Map<string, any[]>): { system: string; input: any[] } {
  let system = "";
  const input: any[] = [];
  for (const m of messages) {
    if (m.role === "system") {
      system = typeof m.content === "string" ? m.content : m.content.map((p) => (p.type === "text" ? p.text : "")).join(" ");
    } else if (m.role === "user") {
      if (typeof m.content === "string") {
        input.push({ type: "user_input", content: [{ type: "text", text: m.content }] });
      } else {
        const parts: any[] = [];
        for (const p of m.content) {
          if (p.type === "text") parts.push({ type: "text", text: p.text });
          else if (p.type === "image_url") {
            const img = dataUrlToImagePart(p.image_url.url);
            if (img) parts.push(img);
          }
        }
        input.push({ type: "user_input", content: parts });
      }
    } else if (m.role === "assistant") {
      if (m.tool_calls && m.tool_calls.length > 0) {
        const cached = stepCache.get(m.tool_calls[0].id);
        if (cached) {
          input.push(...cached);
        } else {
          if (m.content) input.push({ type: "model_output", content: [{ type: "text", text: m.content }] });
          for (const tc of m.tool_calls) {
            input.push({ type: "function_call", id: tc.id, name: tc.name, arguments: tc.arguments || {} });
          }
        }
      } else if (m.content) {
        input.push({ type: "model_output", content: [{ type: "text", text: m.content }] });
      }
    } else if (m.role === "tool") {
      input.push({
        type: "function_result",
        name: m.name,
        call_id: m.tool_call_id,
        result: [{ type: "text", text: m.content }],
      });
    }
  }
  return { system, input };
}

async function fetchWithRetry(url: string, init: RequestInit, retries = 4): Promise<Response> {
  let lastErr: any = null;
  for (let i = 0; i < retries; i++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 90000);
    try {
      const res = await fetch(url, { ...init, signal: ctrl.signal });
      clearTimeout(timer);
      if (res.status === 429 || res.status >= 500) {
        const txt = await res.text();
        lastErr = new Error(`HTTP ${res.status}: ${txt.slice(0, 260)}`);
        await new Promise((r) => setTimeout(r, Math.min(16000, 1200 * 2 ** i)));
        continue;
      }
      return res;
    } catch (e) {
      clearTimeout(timer);
      lastErr = e;
      await new Promise((r) => setTimeout(r, Math.min(16000, 1200 * 2 ** i)));
    }
  }
  throw lastErr || new Error("Gemini teacher request failed");
}

export function geminiTeacherClient(model: "gemini-helium" | "gemini-4-neon" = "gemini-helium"): LlmClient {
  const stepCache = new Map<string, any[]>();
  const thinkingLevel = model === "gemini-4-neon" ? "low" : "minimal";
  return {
    label: `teacher:${model}`,
    async chat(req: ChatRequest): Promise<ChatReply> {
      const key = loadGeminiKey();
      const t0 = Date.now();
      const { system, input } = toGeminiSteps(req.messages, stepCache);
      const genCfg: Record<string, any> = {
        temperature: req.temperature ?? 0.25,
        max_output_tokens: req.max_tokens ?? 1800,
        thinking_level: thinkingLevel,
      };
      if (req.tools.length > 0 && req.tool_choice === "none") {
        genCfg.tool_choice = "none";
      }
      const body: Record<string, any> = {
        model,
        store: false,
        system_instruction: system,
        input,
        generation_config: genCfg,
      };
      if (req.tools.length > 0) body.tools = toGeminiTools(req.tools);

      const res = await fetchWithRetry("https://generativelanguage.googleapis.com/v1/interactions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify(body),
      });
      const rawText = await res.text();
      if (!res.ok) {
        throw new Error(`Gemini teacher HTTP ${res.status} (${model}): ${rawText.slice(0, 400)}`);
      }
      const j: any = JSON.parse(rawText);
      recordUsage(model, j.usage || {});
      const steps: any[] = Array.isArray(j.steps) ? j.steps : [];
      const tool_calls: ChatReply["tool_calls"] = [];
      const textParts: string[] = [];
      for (const s of steps) {
        if (s.type === "function_call") {
          tool_calls.push({
            id: String(s.id || `fc_${Math.random().toString(36).slice(2, 10)}`),
            name: String(s.name || ""),
            arguments: (s.arguments && typeof s.arguments === "object" ? s.arguments : {}) as Record<string, any>,
          });
        } else if (s.type === "model_output" && Array.isArray(s.content)) {
          for (const p of s.content) if (p.type === "text" && typeof p.text === "string") textParts.push(p.text);
        }
      }
      if (tool_calls.length > 0) stepCache.set(tool_calls[0].id, steps);
      return {
        content: textParts.join("").trim(),
        tool_calls,
        usage: {
          prompt_tokens: Number(j.usage?.total_input_tokens ?? j.usage?.input_tokens ?? 0),
          completion_tokens: Number(j.usage?.total_output_tokens ?? j.usage?.output_tokens ?? 0),
        },
        latency_ms: Date.now() - t0,
      };
    },
  };
}
