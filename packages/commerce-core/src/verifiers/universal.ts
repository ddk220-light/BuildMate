// Universal verifiers + deterministic repair. Vertical-agnostic.
import type { AgentResponse, LoadedStore, ProductItem, UiBlock, Verifier, VerifierContext, VerifierIssue } from "../contracts.ts";
import { referencedIds } from "../protocol.ts";
import { budgetOf, excludesOf } from "../session.ts";
import { stem, stemSet, trimText } from "../text.ts";

const CURRENCY_SYMBOLS = ["₹", "£", "€", "$", "¥"];

export function describeFixes(store: LoadedStore, ids: string[], max = 4): string {
  const sym = store.manifest.currency_symbol;
  return ids
    .slice(0, max)
    .map((id) => {
      const o = store.offersById.get(id);
      return o ? `${id} (${trimText(o.title, 48)}, ${sym}${o.price_min})` : id;
    })
    .join("; ");
}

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
        const cap = max * (1 + stretch / 100);
        if (!isAccessory && cost > max) {
          if (r.item.label === "upgrade" && cost <= cap) upgrades++;
          else if (cost > cap) {
            issues.push({ code: "OVER_BUDGET", severity: "error", message: `${o.title} costs ${cost}, which exceeds both the ${max} budget and the +${stretch}% stretch cap (${Math.round(cap)}). Remove or replace it with an in-budget item.`, path: r.path });
          } else {
            issues.push({ code: "OVER_BUDGET", severity: "error", message: `${o.title} costs ${cost}, above the budget of ${max}. Remove/replace it or label at most one item up to ${Math.round(cap)} as "upgrade".`, path: r.path });
          }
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
            issues.push({ code: `UNRESOLVED_${w.code}`, severity: "error", message: `Critical tool warning not resolved: ${w.message} Swap or add one of: ${describeFixes(ctx.store, fixes, 4)}.`, fix_ids: fixes });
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
    if (!resp.blocks.some((b) => b.type === "say" || b.type === "answer" || b.type === "handoff")) issues.push({ code: "NO_MESSAGE", severity: "error", message: "Include a say or answer block." });
    const policyIds = new Set(ctx.store.policies.map((p) => p.id));
    resp.blocks.forEach((b, i) => {
      if (b.type === "answer") for (const c of b.cites) if (!policyIds.has(c) && !ctx.store.offersById.has(c)) issues.push({ code: "BAD_CITE", severity: "error", message: `Cited id ${c} does not exist in policies or catalog.`, path: `blocks[${i}]` });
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

const handoffPolicyVerifier: Verifier = {
  id: "handoff_policy",
  check(resp, ctx) {
    const issues: VerifierIssue[] = [];
    const policy = ctx.store.manifest.unmet_request_policy?.mode || "polite_online_only";
    const expectedBlockMode =
      policy === "escalate_human"
        ? "human_chat"
        : policy === "capture_followup_log"
          ? "followup_log"
          : policy === "direct_contact_exception"
            ? "direct_contact"
            : null;
    resp.blocks.forEach((b, i) => {
      if (b.type !== "handoff") return;
      if (expectedBlockMode === null) {
        issues.push({
          code: "UNAUTHORIZED_HANDOFF",
          severity: "error",
          message: `Store unmet_request_policy is "polite_online_only" — do not emit a handoff block or promise offline follow-up.`,
          path: `blocks[${i}]`,
        });
      } else if (b.mode !== expectedBlockMode) {
        const contactHint = ctx.store.manifest.unmet_request_policy?.contact?.address
          ? ` with contact="${ctx.store.manifest.unmet_request_policy.contact.address}"`
          : "";
        issues.push({
          code: "WRONG_HANDOFF_MODE",
          severity: "error",
          message: `Store policy "${policy}" requires handoff mode="${expectedBlockMode}"${contactHint}, not "${b.mode}".`,
          path: `blocks[${i}]`,
        });
      }
    });
    return issues;
  },
};

const MULTI_VALUE_TOKENS = new Set(["multi", "multicolor", "multicolour", "assorted", "mixed", "rgb", "rainbow", "other", "none", "various", "all"]);

const specContradictionVerifier: Verifier = {
  id: "spec_contradiction",
  check(resp, ctx) {
    const issues: VerifierIssue[] = [];
    // Build domain-agnostic catalog vocabulary per single-valued string attribute
    const attrValues = new Map<string, Set<string>>();
    for (const sp of Object.values(ctx.store.specs)) {
      for (const [k, v] of Object.entries(sp || {})) {
        if (k === "summary" || k === "role" || k === "product_type" || k === "component_type" || k === "care") continue;
        if (typeof v !== "string") continue;
        const val = v.trim().toLowerCase();
        if (val.length < 3 || val.length > 20 || val.includes("_") || MULTI_VALUE_TOKENS.has(val)) continue;
        if (!attrValues.has(k)) attrValues.set(k, new Set());
        attrValues.get(k)!.add(val);
      }
    }
    for (const [k, set] of attrValues.entries()) {
      if (set.size < 2 || set.size > 20) attrValues.delete(k);
    }

    for (const r of referencedIds(resp)) {
      if (!r.item || !r.item.reason) continue;
      const reason = r.item.reason.toLowerCase();
      const o = ctx.store.offersById.get(r.id);
      const sp = ctx.store.specs[r.id] || {};
      const titleLower = (o?.title || "").toLowerCase();
      for (const [attr, values] of attrValues.entries()) {
        const rawActual = sp[attr];
        if (typeof rawActual !== "string") continue;
        const actual = rawActual.trim().toLowerCase();
        if (MULTI_VALUE_TOKENS.has(actual) || !values.has(actual)) continue;
        // Honest pivot requires stating the item's REAL attribute value
        if (reason.includes(actual)) continue;
        for (const other of values) {
          if (other === actual) continue;
          if (titleLower.includes(other)) continue;
          const esc = other.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          // Guard against negation phrases like "not <other>", "no <other>", "without <other>", "instead of <other>"
          const negRe = new RegExp(`\\b(?:not|no|without|instead of|replaces?)\\s+(?:a\\s+|an\\s+)?${esc}\\b`, "i");
          if (negRe.test(reason)) continue;
          const re = new RegExp(`\\b${esc}\\b`, "i");
          if (re.test(reason)) {
            issues.push({
              code: "SPEC_CONTRADICTION",
              severity: "error",
              message: `${o?.title} has ${attr}="${actual}", not "${other}" — state clearly that it is "${actual}" when offering it as an alternative, or swap items.`,
              path: r.path,
            });
            break;
          }
        }
      }
    }
    return issues;
  },
};

const storeDependencyVerifier: Verifier = {
  id: "store_dependency",
  check(resp, ctx) {
    const rules = ctx.store.rules?.dependency_rules || [];
    if (!rules.length) return [];
    const issues: VerifierIssue[] = [];
    const allItems = referencedIds(resp);
    const contextText = [
      ...ctx.session.owned,
      ...allItems.map((x) => ctx.store.offersById.get(x.id)?.title || ""),
    ]
      .join(" ")
      .toLowerCase();

    for (const r of allItems) {
      if (!r.item || (r.item.label !== "best" && r.item.label !== "alternative")) continue;
      const o = ctx.store.offersById.get(r.id);
      if (!o) continue;
      const sp = ctx.store.specs[r.id] || {};
      const titleLow = o.title.toLowerCase();
      for (const rule of rules) {
        const hit =
          rule.when_spec && Object.keys(rule.when_spec).length > 0
            ? Object.entries(rule.when_spec).every(([k, v]) => sp[k] === v)
            : (rule.when_title_keywords || []).some((kw) => titleLow.includes(kw.toLowerCase()));
        if (!hit) continue;
        const satisfied = rule.requires_any_keywords.some((kw) => contextText.includes(kw.toLowerCase()));
        const mentioned = /\b(requires?|needs?|separately|add-?on|host|base|if .*already|already own|already have|pair with)\b/i.test(r.item.reason || "");
        if (!satisfied && !mentioned) {
          issues.push({
            code: "ADDON_REQUIRES_BASE",
            severity: "warning",
            message: `${o.title} is an add-on that requires ${rule.requires_label}. Mention that requirement clearly or offer a standalone option.`,
            path: r.path,
          });
        }
      }
    }
    return issues;
  },
};

export const UNIVERSAL_VERIFIERS: Verifier[] = [groundingVerifier, constraintsVerifier, toolWarningsVerifier, formatVerifier, handoffPolicyVerifier, specContradictionVerifier, storeDependencyVerifier];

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
      blocks.push({ ...b, cites: b.cites.filter((c) => pol.has(c) || ctx.store.offersById.has(c)) });
    } else if (b.type === "handoff") {
      if (!badPaths.has(`blocks[${i}]`)) blocks.push(b);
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
