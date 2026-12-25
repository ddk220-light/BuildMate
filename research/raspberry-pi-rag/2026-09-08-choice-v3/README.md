# Pi/Pico single-pick advisor — revision 3

September 8, 2026. This revision applies the user's product direction to the same 25 development scenarios: **at most one optional question → three explained options → user picks or adds context → confirm one pick or revise the three options**. Open [Review Studio](https://dragonstar.tail82a190.ts.net:8444/) and start with DEV01.

## What the advisor is learning

The advisor helps the user compare component choices. It does not choose a winner, build an accessory basket or continue into a project tutorial. Each A/B/C card includes the exact product and SKU, best-for label, decisive specification, reason it fits, trade-off, plausible growth examples, dated price and availability. Conditional cards explain the constraint change or missing verification; three cards do not imply three exact matches.

DEV01 starts with “I want to learn electronics by blinking an LED.” The user skips the one optional question and compares a Pico 2 with Header, Zero 2 W and Pi 4 4 GB: embedded electronics, compact Linux and a fuller Linux computer. The person chooses the Pico and the advisor stops. Other scenarios cover Home Assistant, Pi-hole, NAS, cameras, irrigation, robotics, memory and exact-variant constraints. Some end on revised options without a selection.

```mermaid
flowchart LR
    REQUEST[High-level project request] --> QUESTION{Useful unknown?}
    QUESTION -->|Yes, once only| OPTIONAL[One optional question]
    QUESTION -->|No| OPTIONS[Three explained choices]
    OPTIONAL -->|Answer or skip| OPTIONS
    POLICY[Always-present choice policy] --> OPTIONS
    RAG[Retrieved technical evidence] --> OPTIONS
    CATALOG[Separate exact offer snapshot] --> OPTIONS
    OPTIONS --> CONTEXT[User adds context]
    CONTEXT --> OPTIONS
    OPTIONS --> PICK[User picks one]
    PICK --> CONFIRM[Brief confirmation and finish]
```

## Evidence and review

The expanded v2 technical research remains intact except for three policy-related cards: C05 now defines the one-question flow; T01 explains runtime choices without a tutorial; T02 keeps setup costs as comparison implications. New T07 documents how to compose and revise useful option sets. There are **45 research cards**, using the same **59 source URLs and captures**. The independent v3 index contains **811 source passages and 56 card passages**, including about **81,203 words of selected source text** before chunk overlap. No new crawl was needed.

The [advisor contract](ADVISOR-CONTRACT.md) must be included as an instruction on every future model request. RAG supports technical reasons; retrieval should not be the only way the model receives the required interaction. Existing research `clarifying_question` fields describe possible decision variables, not a sequence to ask. Project setup details remain evidence for explaining a board's implications, not a mandate to sell or configure those parts.

The [three retrieval probes](RETRIEVAL-DEMO.md) show actual evidence retrieval for LED paths, Pi-hole memory and a 5 GHz-only Pico constraint. Technical cards and linked sources were found; some nearby material remains in the results. These probes do not measure advisor response quality.

The 25 drafts contain 140 messages, 70 assistant reference targets and 33 three-option sets (99 card appearances). Fifteen begin with an optional question; the others proceed directly. Twenty-two end in an explicit pick and three intentionally remain open. All draft conversations require human review. [REVIEW.md](REVIEW.md) renders their full visible cards; [conversations.json](conversations.json) is the structured draft. [verification.json](verification.json) reports actual message/action counts and structural checks. These are synthetic proposed answers, not observed model responses or a golden set. The user’s 47 accepted catalog records and all existing source records are preserved by the local import; see [import record](review-import.json).

In Studio, expand **Edit option A/B/C** to revise a card. The evidence panel groups the card's references by option. Review criteria and explicit user selection metadata remain editable. Save or request changes, accept when satisfied, submit a local batch, then return here with **“process reviews”**. No training has started. The [delivery verification](delivery-verification.json) records the build, focused tests, browser checks and preserved input fingerprints.

## Reproduce this spike

Run from `D:\AI\BuildMate`. These scripts use the existing environments; they do not install packages.

```powershell
& 'D:\AI\pc-build-advisor\.venv\Scripts\python.exe' -B research/raspberry-pi-rag/2026-09-08-choice-v3/assemble_choices.py
& 'D:\AI\pc-build-advisor\.venv\Scripts\python.exe' -B research/raspberry-pi-rag/2026-09-08-choice-v3/prepare_choices.py
& 'D:\AI\pc-build-advisor\.venv\Scripts\python.exe' -B research/raspberry-pi-rag/2026-09-08-choice-v3/build_choices_retrieval.py build
& 'D:\AI\pc-build-advisor\.venv\Scripts\python.exe' -B research/raspberry-pi-rag/2026-09-08-choice-v3/build_choices_retrieval.py demo
```

Assembly regenerates this version's **initial drafts only**. After user edits, Studio's working copy and frozen submissions are authoritative. Never regenerate initial drafts over reviewed work. The bounded `review-studio/import-choices-v3.ts` import writes a before-state backup, records agent revisions and checks that catalog/source records remain identical. It refuses to overwrite human review decisions or edits.

For a reviewed or submitted snapshot, export into a separate directory:

```powershell
& 'D:\AI\pc-build-advisor\.venv\Scripts\python.exe' -B research/raspberry-pi-rag/2026-09-08-choice-v3/prepare_choices.py --input-dir 'research/retailer-review/adafruit-pi-20260907/accepted/<submission-id>' --output-dir 'research/retailer-review/adafruit-pi-20260907/derived/<submission-id>'
```

Use `submissions/<submission-id>/effective` to inspect a submitted batch before acceptance. Snapshot mode respects selected conversation IDs and carries its manifest and review provenance into the verification artifact. The historical v1/v2 exporter remains for older six-message recommendation datasets.

## Evaluation preparation

`turn-cases.jsonl` separates `input_messages`, `reference_output`, `grading_reference` and the empty `actual_response`. Earlier assistant cards and explicit user picks survive in replay history. Current target answers, future turns, final scenario constraints and internal evidence/grading labels are excluded from `input_messages`. Each future model invocation also needs the always-present contract plus evidence retrieved from the user context and an appropriate catalog candidate pool. The reference evidence IDs must not be used as an oracle for that runtime retrieval.

The exporter has three focused tests for visible option serialization, earlier user selections and the target/future-turn boundary. Studio adds eight focused flow/dependency tests. Structural validation checks the authored examples against the catalog and evidence IDs. Natural-language usefulness, accurate trade-offs and preservation of conditions still need human review.

The next experiment is a reviewed subset with the unmodified base model plus RAG. Score flow, differentiation, constraint fit, technical evidence/uncertainty and user-owned selection. Accept equivalent supported sets, not only the authored three or an expected winner. Then test actual multi-turn model rollouts; reference-history replay alone does not establish end-to-end behavior. Expand the development/training pool only after the examples are useful, and freeze independent held-out scenarios before tuning.

## How this generalizes

The reusable boundary is **interaction policy + candidate offers + technical evidence + three-option output + review/evaluation**. Best Buy laptops would use different specifications and decision axes while keeping the optional question, trade-offs, context updates and single pick. Retailer adapters, refresh, automatic candidate ranking and model-assisted authoring remain future work. This spike records the contract and examples; it does not claim those systems or the production integration exist.
