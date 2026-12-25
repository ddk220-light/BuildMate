// Session state helpers (generic C3).
import type { AgentResponse, Constraint, SessionState, StatePatch } from "./contracts.ts";
import { referencedIds } from "./protocol.ts";

export function createSession(locale: string, seed?: Partial<SessionState>): SessionState {
  return {
    goal: null,
    slots: {},
    constraints: [],
    owned: [],
    shown: [],
    liked: [],
    rejected: [],
    locale,
    reply_language: null,
    turn: 0,
    known_ids: [],
    history: [],
    ...(seed || {}),
  };
}

function constraintKey(c: Constraint): string {
  const v = c.value as any;
  if (c.type === "budget" || c.type === "deadline" || c.type === "destination") return c.type;
  return `${c.type}:${String(v?.keyword ?? v?.attr ?? v?.value ?? JSON.stringify(v)).toLowerCase()}`;
}

export function applyPatch(session: SessionState, patch: StatePatch | undefined): SessionState {
  if (!patch) return session;
  const next: SessionState = { ...session, slots: { ...session.slots }, constraints: [...session.constraints], owned: [...session.owned] };
  if (typeof patch.goal === "string" && patch.goal.trim()) next.goal = patch.goal.trim();
  if (patch.slots) for (const [k, v] of Object.entries(patch.slots)) if (v !== null && v !== undefined && v !== "") next.slots[k] = v;
  if (patch.add_constraints) {
    for (const c of patch.add_constraints) {
      const key = constraintKey(c);
      next.constraints = next.constraints.filter((x) => constraintKey(x) !== key);
      next.constraints.push(c);
    }
  }
  if (patch.remove_constraints) next.constraints = next.constraints.filter((c) => !patch.remove_constraints!.includes(constraintKey(c)));
  if (patch.owned) next.owned = [...new Set([...next.owned, ...patch.owned])];
  if (patch.reply_language) next.reply_language = patch.reply_language;
  return next;
}

export function recordShown(session: SessionState, resp: AgentResponse): SessionState {
  const ids = referencedIds(resp).map((r) => r.id);
  return { ...session, shown: [...new Set([...session.shown, ...ids])] };
}

export function budgetOf(session: SessionState): { max: number | null; min: number | null; stretch: number } {
  const c = [...session.constraints].reverse().find((x) => x.type === "budget");
  const v = (c?.value || {}) as any;
  const max = Number(v.max);
  const min = Number(v.min);
  const stretch = Number(v.stretch_pct);
  return { max: Number.isFinite(max) && max > 0 ? max : null, min: Number.isFinite(min) && min > 0 ? min : null, stretch: Number.isFinite(stretch) && stretch >= 0 ? stretch : 25 };
}

export function excludesOf(session: SessionState): string[] {
  return session.constraints
    .filter((c) => c.type === "exclude")
    .map((c) => String((c.value as any)?.keyword ?? (c.value as any)?.value ?? "").trim())
    .filter(Boolean);
}
