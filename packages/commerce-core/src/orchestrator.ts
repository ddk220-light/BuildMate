// Bounded, model-agnostic orchestrator:
//   context → model (≤2 parallel tool rounds) → final JSON → verifiers → ≤1 repair pass → deterministic repair.
// Contains NO vertical-specific logic: tools, playbooks and verifiers arrive via skill packs.
import type {
  AgentResponse,
  ChatContentPart,
  ChatMessage,
  Json,
  JsonValue,
  LlmClient,
  LoadedStore,
  LocalePack,
  SessionState,
  SkillPack,
  Tool,
  ToolContext,
  ToolDeclaration,
  ToolResult,
  Verifier,
  VerifierContext,
  VerifierIssue,
} from "./contracts.ts";
import { buildSystemPrompt } from "./prompt.ts";
import { parseResponse } from "./protocol.ts";
import { toolsFor } from "./registry.ts";
import { applyPatch, recordShown } from "./session.ts";
import { deterministicRepair, UNIVERSAL_VERIFIERS } from "./verifiers/universal.ts";

export const MAX_TOOL_ROUNDS = 2;
const TOOL_RESULT_CHAR_CAP = 4500;
const HISTORY_TURNS = 6;

export interface TurnInput {
  llm: LlmClient;
  store: LoadedStore;
  skills: SkillPack[];
  locale: LocalePack;
  session: SessionState;
  userText: string;
  imageDataUrl?: string | null;
  maxTokens?: number;
  capture_messages?: boolean;
}

export interface TurnTrace {
  rounds: number;
  tool_calls: { round: number; name: string; args: Json; ok: boolean; warnings: string[]; ms: number; error?: string; returned_ids?: string[] }[];
  attempts: { issues: VerifierIssue[] }[];
  repaired: "none" | "model" | "deterministic";
  invalid_tool_calls: number;
  llm_calls: number;
  latency_ms: number;
  prompt_tokens: number;
  completion_tokens: number;
  raw_final: string;
  messages?: ChatMessage[];
  tools?: ToolDeclaration[];
}

export interface TurnOutput {
  response: AgentResponse;
  session: SessionState;
  trace: TurnTrace;
}

function collectIds(v: JsonValue | undefined, out: Set<string>): void {
  if (v === null || v === undefined) return;
  if (Array.isArray(v)) {
    for (const x of v) collectIds(x, out);
    return;
  }
  if (typeof v === "object") {
    for (const [k, val] of Object.entries(v)) {
      if (k === "id" && (typeof val === "string" || typeof val === "number")) {
        out.add(String(val));
      } else if ((k === "ids" || k === "fix_candidates" || k === "product_ids") && Array.isArray(val)) {
        for (const x of val) {
          if (typeof x === "string") out.add(x);
        }
      } else {
        collectIds(val, out);
      }
    }
  }
}

function capJson(obj: unknown): string {
  const s = JSON.stringify(obj);
  return s.length > TOOL_RESULT_CHAR_CAP ? s.slice(0, TOOL_RESULT_CHAR_CAP) + '…"(truncated)"' : s;
}

function validateArgs(tool: Tool, args: Json): string | null {
  const req = tool.declaration.parameters.required || [];
  for (const r of req) if (args[r] === undefined || args[r] === null || args[r] === "") return `missing required argument "${r}"`;
  for (const k of Object.keys(args)) if (!(k in tool.declaration.parameters.properties)) return `unknown argument "${k}"`;
  return null;
}

function sayText(resp: AgentResponse): string {
  const parts: string[] = [];
  for (const b of resp.blocks) {
    if (b.type === "say" || b.type === "answer") parts.push(b.text);
    if (b.type === "ask") parts.push(`(asked: ${b.question})`);
    if (b.type === "products") parts.push(`(showed: ${b.items.map((i) => i.id).join(", ")})`);
    if (b.type === "kit") parts.push(`(kit: ${b.required.map((i) => i.id).join(", ")})`);
  }
  return parts.join(" ").slice(0, 600);
}

export async function runTurn(input: TurnInput): Promise<TurnOutput> {
  const t0 = Date.now();
  const { llm, store, skills, locale } = input;
  let session: SessionState = { ...input.session, turn: input.session.turn + 1 };
  const tools = toolsFor(skills);
  const toolByName = new Map(tools.map((t) => [t.declaration.name, t]));
  const decls = tools.map((t) => t.declaration);
  const verifiers: Verifier[] = [...UNIVERSAL_VERIFIERS, ...skills.flatMap((s) => s.verifiers.filter((v) => s.manifest.verifiers.includes(v.id)))];

  const trace: TurnTrace = { rounds: 0, tool_calls: [], attempts: [], repaired: "none", invalid_tool_calls: 0, llm_calls: 0, latency_ms: 0, prompt_tokens: 0, completion_tokens: 0, raw_final: "" };
  const toolResults: VerifierContext["toolResults"] = [];
  const known = new Set(session.known_ids);

  const runTool = async (name: string, args: Json): Promise<ToolResult> => {
    const tool = toolByName.get(name);
    if (!tool) return { ok: false, data: {}, warnings: [], error: `Unknown tool "${name}". Available: ${[...toolByName.keys()].join(", ")}` };
    const bad = validateArgs(tool, args);
    if (bad) return { ok: false, data: {}, warnings: [], error: bad };
    const ctx: ToolContext = { store, session, locale };
    try {
      const r = await Promise.race([
        Promise.resolve(tool.run(args, ctx)),
        new Promise<ToolResult>((res) => setTimeout(() => res({ ok: false, data: {}, warnings: [], error: "tool timeout" }), 5000)),
      ]);
      collectIds(r.data as JsonValue, known);
      for (const w of r.warnings) for (const id of w.fix_candidates || []) known.add(id);
      return r;
    } catch (e) {
      return { ok: false, data: {}, warnings: [], error: `tool error: ${String(e).slice(0, 200)}` };
    }
  };

  const userContent: string | ChatContentPart[] = input.imageDataUrl
    ? [{ type: "image_url", image_url: { url: input.imageDataUrl } }, { type: "text", text: `[The shopper attached a photo]\n${input.userText}` }]
    : input.userText;

  const messages: ChatMessage[] = [
    { role: "system", content: buildSystemPrompt(store, skills, locale, session) },
    ...session.history.slice(-HISTORY_TURNS * 2).map((h) => (h.role === "user" ? { role: "user" as const, content: h.text } : { role: "assistant" as const, content: h.text })),
    { role: "user", content: userContent },
  ];

  const call = async (toolChoice: "auto" | "none") => {
    const r = await llm.chat({ messages, tools: decls, tool_choice: toolChoice, max_tokens: input.maxTokens ?? 2048, temperature: 0.2 });
    trace.llm_calls++;
    trace.prompt_tokens += r.usage.prompt_tokens;
    trace.completion_tokens += r.usage.completion_tokens;
    return r;
  };

  let reply = await call("auto");
  const toolRound = async (r: typeof reply) => {
    trace.rounds++;
    const round = trace.rounds;
    messages.push({ role: "assistant", content: r.content, tool_calls: r.tool_calls });
    const results = await Promise.all(
      r.tool_calls.map(async (tc) => {
        const ts = Date.now();
        const res = await runTool(tc.name, tc.arguments || {});
        if (!res.ok) trace.invalid_tool_calls++;
        const rids = new Set<string>();
        collectIds(res.data as JsonValue, rids);
        trace.tool_calls.push({ round, name: tc.name, args: tc.arguments, ok: res.ok, warnings: res.warnings.map((w) => `${w.severity}:${w.code}`), ms: Date.now() - ts, error: res.error, returned_ids: [...rids].slice(0, 15) });
        toolResults.push({ name: tc.name, args: tc.arguments, result: res });
        return { tc, res };
      }),
    );
    for (const { tc, res } of results) messages.push({ role: "tool", tool_call_id: tc.id, name: tc.name, content: capJson(res) });
    session = { ...session, known_ids: [...known] };
  };
  while (reply.tool_calls.length > 0 && trace.rounds < MAX_TOOL_ROUNDS) {
    await toolRound(reply);
    reply = await call(trace.rounds < MAX_TOOL_ROUNDS ? "auto" : "none");
  }
  if (reply.tool_calls.length > 0) reply = await call("none");

  session = { ...session, known_ids: [...known] };

  const verify = async (raw: string): Promise<{ resp: AgentResponse | null; issues: VerifierIssue[]; provisional: SessionState }> => {
    const parsed = parseResponse(raw);
    if (!parsed.resp) return { resp: null, issues: parsed.issues, provisional: session };
    const provisional = applyPatch(session, parsed.resp.state_patch);
    const vctx: VerifierContext = { store, session: provisional, locale, toolResults, runTool };
    const issues: VerifierIssue[] = [...parsed.issues];
    for (const v of verifiers) issues.push(...(await v.check(parsed.resp, vctx)));
    return { resp: parsed.resp, issues, provisional };
  };

  trace.raw_final = reply.content;
  let v = await verify(reply.content);
  trace.attempts.push({ issues: v.issues });
  let errors = v.issues.filter((i) => i.severity === "error");

  if (errors.length > 0) {
    const needsToolHint = errors.some((e) => e.code === "INVALID_JSON") && trace.tool_calls.length === 0
      ? "\nTip: If you need store policy or catalog facts first, call lookup_policy or search_catalog now, then reply with ONLY one valid compact JSON object."
      : "";
    messages.push({ role: "assistant", content: reply.content || "(no answer)" });
    messages.push({
      role: "user",
      content: `[SYSTEM CHECK — not from the shopper] Your last answer failed verification:\n${errors.map((e) => `- ${e.code}: ${e.message}`).join("\n")}${needsToolHint}\nFix it. If you need real product ids, call search_catalog (one tool round allowed), then return the corrected JSON response only (same format). Use only product ids returned by tools.`,
    });
    let fix = await call("auto");
    if (fix.tool_calls.length > 0) {
      await toolRound(fix);
      fix = await call("none");
    }
    trace.raw_final = fix.content;
    const v2 = await verify(fix.content);
    trace.attempts.push({ issues: v2.issues });
    const errors2 = v2.issues.filter((i) => i.severity === "error");
    if (v2.resp && errors2.length <= errors.length) {
      v = v2;
      errors = errors2;
      trace.repaired = "model";
    }
  }

  let finalResp: AgentResponse;
  if (!v.resp) {
    finalResp = { blocks: [{ type: "say", text: "Sorry — could you tell me a little more about what you're looking for?" }] };
    trace.repaired = "deterministic";
  } else if (errors.length > 0) {
    finalResp = deterministicRepair(v.resp, v.issues, { store, session: v.provisional, locale, toolResults, runTool });
    trace.repaired = "deterministic";
  } else finalResp = v.resp;

  if (input.capture_messages) {
    trace.tools = decls;
    trace.messages = [...messages, { role: "assistant", content: JSON.stringify(finalResp) }];
  }
  let next = applyPatch(session, finalResp.state_patch);
  next = recordShown(next, finalResp);
  next.known_ids = [...new Set([...next.known_ids, ...next.shown])];
  next.history = [...next.history, { role: "user" as const, text: input.userText }, { role: "assistant" as const, text: sayText(finalResp) }].slice(-HISTORY_TURNS * 2);
  trace.latency_ms = Date.now() - t0;
  return { response: finalResp, session: next, trace };
}
