// OpenAI-compatible LLM client (works with pipeline/commerce/commerce_llm_server.py, vLLM, etc.).
import type { ChatReply, ChatRequest, LlmClient, ToolDeclaration } from "./contracts.ts";

function toOpenAiTool(t: ToolDeclaration) {
  return { type: "function", function: { name: t.name, description: t.description, parameters: t.parameters } };
}

export function openAiCompatClient(baseUrl: string, label: string, timeoutMs = 240000): LlmClient {
  return {
    label,
    async chat(req: ChatRequest): Promise<ChatReply> {
      const messages = req.messages.map((m) => {
        if (m.role === "assistant") {
          return {
            role: "assistant",
            content: m.content,
            ...(m.tool_calls && m.tool_calls.length
              ? { tool_calls: m.tool_calls.map((tc) => ({ id: tc.id, type: "function", function: { name: tc.name, arguments: JSON.stringify(tc.arguments) } })) }
              : {}),
          };
        }
        if (m.role === "tool") return { role: "tool", tool_call_id: m.tool_call_id, name: m.name, content: m.content };
        return m;
      });
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
      const t0 = Date.now();
      try {
        const res = await fetch(`${baseUrl}/v1/chat/completions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: label,
            messages,
            tools: req.tools.map(toOpenAiTool),
            tool_choice: req.tool_choice ?? "auto",
            max_tokens: req.max_tokens ?? 1200,
            temperature: req.temperature ?? 0.2,
          }),
          signal: ctrl.signal,
        });
        const j: any = await res.json();
        if (!res.ok || j.error) throw new Error(`LLM HTTP ${res.status}: ${String(j.error || "").slice(0, 300)}`);
        const msg = j.choices?.[0]?.message || {};
        return {
          content: String(msg.content || ""),
          tool_calls: (msg.tool_calls || []).map((tc: any) => {
            let args: any = {};
            try {
              args = typeof tc.function?.arguments === "string" ? JSON.parse(tc.function.arguments) : tc.function?.arguments || {};
            } catch {
              args = {};
            }
            return { id: String(tc.id), name: String(tc.function?.name || ""), arguments: args };
          }),
          usage: { prompt_tokens: j.usage?.prompt_tokens || 0, completion_tokens: j.usage?.completion_tokens || 0 },
          latency_ms: j.latency_ms ?? Date.now() - t0,
          raw: j.raw,
        };
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
