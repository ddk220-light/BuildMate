# Retailer advisor product roadmap

**September 9 review simplification:** The current reference conversations end at three options, after zero or one clarification exchange. The minimal Studio shows one example at a time with Edit, Add feedback and Accept. Jobs shows only essentials; sources and research are closed by default. Selection/confirmation turns are removed from the 14 current examples. See the [minimal review delivery](../research/raspberry-pi-rag/2026-09-09-simple-review/README.md). Earlier diagram references to confirmation describe the prior interaction contract.

Updated 2026-09-09. Working scope: help a customer choose one Raspberry Pi or Pico from Adafruit through at most one optional question and three explained options. The user picks or adds context for a revised set. Future example: help a customer choose one laptop from Best Buy.

## Working agreement

Complete one small spike for each part of the end-to-end workflow. After each spike, document what worked, what was manual or specific to the retailer/category, and discuss how it could be generalized. Record reusable-product work in the backlog; do not automatically expand the spike into a framework or hardening exercise.

Continue through the whole Adafruit/Pi workflow using the existing snapshot. Reproducible ingestion, local-model-assisted catalog preparation, and a Best Buy connector are deliberate return items, not prerequisites for the next spike. This roadmap records direction; it does not authorize a production deployment.

## Current position

**Current product-design step — Personas → customer jobs → conversations.** Nine editable jobs now describe customer outcomes: automation, monitoring, recreating useful devices, practical learning and experiments, prototyping, integration and expansion. Each has current tools and an evidence-based priority rationale. BuildMate's proposed role comes after job review. Public sources establish recurring themes, not a measured popularity ranking. See the [customer jobs and research](buildmate-jobs-to-be-done.md).

**Latest conversation revision: 9 openers, 14 reference dialogues, human review pending.** Exactly one opener per persona explicitly compares Pi and Pico. Four task-specific openers go directly to three options; five have one relevant answered/skipped question. The default Studio collection shows this revised set. Twenty-five historical development dialogues are accessible separately. See the [current batch, research and self-review](../research/raspberry-pi-rag/2026-09-09-customer-jobs/README.md).

**Spike 1 — catalog: complete for the September 7 snapshot.** All 47 catalog approvals remain intact. This is still a dated retailer/category spike, not a generalized ingestion product.

**Spike 2 — research/RAG: previous source-only index available; revised-query verification pending.** The September 8 index contains 204 chunks from 25,696 selected words, with 52,309 captured words. Its recorded retrieval limitations still apply. This revision reuses that evidence and adds five cards plus six focused source notes in Studio. The new notes have not been embedded and the revised queries have not been retrieval-tested. Do this before model evaluation; keep authored reference answers out of RAG. See the [previous retrieval report](../research/raspberry-pi-rag/2026-09-08-jtbd/RETRIEVAL-REVIEW.md).

**Spike 3 — choice baseline: revised references delivered; model evaluation pending.** The user chooses from three explained options or supplies context to revise the list. Clarification is optional and only asks for a decision-relevant missing constraint. Human review precedes baseline answer generation and training.

The [local Review Studio](../review-studio/README.md) is available on [private Tailnet HTTPS](https://dragonstar.tail82a190.ts.net:8444/). It contains 47 approved catalog offers, 61 research cards, 102 sources and 39 saved conversation records (14 current plus 25 earlier drafts). All 224 unrelated review records survived the latest import unchanged. Save edits, accept or request changes, then Submit review and return with “process reviews”. No training or public deployment has started.

The retailer catalog remains in JSON files; technical evidence is now also stored in a separate local vector database. The catalog export contains 47 selected, non-discontinued listings: 25 Linux-computer/Compute Module variants, 9 Pico variants and 13 Pi-containing bundles. All 47 have API descriptions. At collection time, 16 reported in stock, 21 reported zero stock, and 10 returned unresolved negative stock codes.

Basic cleanup is done: numeric price fields, a common offer shape, coarse device/offer classes, readable description text, and availability interpretation while preserving raw values. Spike 2 adds a separate reviewed family/variant mapping and source-backed specification notes. Exhaustive typed specifications, a product-wide canonical variant schema and structured bundle contents are not done. Model-assisted cleaning has not been used.

Architecture/model research is documented. `Qwen/Qwen3-4B-Instruct-2507` is the proposed first answer model, not an evaluated Raspberry Pi advisor. The retrieval spike uses the installed Nomic embedding model; it has not run answer generation, training, a public inference service or BuildMate integration. Evidence cards await independent human review.

Evidence: [catalog spike report and repeat process](spikes/catalog-ingestion.md), [snapshot index](../research/raspberry-pi-spike/2026-09-07/README.md), [verification](../research/raspberry-pi-spike/2026-09-07/verification.json), [detailed design](../research/raspberry-pi-spike/2026-09-07/ARCHITECTURE.md).

## Architecture and stage boundaries

Catalog and research/retrieval nodes below are completed within their documented spike scope. The remaining nodes show the proposed workflow. Retailer offers change frequently; technical references and learned conversational behavior have different update cycles.

```mermaid
flowchart TD
    R[Retailer API or permitted feed] --> RAW[1. Raw offers and source timestamps]
    RAW --> OFFERS[1. Basic normalized catalog files]
    OFFERS --> MAP[2. Map offered variants to reference documents]
    SCENARIO[Specific project, constraints and decision questions] --> DOCS[Manufacturer and project documentation]
    DOCS --> MAP
    DOCS --> CAPTURE[2. Saved source sections, dates, hashes and parent documents]
    CAPTURE --> KNOW[2. Expanded cards plus source-passage RAG index]
    MAP --> KNOW
    OFFERS --> DATA[4. Reviewed project conversations]
    KNOW --> DATA
    DATA --> TRAIN[5. Local RTX 5090 training]
    TRAIN --> EVAL[5. Compare base plus RAG and fine-tune plus RAG]
    EVAL --> MODEL[6. Selected model inference API]
    USER[Customer project and added context] --> ADV[3. Single-pick advisor baseline]
    OFFERS --> ADV
    KNOW --> ADV
    OFFERS --> DEV[3. 14 current customer-job dialogues]
    KNOW --> DEV
    PERSONAS[Visitor personas] --> JOBS[Nine customer jobs]
    JOBS --> DEV
    DEV --> REVIEW[3. Local Review Studio: edit, accept and submit]
    OFFERS --> REVIEW
    KNOW --> REVIEW
    REVIEW --> APPROVED[3. Accepted subset with reviewed dependencies]
    APPROVED --> ADV
    ADV --> MODEL
    MODEL --> CHECK[Check selected offer and supported claims]
    OFFERS --> CHECK
    CHECK --> UI[7. Optional question or three explained options]
    POLICY[Always-present single-pick contract] --> ADV
    UI --> USER
    UI --> PICK[User picks one option]
    PICK --> FINISH[Confirm choice and finish]
    classDef complete fill:#dcfce7,stroke:#15803d,color:#14532d
    classDef pendingReview fill:#fef3c7,stroke:#d97706,color:#78350f
    class RAW,OFFERS,MAP,CAPTURE,REVIEW,PERSONAS,JOBS complete
    class KNOW,DEV,APPROVED pendingReview
```

For spike 3, the advisor invokes the unmodified base model locally. The model/API node becomes the selected fine-tuned model only after evaluation. The diagram does not require public hosting to test the earlier stages.

The catalog feeds both runtime selection and training-example construction. Offered variants guide reference-document discovery. The resulting reference evidence is supplied in training examples and retrieved during live conversations. Refreshing stock or price should not require retraining.

## Spike sequence

| Step | Status | Question the spike answers | Concrete finish | Generalization discussion afterward |
|---|---|---|---|---|
| 1. Catalog acquisition and basic normalization | **Complete — snapshot only** | Can we collect relevant real offers and produce usable files? | 47 full records, basic normalized offers, readable catalog, verification | Separate retailer connection, category selection and shared output. Deferred as G1–G3 below. |
| 2. Product facts and RAG | **Expanded corpus plus choice policy; human review pending** | Can project context retrieve useful evidence for three accurate options? | 204-chunk source-only index from the previous batch; six supplemental source notes saved, with revised retrieval probes pending | Keep always-present interaction policy separate from technical evidence and changing retailer offers. Discovery, section selection, claim review and refresh remain manual. |
| 3. Choice baseline | **In progress — choice drafts in Review Studio** | Can an untuned model offer three useful, grounded choices quickly and respect the user’s pick? | Nine openers / 14 current reference dialogues with editable choices; human review and model interactions remain | Reuse the interaction/output contract and review rubric across categories. Technical decision axes and authoring remain category-specific. |
| 4. Training examples | Planned | Can we create reviewable examples of good buying judgment? | Expand toward approximately 200 reviewed training/development dialogues, plus 40 independent held-out scenarios frozen before tuning; counts are experimental targets | Repeatable scenario construction and local-model assistance; separate category knowledge from behavior and keep held-out cases outside training/RAG. |
| 5. Local training and comparison | Planned; first base model proposed | Does a fresh Pi/Pico adapter improve the baseline? | Local RTX training run and base+RAG versus fine-tuned+RAG comparison on identical evidence | Reusable dataset format, training settings, evaluation and model export. Keep the base if tuning adds no value. |
| 6. Model serving | Planned | Can our chosen model answer through an API at acceptable latency/resource cost? | Measured local API example; evaluate a hosting candidate if needed | Stable advisor/inference boundary independent of Gemini or any specific host. |
| 7. End-to-end BuildMate experience | Planned | Can a user complete a useful conversation and reach the correct retailer product? | Local integrated demonstration from question to sourced offer link | Shared website flow, retailer branding/configuration and deployment choice. Live deployment is a separate explicitly approved action. |
| 8. Reproducibility and second retailer | **Deferred until the full spike has been reviewed** | Which proven pieces can be reused without manual editing? | Fresh Adafruit import plus a Best Buy/laptop trial once API access exists | Extract the common pipeline based on both examples, rather than assuming the first retailer's schema is universal. |

These are outcome-based milestones, not delivery dates. Each step remains a spike until its wider product behavior has been separately demonstrated.

## Return backlog — recorded, not being implemented now

| ID | Return item | What the first spike taught us | Revisit trigger |
|---|---|---|---|
| G1 | Repeatable ingestion run | Discovery used an ad hoc command; selection was manual; scripts contain snapshot-specific IDs/counts. Need retailer/category/run configuration and distinct replay, resume and fresh-fetch modes. | After the end-to-end spike, before the next repeatable Adafruit refresh. |
| G2 | Retailer connectors | Authentication, pagination, field names, availability, location scope and data-use constraints differ. Keep those outside common recommendation logic. | When Adafruit is repeated or Best Buy access is available. |
| G3 | Local-model-assisted catalog preparation | A local model could propose product inclusion, category labels, variant mapping and facts from descriptions. Preserve source evidence and check its suggestions; HTTP requests, exact prices and stock transformations remain deterministic. No training or model-based cleaner exists yet. | Once manual transformations and reviewed examples from this spike are available. |
| G4 | Product/offer/variant schema and persistent storage | Retailer SKU, actual hardware variant and kit contents are distinct. Current JSON is an interchange snapshot, not a database. Choose persistence after the runtime access pattern is demonstrated. | At the integration/reproducibility review. |
| G5 | Reusable RAG onboarding | Spike 2 demonstrated a 27-source registry, 43 facts/guidance cards, 47 family mappings and saved retrieval probes. Discovery, card authoring and review remain manual; 10 sources used partial web extracts. Record this workflow for another domain and address multi-part retrieval needs. | Generalization reviewed after spike 2; implementation deferred until the end-to-end spike review. |
| G6 | Repeatable training and evaluation | The 25 choice dialogues separate visible cards, explicit user picks, grading labels, evidence and review records. Their exporter preserves prior options while excluding current targets and future turns. Authoring remains manual; reference replay is not an autonomous model run. | After spikes 4–5; retain the format and revisit automated generation/review after the full spike. |
| G7 | Second retailer and category | Best Buy/laptops changes the API and the purchasing questions. Validate both changes separately; API data access does not establish all downstream reuse rights. | After reviewing the full Adafruit/Pi spike and obtaining Best Buy access. |

G1–G7 are future work. Discussing them at a spike review does not mean starting them immediately.

## Spike review record to maintain

At the end of every spike, add: the question tested; artifacts and observed results; what remains unproven; manual/retailer/category-specific steps; the plausible reusable component; and the decision to proceed, adjust or revisit later. Update the table above and link the evidence. Discuss the generalization with the user before implementing an expansion.

### Spike 1 review — 2026-09-07

- Result: public API data can support a Pi/Pico catalog snapshot; all selected detail records and descriptions were saved.
- Manual parts: retailer/API research, product inclusion decisions, reviewed ID list and category labels.
- Repeatable within this snapshot: detail-fetch resume and file-based normalization/rendering.
- Not proven: fresh discovery/refresh as one command, other retailers, technical-fact extraction, model-assisted preparation or database use.
- Product lesson: separate source access, vertical selection and normalized offers; keep raw evidence alongside derived fields.
- Decision from the user: record reproducibility and local-model assistance as return items and proceed through the complete spike using the existing data.

### Spike 2 review — 2026-09-07

- Result: 43 evidence cards from 27 primary sources, 47 offer-to-family mappings and a working separate local Chroma collection. All six research categories are populated.
- Retrieval evidence: top five passages covered all labeled groups for 10/14 supported development questions and 25/30 groups overall. Two additional probes have known evidence/live-data gaps. Full results and repeat commands are in the [corpus index](../research/raspberry-pi-rag/2026-09-07/README.md).
- Manual parts: source selection, partial web captures for some pages, card authoring, offer mapping and relevance judgments. Human review is still pending.
- Not proven: generated-answer quality, useful multi-turn behavior, exact workload performance, live inventory, complete bundle costs or benefit from fine-tuning.
- Product lesson: facts, conditional guidance, retailer offers and evaluation expectations have separate records. Multi-part questions sometimes omit relevant cards; nearest-neighbor retrieval also returns results for unsupported questions.
- Proposed next decision: use this corpus to draft/review 20–30 development conversations and run the local untuned conversational baseline. Keep reusable onboarding/framework work deferred until the end-to-end spike review.

### Spike 3 preparation checkpoint — 2026-09-07

- Result: [25 draft development conversations](../research/raspberry-pi-conversations/2026-09-07/REVIEW.md), with 75 reference assistant targets. Intended final outcomes are 14 recommendations/reuse suggestions, 4 scoped no-matches and 7 requests for missing information or evidence.
- Evidence: authored references cover all 43 cards and 25 catalog offers. Structural checks pass for IDs, turn order, evidence/SKU links, selected identities and replay boundaries; see [verification](../research/raspberry-pi-conversations/2026-09-07/verification.json). These counts do not measure retrieval or answer quality.
- Manual parts: scenario selection, synthetic dialogue authoring, reference judgments and criteria. Human review remains pending. All examples are three exchanges; broader conversation variety is deferred.
- Not proven: whether the local model retrieves the right evidence, follows the dialogue, chooses correctly or improves with tuning. No answer generation or training occurred in this step.
- Product lesson: conversation history, desired action, supported reference answer, source/offer links and review records can share a format across categories. Domain constraints and source evidence must change for laptops or another retailer. Automatic dialogue generation is a future return item.
- Next: review/correct the drafts, then run the untuned local baseline. Keep observed model responses separate from reference answers; distinguish reference-history turn replay from a full conversation using the model's own prior responses. The ~200 training/development target and independent 40 held-out scenarios are still future work.

### Review workflow implementation checkpoint — 2026-09-07

- User request: provide a local UI to inspect and edit catalog entries, research by category, source links and the 25 reference conversations; mark reviews accepted and submit changes for processing.
- Design: [Review Studio specification](superpowers/specs/2026-09-07-retailer-review-studio-design.md). Five views: Overview, Catalog, Research, Conversations and Submissions. Preserve original snapshots, save working edits and acceptance by revision, and return affected items for re-review when linked evidence changes.
- Handoff decision confirmed by the user: Submit saves a local batch. The assistant processes it when the user returns here and says “process reviews”; no automatic background agent is part of the first version.
- Delivered: [Review Studio](../review-studio/README.md), with catalog/mapping, research/category, source and conversation editors; original evidence views; notes and decisions; revision/dependency checks; frozen submissions and manual processing results. Working edits live separately from the original dated data.
- Access: [private Tailnet endpoint](https://dragonstar.tail82a190.ts.net:8444/) forwards port 8444 to a hidden local server on loopback 4317. Existing Serve routes remain intact. Browser reads and a fixture save worked through HTTPS on this PC; a separate remote device was not tested. The PC must stay awake.
- Evidence: [delivery verification](../review-studio/VERIFICATION.md). Scoped tests and build passed; the browser saved and accepted a fixture conversation, submitted a partial batch and displayed its processing result. The exporter consumes explicit accepted/submitted snapshots, including subsets. All real records remain pending and the original snapshots are unchanged.
- Generalization: the edit/accept/submit/result workflow can be reused across categories; retailer fields and domain evidence remain data-specific. Broader framework work stays deferred.
- Status: local review-workflow spike delivered. Next, the user edits/reviews a useful subset and submits it, then returns here to request processing. Actual human acceptance, model baseline runs, dataset expansion and training remain pending. This step does not establish model-answer quality or training readiness.

## Project locations

- `D:/AI/BuildMate`: live web app repository and current roadmap/spike artifacts.
- `D:/AI/pc-build-advisor`: separate local model, catalog and training workstream; inspected read-only so far.
- The eventual code location/integration boundary can be decided when the local advisor spike is ready; the shared roadmap is here for continuity.

### Choice-flow revision — 2026-09-08

- User decision: reach a single component choice quickly through at most one skippable question and three explained options. The user chooses or adds context; no basket or tutorial.
- Result: 25 rewritten development scenarios, structured A/B/C option cards and selection events, C05/T07 policy, editable Studio cards, flow validation and visible-choice replay export. See the [current revision and verification](../research/raspberry-pi-rag/2026-09-08-choice-v3/README.md).
- Data boundary: preserve the accepted catalog and all source captures; keep the original dated versions. New research/conversation edits are agent-attributed and await human review.
- Generalization: interaction policy, output contract and evaluation can transfer to Best Buy/laptops; category evidence, candidate generation and retailer refresh remain separate future work.
- Next: review a useful subset, process the submitted edits, then explicitly authorize the base-model-plus-RAG experiment. Training and production integration remain later steps.
