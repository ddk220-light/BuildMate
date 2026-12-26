// CPU-only unit tests verifying all 5 fixed script blind spots + Layer 1/2/3 guardrails.
// Usage: node packages/commerce-core/scripts/test_guardrails.ts
import assert from "node:assert/strict";
import { buildSystemPrompt } from "../src/prompt.ts";
import { parseResponse } from "../src/protocol.ts";
import { loadSkill } from "../src/registry.ts";
import { createSession } from "../src/session.ts";
import { loadLocale, loadStore } from "../src/store.ts";
import { lookupPolicy, searchCatalog } from "../src/tools/universal.ts";
import { UNIVERSAL_VERIFIERS } from "../src/verifiers/universal.ts";

const runAll = async () => {
  // 1) Sold-out surfacing + query_coverage on robocraze
  const robo = loadStore("robocraze");
  const roboLoc = loadLocale(robo.manifest.locale);
  const roboSess = createSession(robo.manifest.locale);
  const sRes = await searchCatalog.run({ query: "5mm red green LED" }, { store: robo, session: roboSess, locale: roboLoc });
  const soldOut = (sRes.data.sold_out_matches as any[]) || [];
  assert.ok(soldOut.length > 0, "Expected sold_out_matches for 5mm red/green LED on robocraze");
  assert.ok(soldOut.some((x) => /red/i.test(x.title)), "Expected sold-out Red LED to appear in sold_out_matches");
  assert.ok(soldOut.every((x) => !("id" in x)), "sold_out_matches MUST omit id so sold-out IDs never enter known_ids");
  assert.ok(sRes.data.query_coverage && ((sRes.data.query_coverage as any).missing_terms || []).length > 0, "Expected query_coverage.missing_terms for red/green");
  console.log("PASS 1: search_catalog surfaces sold_out_matches (no IDs) + query_coverage:", sRes.data.query_coverage);

  // 2) Breadboard ranking: real solderless breadboard ranks ABOVE breadboard power supply module & noisy warning suppressed
  const bbRes = await searchCatalog.run({ query: "breadboard", max_price: 200, limit: 5 }, { store: robo, session: roboSess, locale: roboLoc });
  const bbItems = (bbRes.data.items as any[]) || [];
  assert.ok(bbItems.length > 0, "Expected breadboard items");
  assert.ok(!/power\s*supply/i.test(bbItems[0].title), `Expected real breadboard at #1, got: ${bbItems[0].title}`);
  const bbSoldOut = bbRes.warnings.some((w) => w.code === "SOLD_OUT_MATCHES");
  console.log(`PASS 2: breadboard #1 is "${bbItems[0].title}" (₹${bbItems[0].price}) | SOLD_OUT_MATCHES=${bbSoldOut}`);

  // 3) Spec-contradiction verifier closes the "closest alternative" loophole while allowing honest naming
  const specV = UNIVERSAL_VERIFIERS.find((v) => v.id === "spec_contradiction")!;
  const dummyCtx = { store: robo, session: { ...roboSess, known_ids: ["6802855887001"] }, locale: roboLoc, toolResults: [], runTool: async () => ({ ok: true, data: {}, warnings: [] }) };
  const loophole = { blocks: [{ type: "say" as const, text: "Pivot:" }, { type: "products" as const, items: [{ id: "6802855887001", reason: "Closest in-stock red alternative" }] }] };
  const lIss = await specV.check(loophole, dummyCtx);
  assert.ok(lIss.some((i) => i.code === "SPEC_CONTRADICTION"), "Expected SPEC_CONTRADICTION to catch 'Closest in-stock red alternative' on a White LED");
  const honestSwap = { blocks: [{ type: "say" as const, text: "Pivot:" }, { type: "products" as const, items: [{ id: "6802855887001", reason: "Closest in-stock 5mm white LED alternative (red is sold out online)" }] }] };
  const hIss = await specV.check(honestSwap, dummyCtx);
  assert.equal(hIss.length, 0, "Expected 0 issues when real color 'white' is stated");
  console.log("PASS 3: spec_contradiction closes 'closest' loophole and accepts honest naming");

  // 4) Policy lookup sibling expansion + structured store_policy_summary
  const zoci = loadStore("zocivoci");
  const zPol = await lookupPolicy.run({ question: "cash on delivery COD payment policy" }, { store: zoci, session: createSession("en-IN"), locale: loadLocale("en-IN") });
  const zPassages = (zPol.data.passages as any[]) || [];
  assert.ok(zPassages.some((p) => /3,000|3000/.test(p.text)), "Expected Zoci Voci COD part 3 (₹3,000 cap) via sibling expansion");
  assert.equal((zPol.data.store_policy_summary as any)?.cod_max_cart, 3000, "Expected structured cod_max_cart=3000 in store_policy_summary");

  const ourplace = loadStore("ourplace");
  const opPol = await lookupPolicy.run({ question: "What is the return policy timeframe for cookware and pans?" }, { store: ourplace, session: createSession("en-US"), locale: loadLocale("en-US") });
  assert.equal((opPol.data.store_policy_summary as any)?.return_window_days, 100, "Expected structured return_window_days=100 from compiled rules.json");
  console.log("PASS 4: lookup_policy returns sibling parts + structured store_policy_summary (COD ₹3,000, Our Place 100d)");

  // 5) PC build CPU ↔ RAM DDR4/DDR5 mismatch caught independent of motherboard
  const pcSkill = await loadSkill("pc_build");
  const checkPc = pcSkill.tools.find((t) => t.declaration.name === "check_pc_compatibility")!;
  const rf = loadStore("rigforge_us");
  const pcRes = await checkPc.run({ ids: ["rf-cpu-2", "rf-mb-3", "rf-ram-3", "rf-gpu-4", "rf-case-1"] }, { store: rf, session: createSession("en-US"), locale: loadLocale("en-US") });
  const codes = pcRes.warnings.map((w) => w.code);
  assert.ok(codes.includes("SOCKET_MISMATCH") && codes.includes("RAM_CPU_MISMATCH") && codes.includes("GPU_TOO_LONG"), `Expected all 3 PC bugs caught, got: ${codes.join(",")}`);
  console.log("PASS 5: pc_build catches all 3 bugs:", codes);

  // 6) Unseen warranty tool resolves product names & empty IDs using compiled rules.json
  const unseen = await loadSkill("eval_unseen_tools");
  const checkWarranty = unseen.tools.find((t) => t.declaration.name === "check_warranty_eligibility")!;
  const wName = await checkWarranty.run({ ids: ["Titanium Always Pan Pro"], purchase_days_ago: 180, issue_type: "defect" }, { store: ourplace, session: createSession("en-US"), locale: loadLocale("en-US") });
  const wItem = ((wName.data.items as any[]) || [])[0];
  assert.ok(wItem && /lifetime/i.test(wItem.warranty_coverage), `Expected lifetime warranty for name lookup, got: ${JSON.stringify(wItem)}`);
  const wEmpty = await checkWarranty.run({ ids: [], purchase_days_ago: 40, issue_type: "wear_and_tear" }, { store: ourplace, session: createSession("en-US"), locale: loadLocale("en-US") });
  assert.equal(wEmpty.data.store_return_window_days, 100, "Expected store_return_window_days=100 on empty ids");
  console.log("PASS 6: check_warranty_eligibility resolves product names + empty ids via Layer 3 rules.json");

  // 7) Handoff policy + parseResponse + prompt check
  const handoffV = UNIVERSAL_VERIFIERS.find((v) => v.id === "handoff_policy")!;
  const confetti = loadStore("confetti");
  const cIss = await handoffV.check({ blocks: [{ type: "say" as const, text: "Escalate" }, { type: "handoff" as const, mode: "human_chat" as const, summary: "custom" }] }, { store: confetti, session: createSession("en-IN"), locale: loadLocale("en-IN"), toolResults: [], runTool: async () => ({ ok: true, data: {}, warnings: [] }) });
  assert.ok(cIss.some((i) => i.code === "UNAUTHORIZED_HANDOFF"));
  const pNew = parseResponse('{"check":{"asked":"x","matched":"y","missing":"z","path":2},"blocks":[{"type":"say","text":"ok"}]}');
  assert.equal(pNew.resp?.check?.path, 2);
  const skills = await Promise.all(zoci.manifest.skills.map((s) => loadSkill(s)));
  const sys = buildSystemPrompt(zoci, skills, loadLocale("en-IN"), createSession("en-IN"));
  assert.ok(sys.includes("Voice dials:") && sys.includes("direct_contact_exception"));
  console.log("PASS 7: handoff_policy, parseResponse, and prompt builder all green");
};

await runAll();
