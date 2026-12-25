# BuildMate's three starting journeys

**Superseded later on 8 September 2026:** the user replaced this project-oriented framing with [three Jobs to Be Done per persona](buildmate-jobs-to-be-done.md). The Jobs to Be Done tab is the current workspace. This document and saved journey data remain the historical record.

Agreed by the user on 8 September 2026. Scope: choose one Raspberry Pi or Pico from Adafruit. These are product-design choices informed by [audience desk research](adafruit-pi-pico-audience-research.md), not measured market segments or validated conversion paths.

The local [Review Studio](https://dragonstar.tail82a190.ts.net:8444/) now has **Catalog → Personas → Journeys → Conversations**. The three starting journeys are agreed; their details and persona links remain editable. A person can take more than one journey.

## The agreed journeys

| Journey | What brings the visitor | What the comparison should resolve | Useful finish |
| --- | --- | --- | --- |
| **Idea to shortlist** | An outcome such as a plant monitor or interactive object. Primarily Robin, sometimes Morgan. | Required capabilities, setup effort, power/connectivity, existing parts and realistic growth paths. Compare a microcontroller with a Linux computer only when both fit. | Choose one board with an understandable trade-off, or provide a constraint that changes the three choices. |
| **First learning board** | A first experiment, such as blinking LEDs and then reading sensors. Primarily Alex, sometimes Robin. | Programming path, first success, next experiment, included headers, equipment already available and the cost implications of setup. | Choose a board with a clear first exercise and understood prerequisites. |
| **Tutorial to compatible purchase** | A tutorial the visitor wants to follow or adapt. Any of the three personas. | Which exact board variants satisfy the tutorial, which substitutions need changes, and which compatibility claims still need evidence. | Choose one board knowing what differs from the tutorial, or reject a change and refine the options. |

Each journey in the studio includes an example request, useful input, an example optional question, five comparison criteria, and an example follow-up. These are concise design prompts for writing conversations, not a mandatory questionnaire.

## Shared interaction

Ask **at most one optional, skippable question**, then give three explained options. If enough context is already available, go straight to options. The visitor chooses one or supplies more context for a revised three-option comparison. Confirm a selection briefly and finish.

Keep the decision focused on one board. Mention other parts when they affect feasibility, setup or the meaning of the price; constructing a shopping basket is outside this spike. Explain any required relaxation of the visitor's constraints rather than presenting an incompatible board as a fit. The exact presentation when fewer than three valid choices exist remains a conversation-design decision before the golden set.

## Tutorial input: text first

The user explicitly chose pasted text for the first version. The **Paste tutorial text** editor currently saves one replaceable example for this journey. It preserves the text for conversation development. It does not yet analyze the tutorial or generate board recommendations. The seeded example is labeled illustrative, not a verified tutorial.

The intended advisor comparison should:

1. Identify the tutorial's intended result, named board, software/runtime, required capabilities and relevant peripherals.
2. Separate actual requirements from the tutorial author's example product choices.
3. Compare catalog variants against those requirements using source evidence.
4. Explain **what stays the same**, **what changes** in code, libraries, connections or power, and **what remains unverified** for each choice.
5. Let the visitor keep particular parts/software or reject setup changes, then revise the options accordingly.

A similar chip or connector does not establish compatibility. Source currency, software versions and the exact variant matter. Fetching tutorial URLs is deferred until the text-based journey is useful.

## Next spike and reuse checkpoint

Next, write one detailed reference conversation per journey, including a real tutorial text example with evidence behind its comparison. Across the examples, cover a skipped clarification, an answered clarification, a user selection and a context-driven revision. Review them before revising or expanding the existing 25 drafts. No conversation generation or training started as part of the tab addition.

The reusable part is the relationship between a persona, the task they arrive with, comparison criteria and a useful outcome. A Best Buy/laptop trial can use the same structure, but requires different constraints, compatibility evidence and examples. This spike keeps those details editable; a generalized journey framework and automatic tutorial extraction remain future work.

Implementation and persistence: [Review Studio README](../review-studio/README.md). Delivery checks: [verification record](../review-studio/VERIFICATION.md).
