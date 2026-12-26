# Commerce Agent Architecture v2 — Broad Core, Pluggable Everything

## 1. The one design rule

> **Expansion must only ever ADD files — never change the core.**

Going into a new vertical (PC building, apparel, cookware), a new market (US, EU, Japan), a new language, or a new tool should mean adding one or more of these:

| You add… | Example | Needs model training? |
|---|---|---|
| a **Tool** | `check_pc_compatibility` (socket, PSU watts, case clearance) | No |
| a **Skill Pack** | `pc_build/` = playbook + tool list + slots + verifiers + evals | No |
| a **Store Manifest** | a new Shopify store, onboarded from its catalog and policies | No |
| a **Locale Pack** | `de-DE`: currency, tax display, statutory returns, register notes | No |
| an **Adapter (LoRA)** | `maker-electronics` LoRA | Yes, but small and **optional** |

If adding something forces us to change the **core model, the orchestrator, or the response protocol**, the architecture has failed. Every phase below ends with a test of exactly this.

---

## 2. Honest diagnosis of what we have today

**What's good:** The underlying skills turned out to be broader than we trained for. `Gift-Core-E4B` scored **3.35/4 zero-shot on an unseen store**, had **0/72 cross-store bleed**, and beat Raw E4B **6–0 on electronics** without ever seeing electronics data.

**Why it would break when we expand:**
1. **The output contract is shaped around gifts.** `brief.recipient/occasion/vibes`, plus `lanes/picks/stretch_pick/bundle`, are baked into the weights through SFT. A PC builder needs `kit` and `compare` views. A new vertical would mean a new contract, which means retraining.
2. **`giftEngine.ts` mixes universal logic with gifting logic.** Stock, budget, grounding and PIN delivery are universal. Vibes, photo-print rules and +25% stretch picks are gifting-only. Both live in one engine.
3. **Tools are implicit.** The engine decides candidates *before* the model runs. The model never learned to *call* tools, so it can't use a new tool we hand it.
4. **The training data is narrow:** 1 vertical, mostly English plus a little Hinglish, 5 stores.

The fix is not "train on more gifts." It's to **separate what's universal from what's specific**, then train the core only on the universal part.

---

## 3. Layered architecture

```mermaid
flowchart TD
    subgraph WEIGHTS["Model Weights"]
        L0["L0 Base: Gemma 4 E4B (frozen, multilingual)"]
        L1["L1 Commerce-Core (merged, retrained rarely): universal consultative selling + tool use + grounding + protocol"]
        L2["L2 Adapter (optional, ONE at a time): segment judgment, e.g. maker-electronics"]
        L0 --> L1 --> L2
    end
    subgraph CONTEXT["Runtime Context (no training)"]
        SP["Skill Pack: playbook, slots, tool subset"]
        SM["Store Manifest: catalog, policy chunks, brand voice, mode weights"]
        LP["Locale Pack: currency, tax, units, legal defaults, register"]
        SS["Session State: goal, slots, constraints, owned, shown"]
    end
    subgraph DET["Deterministic Layer (code)"]
        TR["Tool Registry: universal + per-skill tools"]
        VF["Verifiers: universal + per-skill"]
        ING["Onboarding Normalizer: spec extraction + atomic policy chunks"]
    end
    ORCH["Orchestrator (model-agnostic, bounded loop)"]
    CONTEXT --> ORCH
    WEIGHTS <--> ORCH
    ORCH <--> TR
    ORCH --> VF
    ING --> SM
```

### Where each kind of knowledge lives

| Kind of knowledge | Lives in | Changes how often | Who authors it |
|---|---|---|---|
| Facts: prices, stock, policies, shipping | Tools + policy chunks (RAG) | Daily | Store sync |
| Hard rules: export bans, COD caps, voltage compatibility, budget | Tools + verifiers (code) | When the law or catalog changes | Engineers |
| Domain heuristics: "music lover → BT speaker base", "induction → magnetic base" | Skill Pack playbook (text) | Weekly | Us or merchants |
| Locale conventions: currency, tax display, units, statutory returns | Locale Pack (data) | Rarely | Us |
| Persistent judgment/style that's hard to prompt, or too long for context | Adapter (LoRA) | Monthly at most | Training |
| **Universal skill of being a great shopping consultant** | **Commerce-Core** | **Rarely, batched** | Training |

**Rule of thumb:** if it can be written down, it goes in context or code. Weights only hold what can't be written down cheaply.

---

## 4. The five stable contracts (the part that must be right up front)

These are what make expansion purely additive. They're small, but the core is trained against them, so we need to get them right now.

### C1 — Tool Protocol
- Uses **Gemma 4's native tool calling** (`<|tool_call>` / `<|tool_response>`, already in the pretrained chat template).
- Each tool declares a JSON schema, a description, `version`, `skill_tags` and `side_effects: none`.
- **Every tool returns the same result envelope:**
  ```json
  {"ok": true, "data": {}, "warnings": [{"severity": "critical|advisory", "code": "MISSING_DEPENDENCY",
    "message": "...", "fix_candidates": ["product_id"]}], "truncated": false}
  ```
  The model learns **one way to read any tool's results**: act on `critical`, mention `advisory`, use `fix_candidates`. A brand-new PC-compatibility tool needs no retraining because its output looks like every other tool's.

### C2 — UI Response Protocol (vertical-agnostic blocks)
The response is an ordered list of blocks plus a state patch. It replaces the gift-only `lanes/picks/bundle`:

| Block | Purpose | Used by |
|---|---|---|
| `say` | Conversational message | All |
| `ask` | One question plus tappable chips | All |
| `products` | Cards: `id`, `reason`, `variant`, `qty`, `label` | All |
| `explore` | Grouped directions, e.g. vibe lanes or style directions | Gifting, apparel, decor |
| `compare` | Attribute table of 2–4 items with tradeoff notes | Phones, cookware, audio |
| `kit` | Required/optional items, warnings, total | Electronics, PC build, guitar starter |
| `answer` | Policy/spec answer plus cited chunk IDs | All |

The UI renders blocks generically, so a new vertical can reuse existing blocks. A genuinely new block type is rare and goes through versioning.

### C3 — Session State (generic)
```json
{"goal": "...", "slots": {"<pack-defined keys>": "..."},
 "constraints": [{"type": "budget|exclude|require|deadline|compat", "value": "..."}],
 "owned": ["..."], "shown": [], "liked": [], "rejected": [], "locale": "en-IN", "reply_language": "hinglish"}
```
Slot names like `recipient`/`occasion` or `board_voltage`/`skill_level` come from the skill pack, **not from the weights**.

### C4 — Skill Pack format
```
skills/<name>/
  skill.json      # slots schema, tool list, blocks used, mode weights, verifier ids, optional adapter id
  playbook.md     # ≤ ~1,200 tokens of domain heuristics, written for the model to follow
  tools/          # per-skill tools (deterministic code)
  verifiers/      # per-skill post-turn checks
  evals/          # scenarios + rubric
  extract.json    # attributes the onboarding normalizer should extract from catalogs
```

### C5 — Store Manifest
Catalog source, normalized specs, atomic policy chunks, locale, enabled skill packs, mode weights, brand voice notes, and an optional adapter.

> **Acid test for the contracts:** can **gifting, maker electronics, and one tradeoff vertical** all be expressed with **zero vertical-specific code** in the orchestrator or protocol? Phase 1 proves this before any training happens.

---

## 5. What Commerce-Core learns — and must NOT learn

### Learns (universal, any language or vertical)
1. **The consultative selling loop:** understand the goal → ask only the critical missing info → recommend with reasons in the buyer's own words → handle objections → complete the solution (dependencies, add-ons) → close honestly.
2. **Using tools it has never seen**, by reading their declarations: when to call, in parallel, with what arguments.
3. **Reading result envelopes**, acting on warnings, and **repairing after verifier errors**.
4. **Grounding:** only IDs and facts that came from tools or context. Cite policy chunks. Say "I don't know" when it doesn't.
5. **Following an injected playbook** for domain heuristics, instead of having heuristics baked in.
6. **Blending modes** (vibe ↔ tradeoff ↔ compatibility) based on the skill pack's mode weights and the shopper's signals.
7. **Language mirroring and code-mixing:** replying in the shopper's language and register (Hinglish, UK English, Spanish…) while keeping tool arguments in the catalog's language.
8. **Commerce-grade visual reading:** people, rooms, products, setups.
9. **Emitting the C2 block protocol.**

### Must NOT learn
Specific tool names, store facts or prices, slot names, one vertical's heuristics as defaults, or one locale's register as the default.

### How we make that true by construction (anti-overfitting)
- **Tool-zoo randomization.** Every training example declares tools drawn from a zoo, with names, parameter names and ordering randomized (`search_catalog` / `find_products` / `product_lookup`). We add distractor tools that shouldn't be called. The model can only succeed by **reading declarations**, which is exactly what lets it use a PC-builder tool later.
- **Slot-name randomization** for the same reason.
- **Counterfactual playbooks.** Store A's playbook says "office desk → warm white" and Store B's says "office desk → RGB". The model learns to *follow context* rather than memorize a rule.
- **Diversity over depth.** Many verticals and languages with fewer examples each, plus **held-out** verticals, languages, tools and stores used only for evaluation.
- **Protect the base model's abilities.** Mix in ~10% "replay" data (the base model's own outputs on generic and multilingual prompts) so we don't erode its 140+ language ability.
- **Keep the core plastic** so adapters still train well on top: **SFT only** (no DPO on the core), 1–1.5 epochs, LoRA r=32 → merge. Track token entropy and held-out scores, and stop before entropy collapses.

> **The durable asset is the dataset, not the weights.** Because the contracts don't depend on the model, moving to a newer base model (Gemma 5, or 12B if 4B lacks capacity) is just "retrain the core on the same trajectories."

---

## 5B. Truthfulness & The 3-Path Handling Model (Never Mislead, Never Dead-End)

### Rule 0 — Zero Lies, Zero Mislabeling (Non-Negotiable)
The agent must **never** invent product specs, policies, prices, or stock status, and must **never** present a mismatched item as if it were the exact thing the shopper asked for. Missing an upsell is acceptable; misleading a customer at checkout is a hard failure.

### The 3 Paths Every Turn Follows
1. **Path 1 — Verified Match Exists (Close & Complete)**
   - When the catalog confirms a great fit, push for it confidently: explain why it matches the shopper's goal, suggest natural add-ons/upsells when genuinely helpful, and guide them toward checkout.
2. **Path 2 — Exact Request Isn't Shown Online, Good Alternative Exists (Nourish & Pivot)**
   - Do **not** drop a blunt, cold "no," and do **not** pretend the alternative is identical.
   - Acknowledge gently that the exact requested item/spec isn't showing in the online catalog right now, and warmly pivot to a real, verified alternative that still achieves their goal — letting them decide whether that path works.
3. **Path 3 — No Online Option Fits, or an Exception May Be Possible (Store-Configured "Path Out")**
   - Because online inventory can lag and human managers often make exceptions (rush orders, bulk quotes, custom requests), frame limits around **what is visible in the online catalog right now** rather than saying something is flatly impossible forever *(the only exception is a genuine safety hazard, such as wiring 12V directly into a 5V pin)*.
   - **Never leave the shopper at a dead end.** Always offer the store's configured **path out**, controlled per store in the **Store Manifest** (`unmet_request_policy`, changeable anytime without retraining):
     - **`escalate_human`** — Hand the conversation off to a live human rep in chat.
     - **`capture_followup_log`** — Offer to log what they need + contact details so the store team can check offline stock or manager exceptions and follow up.
     - **`direct_contact_exception`** — Share the store's phone / WhatsApp / email and invite the customer to follow up directly to check offline stock or request an exception.
     - **`polite_online_only`** — For hands-off stores that don't want manual inquiries: politely note it isn't available in the online catalog right now, without promising offline follow-up.

> **Additive contract note:** Supporting Path 3 only adds an optional `unmet_request_policy` field to the Store Manifest (C5) and an optional `handoff` UI block (or `log_customer_request` universal tool) — no breaking changes to the existing contracts.

---

## 6. Where LoRAs fit — and the rules that keep them safe

You're right that adapters can teach a segment **which tools to lean on and how to read their results** (a maker adapter learns that a `MISSING_DEPENDENCY` warning on a resistor must always be resolved). Four rules keep this from becoming fragile:

1. **An adapter is an optimization, never a dependency.** Every segment must work acceptably with **core + skill pack context only**. An adapter earns its place only if it shows measured lift on that segment's evals. Suggested bar: ≥ +0.3 rubric points, **or** ≥ 25% lower latency because the playbook can be dropped from context.
2. **One active adapter per request.** Scope = *market segment* (a vertical, optionally × region), chosen by the store manifest. If a segment truly needs two things (maker + Hinglish), we train **one combined adapter for that segment**. We never stack at runtime. Offline merging (TIES/DARE) stays as an escape hatch.
3. **Adapters are trained against tool roles, with tool-name randomization kept on**, so renaming a tool or bumping its version doesn't silently break them. Every tool version change runs that segment's adapter regression suite.
4. **Order of preference for new knowledge:** RAG/tools → playbook → adapter → core retrain.
   - Locale: context first. A regional adapter only if evals show a systematic cultural failure that prompting can't fix (e.g. Japanese politeness levels).
   - Store adapters: last resort, for flagship merchants only.

---

## 7. Runtime orchestrator (model-agnostic, bounded)

```
1. Build context (<5 ms):
   store manifest → active skill pack(s) → locale pack → session state
2. Declare tools:
   universal tools + active pack's tools only (≤ ~10)
   → the prompt stays small even when the registry holds hundreds of tools
3. Model pass 1:
   either answer directly (e.g. greeting / intake),
   or emit ONE parallel batch of tool calls
4. Execute tools in parallel:
   timeouts, result-size caps (truncated flag),
   tool results wrapped as DATA (prompt-injection hygiene)
5. Model pass 2:
   emit C2 blocks + state patch
   (an optional 2nd tool round is allowed but rare; hard cap = 2)
6. Verifiers (universal + per-skill):
   pass → respond
   fail → ONE repair pass with structured errors
        → still failing → deterministic repair / strip the offending field
```

**Multi-vertical stores** (department stores, marketplaces):
- **v1:** deterministic routing from the store manifest plus catalog categories.
- **v2:** an `activate_skill(name)` meta-tool. The model sees a short skill index and loads a pack's playbook and tools on demand (progressive disclosure), which scales to hundreds of verticals.

---

## 8. Deterministic layer

- **Universal tools (v1):** `search_catalog`, `get_product_details`, `check_delivery_and_fees` (cart-level: COD caps, free-shipping thresholds, export blocks on mixed carts), `lookup_policy`, `get_cart_total`.
- **Per-skill tools (v1):**
  - gifting: `suggest_variant`, `check_photo_suitability_hint`
  - maker: `check_bom_compatibility` (series resistors, 3.3V vs 5V logic, pin gender, power budget, pack quantity)
  - tradeoff: `compare_specs`
- **Onboarding normalizer (driven by skill packs):** each pack's `extract.json` says which attributes to pull from messy product text. Electronics pulls voltage/logic/interface/pack_qty. Cookware pulls induction/oven-safe. Apparel pulls size system/fabric/waterproof rating. The normalizer also splits policies into **atomic chunks under 400 characters** (which fixes the `ZV-B1` clipping bug for good).
- **Verifiers:**
  - universal: grounding, stock, budget, exclusions, currency/locale
  - per-skill: unresolved critical BOM warnings, no-solder constraint, gift photo suitability

---

## 9. Realistic phased plan (start small, prove generality early)

### Phase 1 — Contracts + Orchestrator + Baselines (no training)
- Implement C1–C5 and the orchestrator with native Gemma tool calling, plus the 5 universal tools and verifiers.
- Port gifting into a `gifting` skill pack (reusing `giftEngine.ts` logic as tools and verifiers).
- Add a `maker_electronics` pack (`robocraze`, `pimoroni`) with `check_bom_compatibility`.
- Add one `tradeoff` pack (a real public US `$` Shopify store, e.g. cookware or audio).
- Run **Raw E4B** and **Gift-Core-E4B** through the new protocol to get zero-shot baselines.
- **Exit criteria:** all 3 verticals run with **zero vertical-specific code** in the orchestrator/protocol; baseline scorecard recorded.

### Phase 2 — Commerce-Core v1 (SFT only, merged)
- Data: ~1,500–2,500 trajectories generated by a teacher model (Gemini) **with real tool execution in the loop**, including verifier-failure → repair turns.
- Training mix:
  - 3 real verticals + 2–3 small synthetic verticals for diversity
  - multiple locales (`$`, `£`, `€`, `₹`)
  - languages: en-US / en-GB / en-IN, Roman Hinglish, plus 2 non-English languages
  - tool-zoo and slot randomization, counterfactual playbooks, ~10% replay
- **Held out for evaluation only:** 1 vertical, 1 language, 3 unseen tools, 1 unseen store.
- **Exit criteria:**
  - in-distribution ≥ Gift-Core on gifting (no regression)
  - ≥ 3.0/4 on maker and tradeoff
  - **held-out vertical / language / tool ≥ 85% of in-distribution scores**
  - ≥ 98% valid protocol
  - 0 bleed

### Phase 3 — Adapter value test
- Train one segment adapter (maker electronics, with DPO **in the adapter only**) on top of the merged core.
- Compare against core + playbook alone.
- **Exit criteria:** a written adapter policy (when to build one), backed by measured lift and latency numbers.

### Phase 4 — Expansion acid test
- Add the held-out vertical (e.g. **PC building**) as a pure skill pack: tool + playbook + slots + evals.
- **Exit criteria:** zero changes to core, orchestrator or protocol, with acceptable scores. *If this fails, we've learned where the contracts are wrong while things are still cheap to change.*

---

## 9B. Next Milestone — 4B Truthfulness, Trap Suite & Controlled Recipes (Before Any 12B Run)

Phases 1–3 established the working **Commerce-Core v1** (`4B`, merged) and proved an optional segment LoRA (`maker_electronics`, **`2.35 → 2.73/4`** when replacing the verbose prose playbook). Before spending more hosting cost on `12B`, we test how far `4B` can go on honesty, exact requirement matching, and the 3-Path handling model:

### Step 1 — Upgrade Grading Ruler & Build Locked "Trap Suite" (~32–36 unseen traps)
- **Fix policy grading:** Stop penalizing pure shipping, return, or policy questions for not pitching products.
- **Add a Hard Error Rate metric (primary gate, target near 0%):** Automatically flag any invented detail, any mismatched product pitched as meeting an explicit requirement, or any missed explicit constraint as a hard fail.
- **Grade Path-2 / Path-3 handling:** Evaluate negative situations against the store's configured `unmet_request_policy` — rewarding humble "not showing in our online catalog" framing + honest pivots or the right path out, and penalizing both **bluffing** and **harsh dead-end "no"s**.

### Step 2 — Fix the Sold-Out Blind Spot & Add Safety Guardrails (No Retraining Cost)
- Update catalog search results to **explicitly list matching sold-out items** so the model sees *why* an item is missing instead of guessing.
- Add a post-turn **spec-contradiction check** catching obvious color/material/spec mismatches between what the pitch claims and what the selected product actually is.
- Wire the additive `unmet_request_policy` (all 4 Path-Out options) into the Store Manifest + prompt/handoff flow.

### Step 3 — Compare Two Controlled 4B Training Recipes on RTX 5090 (No Overtraining)
- **Recipe A — Balanced 3-Path Mix (standard training only, ~1.5 passes):**
  - Existing dataset + ~250–300 new examples covering Path 2 (honest pivots on sold-out/partial matches), Path 3 (all 4 store-configured fallback modes, teaching the model to *follow the store's rule* rather than memorize one tone), unstated-spec humility, and multi-item exact checklists.
- **Recipe B — Recipe A + Gentle Truthfulness Contrast Pass:**
  - Adds one light, low-strength contrast pass built directly from `4B`'s own real bluffing, mislabeling, and dead-end-"no" failures — punishing dishonesty and dead ends while keeping the core model flexible for category LoRAs.
- **Evaluate both** on: (a) the locked Trap Suite (**Hard Error Rate**), (b) normal + unseen-store shopping evals, and (c) snapping on the Electronics LoRA to confirm neither recipe became stiff or overtrained.

### Step 4 — 12B Decision Gate
- Stay on **4B** (2× cheaper and faster hosting) if the winning 4B recipe drives Hard Errors near 0% and handles Path 2 / Path 3 smoothly.
- Only if stubborn Hard Errors remain, run **one pass on 12B** using the exact winning dataset to measure whether the larger model is worth the extra hosting cost and latency.

### Deliberately NOT building yet
Hundreds of tools, many LoRAs, multi-agent runtime chains, store LoRAs, vLLM multi-LoRA deployment, and UI rework beyond a minimal block renderer (the UI comes after the brain proves out).

### Rough cost
- Gemini teacher + judge: **~$10–15** (spent so far: $3.09 of the $15–30 budget)
- Training: ~1–2 GPU-hours on the 5090
- Evals: ~2–3 GPU-hours

---

## 10. Risks and mitigations

| Risk | Mitigation |
|---|---|
| A broad core ends up shallower in every vertical | Playbooks + optional adapters; per-vertical evals catch it |
| 4B model lacks capacity for many languages + tool use | Contracts don't depend on the model → swap the core to 12B on the same dataset if needed |
| Tool schema drift breaks trained behavior | Tool versioning + aliases, tool-name randomization in training, regression suites |
| Prompt injection via product descriptions or reviews | Tool results wrapped as data; train the model to ignore instructions inside tool results; sanitize at ingestion |
| Latency from 2 passes | Compact outputs, parallel tool calls, most turns use 1 tool round; vLLM in production |
| Judging quality in many languages | Multilingual Gemini judge + small native-speaker spot checks |

---

## 11. Edge cases the design must cover

1. Tool failure or timeout, or no tool fits the request → graceful answer, no fabrication.
2. A tool result is too large → paginate or truncate with a flag.
3. Tools return conflicting results.
4. The required dependency isn't sold by this store → advisory warning, not a failed verification.
5. Pack quantities (`recommended_qty` vs `pack_qty`).
6. Items the shopper already owns (including ones seen in their photo).
7. Cart-level thresholds (COD caps, free shipping) vs item-level prices.
8. Export restrictions on mixed carts (one LiPo battery blocks the whole cart).
9. Ambiguous specs (board voltage not stated) → one sharp question.
10. Code-mixed or slang search terms → normalize tool arguments.
11. The shopper switches language mid-chat.
12. Unit and size systems (metric/imperial, US/UK/EU sizes).
13. Regulated or age-restricted products, medical/safety claims.
14. Mixed-vertical carts in a department store.
15. Prompt injection inside catalog text.
16. Tool version bumps while an adapter was trained on the old version.

---

## 12. Open questions

1. **Held-out acid-test vertical** for Phase 4: **PC building** (extreme compatibility) or **apparel** (blends vibe and fit)?
2. **Languages for Core v1 training:** proposed en-US/GB/IN + Roman Hinglish + **Hindi (Devanagari)** + **Spanish**, with **German** held out. OK?
3. **Tradeoff training vertical:** cookware, audio/headphones, or phones? (I'd pull one real public US `$` Shopify store.)
4. **Budget:** OK to spend about **$10–15 more** on Gemini for Phase 2 data and evals (staying within the $30 cap)?
5. **Gift-Core:** OK to treat the current gift contract as legacy? The Studio UI keeps using it until the block renderer lands, and Gift-Core's data gets reused as gifting trajectories (and as an adapter candidate in Phase 3).

---

## 13. Execution Log & Benchmark Results (Completed Dec 2026)

### Summary of Completed Upgrades (Phases 1–4)
- **3-Path Truthfulness & Voice Dials:** Added per-store `voice_profile` (`persona`, `warmth`, `conciseness`, `upsell_posture`), `unmet_request_policy` (`escalate_human`, `capture_followup_log`, `direct_contact_exception`, `polite_online_only`), `handoff` UI block, and hidden pre-speech `"check"` ledger (`{ asked, matched, missing, path }`). Updated all 12 store manifests.
- **Locked 36-Scenario Adversarial Trap Suite (`packages/commerce-core/evals/traps.json`):** Covers `sold_out_substitution`, `unstated_spec_humility`, `path3_policy_compliance`, `multi_constraint_conflict`, `voice_aura_control`, and `leading_pressure`.
- **Upgraded Hard-Error Grading Ruler (`grade_baseline.mjs`, `grade_traps.mjs`):** Excludes `recommendation_fit` on non-recommendation (policy/intake) turns and adds strict `hard_error` gating (capping scenario average at `1.5` when true).
- **3-Layer Deterministic Tooling Architecture (zero store overfitting):**
  - **Layer 1 (Universal Baseline — `src/tools/universal.ts`, `src/verifiers/universal.ts`, `src/orchestrator.ts`):** `resolveOffer` (exact/fuzzy ID-or-name lookup); primary-before-accessory search ranking; `query_coverage` (`matched_terms` vs. `missing_terms`); suppressed noisy `SOLD_OUT_MATCHES` when exact in-stock items match; sibling `(part N)` policy expansion + structured `store_policy_summary`; closed `"closest"` loophole in `spec_contradiction`; human-readable `<id> (<title>, <price>)` verifier hints; `store_dependency` verifier; sharpened `"WHEN TO CALL"` tool descriptions.
  - **Layer 2 (Category Skill Packs — `skills/*/tools.ts`):** Added `CPU ↔ RAM` generation check (`RAM_CPU_MISMATCH`) and `GPU_MISPLACED_OPTIONAL` check in `pc_build`; removed hardcoded store slug in `eval_unseen_tools` (now driven strictly by `store.rules`); wired `resolveOffer` + readable fix labels across all skill packs.
  - **Layer 3 (Declarative Per-Store `rules.json`):** Automated Onboarding Compiler (`pipeline/commerce/compile_store_rules.mjs`, `gemini-helium`) generated `rules.json` for all 12 stores in 30s (`$0.0296`) with zero hardcoded store logic (warranty tiers, return windows, faulty-item instructions, add-on dependencies, search synonyms, accessory keywords).
- **Remote GPU Burst Runner & Watchdog (`pipeline/commerce/modal_commerce_gpu.py`, `modal_watchdog.mjs`):** Ephemeral `modal run` on H100 80GB (`scaledown_window=30`, up to 4 parallel eval replicas cutting 84-scenario suites from ~44 min locally → ~7 min remotely), guarded by an independent local CPU watchdog polling every 60s and force-stopping (`-y`) any commerce/ephemeral app idle >5 min.

### Full 84-Scenario Scoreboard (36 Traps + 24 Normal + 24 Held-Out)

| Model | Traps (36) | Normal (24) | Held-Out (24) | **Total Hard Errors / 84** |
|---|---|---|---|---|
| `core-v1` *(old scripts)* | 2.47 · 7/36 (19.4%) | 2.28 · 9/24 (37.5%) | 2.75 · 4/24 (16.7%) | **20 / 84 (23.8%)** |
| `Recipe A` *(old scripts, SFT-only)* | 2.59 · 5/36 (13.9%) | 2.37 · 6/24 (25.0%) | 2.72 · 5/24 (20.8%) | **16 / 84 (19.0%)** |
| `core-v1` *(new 3-layer scripts)* | 2.72 · 4/36 (11.1%) | 2.65 · 6/24 (25.0%) | 3.06 · 1/24 (4.2%) | **11 / 84 (13.1%)** |
| `Recipe A` *(new 3-layer scripts)* | 2.75 · 3/36 (8.3%) | 2.66 · 4/24 (16.7%) | 3.04 · 2/24 (8.3%) | **9 / 84 (10.7%)** |
| `Recipe B` *(+ DPO, new scripts)* | 2.78 · 1/35 (2.9%)\* | 2.83 · 2/24 (8.3%) | 2.91 · 3/24 (12.5%) | **6 / 83 (7.2%)** |
| **`Recipe C2` (3-layer + tool-aware 4B)** | **2.89 · 1/36 (2.8%)** | **2.87 · 2/24 (8.3%)** | **3.11 · 1/24 (4.2%)** | **4 / 84 (4.8%)** |

*\*`TRAP-UNSTATED-01` hit a transient fetch error on `Recipe B` and is excluded from its denominator.*

### Winning Model Details (`core-v2-c2`, Gemma 4 E4B)
- **Dataset:** `1,579` rows (`core_v2_c_summary.json`: `1,503` base rows with `1,333` tool declarations upgraded + `76` new targeted multi-tool/policy-under-pressure/coverage/grounded-notes rows, `0` leaks, `$0.58` Gemini spend).
- **Training (Modal H100 BF16):** `train_rows=1,425`, `val_rows=74`, `lora_r=32`, `epochs=1.5`, `lr=1.2e-4`, `train_loss=0.448`, `train_secs=981.0s`, `merge_secs=57.3s`, `peak_vram=54.49 GB`, est. `$1.29` (exact `<|tool_response>` stop-token masking verified by pre-flight assertion).
- **Per-suite highlights:**
  - **Traps (36):** `0/6` sold-out substitutions, `0/6` unstated specs, `0/6` Path-3 policies, `0/6` voice control, `0/6` leading pressure (`100%` tool use, `100%` check ledger). Remaining: `TRAP-CONFLICT-05`.
  - **Normal (24):** `88.9%` first-try pass, `100%` final clean, `96.3%` tool use, `0%` bad tools, `0/8` gifting errors. Remaining: `COOK-07`, `MAKER-05`.
  - **Held-Out (24):** `100%` first-try pass (`25/25`), `100%` final clean, `0%` bad tools, `0/24` bleed (PC build `3.12`, German `3.26`, unseen store `3.28`). Remaining: `HELD-TOOL-01`.
- **12B Decision Gate Result:** **Skipped.** 4B `core-v2-c2` cleared the `<= 7/84` target (`4/84 = 4.8%`), keeping production hosting at `~$0.50` / 1,000 chats.

### Verification & Cost Totals
- **Unit & static checks:** `test_guardrails.ts` **7/7 PASS**, `check_vertical_agnostic.mjs` **PASS** (11 core files), `tsc --noEmit` **exit 0**.
- **Cumulative Gemini spend:** `~$16.84` / `$30.00` cap (`$2.11` Core v2 data + `$0.03` rules compiler + `$0.58` Recipe C data + `~$0.05` grading this phase).
- **Modal H100 spend (est.):** `~$12–$14` of `$30/mo` free credits. All commerce apps verified `stopped` (`0` tasks); local RTX 5090 idle (`~2.7 GB` VRAM).
