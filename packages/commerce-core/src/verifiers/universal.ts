// Universal verifiers + deterministic repair. Vertical-agnostic.
import type { AgentResponse, ProductItem, UiBlock, Verifier, VerifierContext, VerifierIssue } from "../contracts.ts";
import { referencedIds } from "../protocol.ts";
import { budgetOf, excludesOf } from "../session.ts";
import { stem, stemSet } from "../text.ts";

const CURRENCY_SYMBOLS = ["₹", "£", "€", "$", "¥"];

const groundingVerifier: Verifier = {
  id: "grounding",
  check(resp, ctx) {
    const issues: VerifierIssue[] = [];
    const known = new Set(ctx.session.known_ids);
    for (const r of referencedIds(resp)) {
      const o = ctx.store.offersById.get(r.id);
      if (!o) issues.push({ code: "UNKNOWN_ID", severity: "error", message: `Product id ${r.id} does not exist in this store.`, path: r.path });
      else if (!known.has(r.id)) issues.push({ code: "UNGROUNDED_ID", severity: "error", message: `Product id ${r.id} was not returned by any tool in this conversation.`, path: r.path });
      else if (!o.available) issues.push({ code: "OUT_OF_STOCK", severity: "error", message: `${o.title} is out of stock.`, path: r.path });
      if (o && r.item?.variant) {
        const opt = o.options.find((x) => x.name.toLowerCase() === r.item!.variant!.option.toLowerCase());
        if (!opt || !opt.values.some((v) => v.toLowerCase() === r.item!.variant!.value.toLowerCase())) {
          issues.push({ code: "INVALID_VARIANT", severity: "error", message: `Variant ${r.item.variant.option}=${r.item.variant.value} does not exist for ${o.title}. Valid options: ${o.options.map((x) => `${x.name}=[${x.values.slice(0, 6).join(" | ")}]`).join("; ") || "none"}.`, path: r.path });
        }
      }
    }
    return issues;
  },
};

const constraintsVerifier: Verifier = {
  id: "constraints",
  check(resp, ctx) {
    const issues: VerifierIssue[] = [];
    const { max, stretch } = budgetOf(ctx.session);
    const excludes = excludesOf(ctx.session);
    const rejected = new Set(ctx.session.rejected);
    let upgrades = 0;
    for (const r of referencedIds(resp)) {
      const o = ctx.store.offersById.get(r.id);
      if (!o) continue;
      if (rejected.has(r.id)) issues.push({ code: "REJECTED_ITEM", severity: "error", message: `${o.title} was rejected by the shopper earlier.`, path: r.path });
      const hay = stemSet(`${o.title} ${o.tags.join(" ")}`);
      const hit = excludes.find((kw) => kw.split(/\s+/).map(stem).every((p) => hay.has(p)));
      if (hit) issues.push({ code: "EXCLUDED_ITEM", severity: "error", message: `${o.title} matches the shopper's exclusion "${hit}".`, path: r.path });
      if (max !== null && r.item) {
        const cost = o.price_min * (r.item.qty || 1);
        const isAccessory = r.item.label === "addon" || r.item.label === "optional" || r.item.label === "required";
        if (!isAccessory && cost > max) {
          if (r.item.label === "upgrade" && cost <= max * (1 + stretch / 100)) upgrades++;
          else issues.push({ code: "OVER_BUDGET", severity: "error", message: `${o.title} costs ${cost}, above the budget of ${max}${r.item.label === "upgrade" ? ` (+${stretch}% stretch allowed for one upgrade)` : ""}. Label at most one slightly-over item as "upgrade".`, path: r.path });
        }
      }
    }
    if (upgrades > 1) issues.push({ code: "TOO_MANY_UPGRADES", severity: "error", message: "Show at most one over-budget upgrade." });
    if (max !== null) {
      resp.blocks.forEach((b, i) => {
        if (b.type !== "kit") return;
        const total = b.required.reduce((s, it) => s + (ctx.store.offersById.get(it.id)?.price_min || 0) * (it.qty || 1), 0);
        if (total > max * (1 + stretch / 100)) issues.push({ code: "KIT_OVER_BUDGET", severity: "error", message: `Required kit total ${Math.round(total)} exceeds budget ${max}.`, path: `blocks[${i}]` });
      });
    }
    return issues;
  },
};

const toolWarningsVerifier: Verifier = {
  id: "tool_warnings",
  check(resp, ctx) {
    const issues: VerifierIssue[] = [];
    const rec = new Set(referencedIds(resp).map((r) => r.id));
    if (rec.size === 0) return issues;
    const seen = new Set<string>();
    for (const tr of ctx.toolResults) {
      for (const w of tr.result.warnings) {
        if (w.severity !== "critical" || seen.has(w.code + (w.about || []).join())) continue;
        seen.add(w.code + (w.about || []).join());
        const about = w.about || [];
        const concerns = about.length === 0 || about.some((id) => rec.has(id));
        if (!concerns) continue;
        const fixes = w.fix_candidates || [];
        if (fixes.length > 0) {
          if (!fixes.some((id) => rec.has(id))) {
            issues.push({ code: `UNRESOLVED_${w.code}`, severity: "error", message: `Critical tool warning not resolved: ${w.message} Include one of: ${fixes.slice(0, 4).join(", ")} — or swap the affected item.`, fix_ids: fixes });
          }
        } else if (about.length > 0 && about.some((id) => rec.has(id)) && ["EXPORT_BLOCKED", "OUT_OF_STOCK", "UNKNOWN_ID"].includes(w.code)) {
          issues.push({ code: `UNRESOLVED_${w.code}`, severity: "error", message: `Do not recommend ${about.join(", ")}: ${w.message}` });
        }
      }
    }
    return issues;
  },
};

const formatVerifier: Verifier = {
  id: "format",
  check(resp, ctx) {
    const issues: VerifierIssue[] = [];
    const asks = resp.blocks.filter((b) => b.type === "ask") as Extract<UiBlock, { type: "ask" }>[];
    if (asks.length > 1) issues.push({ code: "MULTIPLE_ASKS", severity: "error", message: "Use at most one ask block." });
    for (const a of asks) {
      if (!a.question) issues.push({ code: "EMPTY_QUESTION", severity: "error", message: "ask block needs a question." });
      if (a.chips.length < 2 || a.chips.length > 4) issues.push({ code: "CHIP_COUNT", severity: "warning", message: "ask block should have 2-4 chips." });
    }
    if (!resp.blocks.some((b) => b.type === "say" || b.type === "answer")) issues.push({ code: "NO_MESSAGE", severity: "error", message: "Include a say or answer block." });
    const policyIds = new Set(ctx.store.policies.map((p) => p.id));
    resp.blocks.forEach((b, i) => {
      if (b.type === "answer") for (const c of b.cites) if (!policyIds.has(c)) issues.push({ code: "BAD_CITE", severity: "error", message: `Cited policy id ${c} does not exist.`, path: `blocks[${i}]` });
      if (b.type === "products" && b.items.length === 0) issues.push({ code: "EMPTY_PRODUCTS", severity: "warning", message: "Empty products block.", path: `blocks[${i}]` });
    });
    // Currency hygiene: no foreign currency symbols in prose
    const sym = ctx.store.manifest.currency_symbol;
    const prose = resp.blocks.map((b) => (b.type === "say" ? b.text : b.type === "answer" ? b.text : b.type === "ask" ? b.question : "")).join(" ");
    for (const s of CURRENCY_SYMBOLS) {
      if (s !== sym && prose.includes(s)) issues.push({ code: "FOREIGN_CURRENCY", severity: "error", message: `Use ${sym} (${ctx.store.manifest.currency}); found "${s}".` });
    }
    return issues;
  },
};

export const UNIVERSAL_VERIFIERS: Verifier[] = [groundingVerifier, constraintsVerifier, toolWarningsVerifier, formatVerifier];

/** Last-resort deterministic repair: drop invalid items/variants/blocks so the shopper never sees a broken answer. */
export function deterministicRepair(resp: AgentResponse, issues: VerifierIssue[], ctx: VerifierContext): AgentResponse {
  const badPaths = new Set(issues.filter((i) => i.severity === "error" && i.path).map((i) => i.path!));
  const badVariantPaths = new Set(issues.filter((i) => i.code === "INVALID_VARIANT" && i.path).map((i) => i.path!));
  const fixItems = (items: ProductItem[], base: string): ProductItem[] =>
    items
      .map((it, j) => {
        const p = `${base}[${j}]`;
        if (badVariantPaths.has(p)) return { ...it, variant: null };
        if (badPaths.has(p)) return null;
        return it;
      })
      .filter((x): x is ProductItem => !!x);
  let askSeen = false;
  const blocks: UiBlock[] = [];
  resp.blocks.forEach((b, i) => {
    if (b.type === "products") {
      const items = fixItems(b.items, `blocks[${i}].items`);
      if (items.length) blocks.push({ ...b, items });
    } else if (b.type === "kit") {
      const required = fixItems(b.required, `blocks[${i}].required`);
      const optional = fixItems(b.optional, `blocks[${i}].optional`);
      if (required.length || optional.length) blocks.push({ ...b, required, optional });
    } else if (b.type === "explore") {
      const valid = new Set(ctx.session.known_ids);
      const groups = b.groups.map((g) => ({ ...g, ids: g.ids.filter((id) => valid.has(id) && ctx.store.offersById.get(id)?.available) })).filter((g) => g.ids.length);
      if (groups.length) blocks.push({ ...b, groups });
    } else if (b.type === "compare") {
      const ids = b.ids.filter((id) => ctx.store.offersById.has(id));
      if (ids.length >= 2) blocks.push({ ...b, ids });
    } else if (b.type === "ask") {
      if (!askSeen && b.question) blocks.push({ ...b, chips: b.chips.slice(0, 4) });
      askSeen = true;
    } else if (b.type === "answer") {
      const pol = new Set(ctx.store.policies.map((p) => p.id));
      blocks.push({ ...b, cites: b.cites.filter((c) => pol.has(c)) });
    } else blocks.push(b);
  });
  if (!blocks.some((b) => b.type === "say" || b.type === "answer")) {
    blocks.unshift({ type: "say", text: "Here's what I'd suggest based on what you've told me." });
  }
  // Add the first in-stock fix for each unresolved critical requirement (e.g. a missing required part).
  const present = new Set(referencedIds({ blocks }).map((r) => r.id));
  for (const iss of issues) {
    const fix = (iss.fix_ids || []).find((id) => ctx.store.offersById.get(id)?.available);
    if (!fix || present.has(fix) || (iss.fix_ids || []).some((id) => present.has(id))) continue;
    if (iss.path) continue;
    const item: ProductItem = { id: fix, reason: iss.message.replace(/^Critical tool warning not resolved:\s*/, "").split(/(?<=\.)\s/)[0], label: "required", qty: 1, variant: null };
    const kit = blocks.find((b) => b.type === "kit") as Extract<UiBlock, { type: "kit" }> | undefined;
    if (kit) kit.required.push(item);
    else blocks.push({ type: "products", items: [{ ...item, label: "addon" }] });
    present.add(fix);
  }
  // Scrub sentences that use a foreign currency symbol.
  if (issues.some((i) => i.code === "FOREIGN_CURRENCY")) {
    const sym = ctx.store.manifest.currency_symbol;
    const foreign = CURRENCY_SYMBOLS.filter((s) => s !== sym);
    for (const b of blocks) {
      if (b.type === "say" || b.type === "answer") {
        const kept = b.text.split(/(?<=[.!?])\s+/).filter((s) => !foreign.some((f) => s.includes(f))).join(" ");
        b.text = kept || "Here's what I'd suggest.";
      }
    }
  }
  return { ...resp, blocks };
}
