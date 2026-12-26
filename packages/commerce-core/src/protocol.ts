// C2 response protocol: spec text for the model + tolerant parser/normalizer. Vertical-agnostic.
import type { AgentResponse, Constraint, ProductItem, StatePatch, TurnCheck, UiBlock, VerifierIssue } from "./contracts.ts";
import { BLOCK_TYPES } from "./contracts.ts";
import { safeJsonParse } from "./text.ts";

export const PROTOCOL_SPEC = `RESPONSE FORMAT
When you are not calling tools, reply with ONLY one compact JSON object (no markdown):
{"check":{"asked":"briefly what shopper requested","matched":"verified in-stock matches","missing":"sold-out, unlisted or unmet parts or none","path":1},"blocks":[...],"state_patch":{...}}

Internal "check" (hidden from the shopper — fill it FIRST to verify truth before writing blocks):
- path 1 = verified in-stock match exists (close & complete)
- path 2 = exact item/spec isn't showing online right now, verified alternative exists (acknowledge gap gently & pivot)
- path 3 = no online option fits or a manager/custom exception may be possible (follow the store's Unmet-request policy)

Blocks — use only what helps this turn, in display order, at most ONE "ask":
- {"type":"say","text":"1-3 short sentences"}
- {"type":"ask","question":"one question","chips":["2-4 short tappable answers"]}
- {"type":"products","items":[{"id":"<id from a tool result>","reason":"why it fits THIS shopper","label":"best|alternative|upgrade|addon","qty":1,"variant":{"option":"<exact option name>","value":"<exact value>"}|null}]}
- {"type":"explore","groups":[{"title":"...","why":"...","ids":["<id>","<id>"]}]}   — 2-4 distinct directions when the shopper hasn't settled on what kind of thing they want
- {"type":"compare","ids":["<id>","<id>"],"rows":[{"attribute":"...","values":{"<id>":"..."}}],"verdict":"which suits them and why"}
- {"type":"kit","required":[items],"optional":[items],"notes":["..."]}   — when several parts must work together
- {"type":"answer","text":"...","cites":["<policy passage id>"]}   — policy / spec questions
- {"type":"handoff","mode":"human_chat|followup_log|direct_contact","summary":"1-line summary of request","ask_contact":true|false,"contact":"store contact if direct_contact"}   — ONLY on path 3 when the store's Unmet-request policy allows it

state_patch (optional, only what you learned this turn):
{"goal":"short goal","slots":{"<slot>":<value>},"add_constraints":[{"type":"budget|exclude|require|deadline|compat|destination","value":{...}}],"owned":["things they already have"],"reply_language":"the shopper's language"}
Constraint values: budget {"max":N,"min":N?,"stretch_pct":25?}; exclude {"keyword":"..."}; require {"attr":"...","value":"..."}; deadline {"days":N}; destination {"country":"IN","postal_code":"..."}.`;

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : v === null || v === undefined ? "" : String(v).trim();
}

function normItem(raw: any): ProductItem | null {
  if (!raw || typeof raw !== "object") return null;
  const id = str(raw.id ?? raw.product_id);
  if (!id) return null;
  const item: ProductItem = { id, reason: str(raw.reason ?? raw.why ?? raw.why_it_fits) };
  const label = str(raw.label);
  if (["best", "alternative", "upgrade", "addon", "required", "optional"].includes(label)) item.label = label as ProductItem["label"];
  else if (label === "best_match") item.label = "best";
  if (raw.qty !== undefined && Number(raw.qty) > 0) item.qty = Math.round(Number(raw.qty));
  if (raw.variant && typeof raw.variant === "object" && str(raw.variant.option) && str(raw.variant.value)) {
    item.variant = { option: str(raw.variant.option), value: str(raw.variant.value) };
  } else item.variant = null;
  return item;
}

export function parseResponse(raw: string): { resp: AgentResponse | null; issues: VerifierIssue[] } {
  const issues: VerifierIssue[] = [];
  const obj = safeJsonParse(raw) as any;
  if (!obj || typeof obj !== "object") {
    return { resp: null, issues: [{ code: "INVALID_JSON", severity: "error", message: "Response was not a valid JSON object." }] };
  }
  const rawBlocks: any[] = Array.isArray(obj.blocks) ? obj.blocks : [];
  if (!Array.isArray(obj.blocks)) issues.push({ code: "MISSING_BLOCKS", severity: "error", message: 'Missing "blocks" array.' });
  const blocks: UiBlock[] = [];
  rawBlocks.forEach((b, i) => {
    const t = str(b?.type);
    if (!(BLOCK_TYPES as readonly string[]).includes(t)) {
      issues.push({ code: "UNKNOWN_BLOCK", severity: "error", message: `Unknown block type "${t}".`, path: `blocks[${i}]` });
      return;
    }
    switch (t) {
      case "say":
        if (str(b.text)) blocks.push({ type: "say", text: str(b.text) });
        break;
      case "ask":
        blocks.push({ type: "ask", question: str(b.question), chips: Array.isArray(b.chips) ? b.chips.map(str).filter(Boolean) : [] });
        break;
      case "products":
        blocks.push({ type: "products", items: (Array.isArray(b.items) ? b.items : []).map(normItem).filter((x: ProductItem | null): x is ProductItem => !!x) });
        break;
      case "explore":
        blocks.push({
          type: "explore",
          groups: (Array.isArray(b.groups) ? b.groups : []).map((g: any) => ({ title: str(g?.title), why: str(g?.why), ids: (Array.isArray(g?.ids) ? g.ids : []).map(str).filter(Boolean) })),
        });
        break;
      case "compare":
        blocks.push({
          type: "compare",
          ids: (Array.isArray(b.ids) ? b.ids : []).map(str).filter(Boolean),
          rows: (Array.isArray(b.rows) ? b.rows : []).map((r: any) => ({ attribute: str(r?.attribute), values: r?.values && typeof r.values === "object" ? Object.fromEntries(Object.entries(r.values).map(([k, v]) => [k, str(v)])) : {} })),
          verdict: str(b.verdict),
        });
        break;
      case "kit":
        blocks.push({
          type: "kit",
          required: (Array.isArray(b.required) ? b.required : []).map(normItem).filter((x: ProductItem | null): x is ProductItem => !!x),
          optional: (Array.isArray(b.optional) ? b.optional : []).map(normItem).filter((x: ProductItem | null): x is ProductItem => !!x),
          notes: (Array.isArray(b.notes) ? b.notes : []).map(str).filter(Boolean),
        });
        break;
      case "answer":
        blocks.push({ type: "answer", text: str(b.text), cites: (Array.isArray(b.cites) ? b.cites : []).map(str).filter(Boolean) });
        break;
      case "handoff": {
        const mode = str(b.mode);
        const normMode = mode === "human_chat" || mode === "followup_log" || mode === "direct_contact" ? mode : "followup_log";
        const hb: Extract<UiBlock, { type: "handoff" }> = { type: "handoff", mode: normMode, summary: str(b.summary) };
        if (typeof b.ask_contact === "boolean") hb.ask_contact = b.ask_contact;
        if (str(b.contact)) hb.contact = str(b.contact);
        blocks.push(hb);
        break;
      }
    }
  });
  let check: TurnCheck | undefined;
  if (obj.check && typeof obj.check === "object" && !Array.isArray(obj.check)) {
    const p = Number(obj.check.path);
    const pathVal: 1 | 2 | 3 = p === 2 ? 2 : p === 3 ? 3 : 1;
    check = {
      asked: str(obj.check.asked),
      matched: str(obj.check.matched),
      missing: str(obj.check.missing),
      path: pathVal,
    };
  }
  let state_patch: StatePatch | undefined;
  if (obj.state_patch && typeof obj.state_patch === "object") {
    const sp = obj.state_patch;
    state_patch = {};
    if (typeof sp.goal === "string") state_patch.goal = sp.goal;
    if (sp.slots && typeof sp.slots === "object" && !Array.isArray(sp.slots)) state_patch.slots = sp.slots;
    if (Array.isArray(sp.add_constraints)) {
      state_patch.add_constraints = sp.add_constraints
        .filter((c: any) => c && typeof c.type === "string" && c.value !== undefined)
        .map((c: any) => ({ type: c.type, value: typeof c.value === "object" && c.value !== null ? c.value : { value: c.value } }) as Constraint);
    }
    if (Array.isArray(sp.owned)) state_patch.owned = sp.owned.map(str).filter(Boolean);
    if (typeof sp.reply_language === "string") state_patch.reply_language = sp.reply_language;
  }
  return { resp: { ...(check ? { check } : {}), blocks, state_patch }, issues };
}

/** Every product id referenced by a response. */
export function referencedIds(resp: AgentResponse): { id: string; path: string; item?: ProductItem }[] {
  const out: { id: string; path: string; item?: ProductItem }[] = [];
  resp.blocks.forEach((b, i) => {
    if (b.type === "products") b.items.forEach((it, j) => out.push({ id: it.id, path: `blocks[${i}].items[${j}]`, item: it }));
    if (b.type === "kit") {
      b.required.forEach((it, j) => out.push({ id: it.id, path: `blocks[${i}].required[${j}]`, item: it }));
      b.optional.forEach((it, j) => out.push({ id: it.id, path: `blocks[${i}].optional[${j}]`, item: it }));
    }
    if (b.type === "explore") b.groups.forEach((g, j) => g.ids.forEach((id, k) => out.push({ id, path: `blocks[${i}].groups[${j}].ids[${k}]` })));
    if (b.type === "compare") b.ids.forEach((id, j) => out.push({ id, path: `blocks[${i}].ids[${j}]` }));
  });
  return out;
}
