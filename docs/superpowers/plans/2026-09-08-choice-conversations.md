# Single-pick choice conversations

**Goal:** Rewrite the 25 Pi/Pico development conversations to the user's specified product flow and make that flow reviewable locally.

**Spec:** User direction on September 8, 2026: zero or one skippable clarifying question per session; present three component options; user picks or supplies new context; revised context produces a new three-option set; stop at the single pick. No basket, build instructions or extra component workflow.

**Architecture:** Keep catalog and source captures unchanged. Use versioned draft conversations with structured option cards and explicit user selections. Update the local Review Studio and dataset preparation to understand the new actions. Preserve human review history and all catalog acceptances. No training, production edits, deploys or pushes.

**Existing BuildMate reference:** `src/server/lib/agents/options/prompt.ts` and `generator.ts` request exactly three differentiated product options with bestFor/keySpec/comparison. For this spike, the user's direction supersedes the existing prompt's similar-price requirement and bundle scope: different prices are acceptable when the capabilities and growth paths justify them.

## Data contract — three_options_v1

- Conversation field `interaction_contract: "three_options_v1"`. Preserve existing ID, title, scenario_family, tags, final_constraints, expected_resolution, acceptable_alternatives, known_gaps, review, messages.
- Messages alternate user/assistant, with 4, 6 or 8 messages as needed; do not pad an already completed selection.
- Actions: `clarify`, `offer_options`, `confirm_selection`. Existing v2 actions remain readable for historical records only.
- `clarify`: at most once and only the first assistant message. A single optional question about the most useful unknown. Explicitly allow skip; no second gate after skip. `options: []`, `selected_sku_ids: []`.
- `offer_options`: exactly three distinct real catalog SKUs. `selected_sku_ids: []`. `content` is a concise introduction plus invitation to pick A/B/C or provide context; option details live in `reference.options`, so consumers must render/serialize them. All option SKU/evidence IDs are included in the reference's catalog/evidence unions.
- Each option has `id` (A/B/C), `sku_id`, `product_name`, `best_for`, `key_spec`, `why_it_fits`, `tradeoff`, `growth_examples` (array of short realistic projects), `price_usd`, `price_checked_on` (2026-09-07), `availability` (exact snapshot value), `fit_status` (fit/conditional), `condition` (empty only for fit), and `evidence_card_ids`. Keep each option around 50–90 words of user-facing prose. Differences must be useful, not arbitrary price-tier padding.
- Three cards do not mean three verified fits. When hard constraints leave fewer than three matches, retain real useful alternatives only with `fit_status: conditional` and the explicit constraint change or verification required. The intro states when no card meets all current constraints. Never silently change budget, runtime, network, dimensions, assembly requirements, stock or uncertain variant identity. Tentative SKU 2733 must not be presented as a verified product option. Do not invent SKUs to reach three.
- User pick message adds `selection: {option_id, sku_id}` matching the latest displayed set. Only `confirm_selection` may populate `selected_sku_ids`, exactly the explicit user pick. Its `options` is empty; acknowledge the choice briefly and stop. Conditional selections must preserve their caveat. Selection is not checkout or a guarantee of availability.
- User refinement messages have no `selection`. Respond with a revised three-option set, never another clarifying question. Reuse a still-relevant option if justified; do not force nine unrelated products. A final choice is not mandatory in every draft: some deliberately end on the revised set.
- Every assistant reference retains `evidence_card_ids`, `catalog_sku_ids`, `selected_sku_ids`, `must_cover`, `must_avoid`, plus `options`.
- Include C05 and/or new T07 in references for the choice policy. Technical claims must also reference relevant existing board/project cards. Human reviews remain pending; these are synthetic reference examples, not observed model outputs.

## Implementation

- [x] Rewrite two disjoint conversation batches against this shared contract; cover answered clarification, explicit skip, direct options, user selection and user refinement.
- [x] Update Review Studio action controls, editable option cards, evidence references and validation. Smoke-test max-one clarification, three distinct options, and user-owned selection.
- [x] Update C05 and add T07 with a documented option-composition policy; create a versioned research/conversation release and independent RAG index with the existing source captures.
- [x] Update dataset preparation/evaluation serialization so structured options are included in reference output and no assistant-selected winner is expected.
- [x] Import as agent revisions using a before-state backup and preserve user edits, decisions and original dated inputs. Build/restart only the local Review Studio as required and verify through the existing Tailnet route.
- [x] Update the roadmap and report what is ready for user review. Training remains pending.

## Delivered

Imported local workspace revision 185: 25 choice conversations and four research-card changes/additions. Preserved all 47 accepted catalog records, 86 source records, source evidence and 98 original input fingerprints. Build and focused flow/replay tests pass; browser inspection confirmed the new cards and user-owned selection flow over the existing Tailnet route. See `research/raspberry-pi-rag/2026-09-08-choice-v3/delivery-verification.json`. Human review, base-model generation and training remain pending.
