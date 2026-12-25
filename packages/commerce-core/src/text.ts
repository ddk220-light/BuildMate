// Shared text helpers (vertical-agnostic).

const STOP = new Set([
  "a", "an", "the", "and", "or", "for", "to", "of", "in", "on", "with", "my", "me", "i", "is", "it", "be", "can",
  "do", "you", "your", "what", "which", "that", "this", "want", "need", "some", "any", "under", "around", "about",
  "please", "get", "give", "show", "best", "good", "very", "so", "if", "are", "at", "by", "from", "as", "will",
]);

export function tokenize(s: string): string[] {
  return String(s || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s.\-]/gu, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[.\-]+|[.\-]+$/g, ""))
    .filter((t) => t.length >= 2 && !STOP.has(t));
}

export function trimText(s: string, n: number): string {
  const flat = String(s || "").replace(/\s+/g, " ").trim();
  return flat.length > n ? flat.slice(0, n - 1) + "…" : flat;
}

/** Simple stemming so plural and singular forms match. */
export function stem(t: string): string {
  if (t.length > 4 && t.endsWith("ies")) return t.slice(0, -3) + "y";
  if (t.length > 3 && t.endsWith("es") && !t.endsWith("ses")) return t.slice(0, -2);
  if (t.length > 3 && t.endsWith("s") && !t.endsWith("ss")) return t.slice(0, -1);
  return t;
}

export function stemSet(s: string): Set<string> {
  return new Set(tokenize(s).map(stem));
}

export function formatMoney(sym: string, n: number): string {
  const v = Number(n) || 0;
  const s = Number.isInteger(v) ? String(v) : v.toFixed(2);
  return `${sym}${s}`;
}

function extractBalancedObject(s: string): string | null {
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
      if (depth === 0) return s.slice(start, i + 1);
    }
  }
  return s.slice(start);
}

function tryRepairJson(candidate: string): unknown {
  const orig = candidate
    .replace(/,\s*([}\]])/g, "$1")
    .replace(/"([A-Za-z_][A-Za-z0-9_]*):(null|true|false|-?\d)/g, '"$1":$2')
    .replace(/(:\s*(?:true|false|null))"(?=\s*[,}\]])/g, "$1");
  let s = orig;
  try {
    return JSON.parse(s);
  } catch {
    // Iterative single-extra-brace / unclosed-array micro-repair (handles e.g. `}}},{"...` typos)
    for (let attempt = 0; attempt < 24; attempt++) {
      let errMsg = "";
      try {
        return JSON.parse(s);
      } catch (e: any) {
        errMsg = String(e?.message || "");
      }
      const m = errMsg.match(/position (\d+)/);
      if (!m) break;
      const pos = Number(m[1]);
      if (errMsg.includes("Expected ',' or ']'") && s[pos] === "}") {
        if ((pos >= 2 && s.slice(pos - 2, pos + 1) === "}}}") || s.slice(pos, pos + 3) === "}}}") {
          s = s.slice(0, pos) + s.slice(pos + 1);
          continue;
        }
        // Only trailing closers left → insert missing `]` right before `}`
        if (/^[}\]]+$/.test(s.slice(pos))) {
          s = s.slice(0, pos) + "]" + s.slice(pos);
          continue;
        }
        s = s.slice(0, pos) + s.slice(pos + 1);
      } else if (s[pos] === "}") {
        s = s.slice(0, pos) + s.slice(pos + 1);
      } else if (pos > 0 && s[pos - 1] === "}") {
        s = s.slice(0, pos - 1) + s.slice(pos);
      } else if (errMsg.includes("Unexpected end of JSON")) {
        break;
      } else {
        break;
      }
    }
    // Generic fallback: if the model opened an extra `[` or dropped `]}` before a block boundary
    const fixed = orig.replace(/\}\}\}(?=\s*,\s*\{)/g, "}}");
    if (fixed !== s) {
      const mSp = fixed.indexOf(',"state_patch"');
      if (mSp > 0) {
        for (const close of ["]", "}]", "}]}", "}]]}"]) {
          const cand = fixed.slice(0, mSp) + close + fixed.slice(mSp);
          try { return JSON.parse(cand); } catch {}
        }
      }
    }
    // Check if closing `]` or `]}` right before a block boundary `},{"type":` fixes an unclosed inner array/object
    for (const close of ["]", "]}", "}}]"]) {
      const fixed2 = fixed.replace(/(\}\})(?=,\{"type":)/g, `$1${close}`);
      if (fixed2 !== fixed) {
        try { return JSON.parse(fixed2); } catch {}
        let t = fixed2;
        for (let i = 0; i < 8; i++) {
          try { return JSON.parse(t); } catch (e: any) {
            const mm = String(e?.message || "").match(/position (\d+)/);
            if (!mm) break;
            const p = Number(mm[1]);
            if (t[p] === "}") t = t.slice(0, p) + t.slice(p + 1);
            else break;
          }
        }
      }
    }
  }
  return null;
}

function salvageBlocksArray(s: string): unknown {
  const keyIdx = s.indexOf('"blocks"');
  if (keyIdx === -1) return null;
  const arrStart = s.indexOf("[", keyIdx);
  if (arrStart === -1) return null;
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = arrStart; i < s.length; i++) {
    const ch = s[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (depth === 0) {
        const sub = tryRepairJson(s.slice(arrStart, i + 1));
        if (Array.isArray(sub)) return { blocks: sub };
        return null;
      }
    }
  }
  return null;
}

export function safeJsonParse(raw: string): unknown {
  if (!raw) return null;
  const s = String(raw).trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");
  try {
    return JSON.parse(s);
  } catch {
    const wholeRepaired = tryRepairJson(s);
    if (wholeRepaired && typeof wholeRepaired === "object") return wholeRepaired;
    const balanced = extractBalancedObject(s);
    if (balanced) {
      try {
        return JSON.parse(balanced);
      } catch {
        // fall through to micro-repair
      }
      const repaired = tryRepairJson(balanced);
      if (repaired && typeof repaired === "object") return repaired;
    }
    return salvageBlocksArray(s);
  }
}
