## What BuildMate would help someone do

BuildMate would turn an incomplete goal into a scenario the customer can inspect, change, and compare before committing money. The useful output is a visible consequence: the hour a battery empties, the order volume at which a fulfillment quote becomes cheaper, the month a software tier changes, or the queue that appears when a machine is occupied. The customer remains the decision maker.

The North Star is **resolve the uncertainty that could still change the choice**. A successful session ends when the customer can say: this meets my goal, I understand its main tradeoffs, and I know which remaining assumptions matter. More conversation, more facts, and a more confident answer are not success on their own.

The research supports distinguishing discovery from evaluation. In G2's June 2026 global online survey of 1,038 B2B software decision-makers, 40% described evaluation as the longest buying stage. That is directional evidence for investigating an evaluation tool. It is marketplace-sponsored, self-reported research about software buying; it does not establish demand among US small businesses for this product. [G2 report and methodology](https://sell.g2.com/2026-buyer-behavior-report)

The common interaction would be:

1. **Describe the outcome.** Paste a quote, article, specification, tutorial, or rough plan; describe what must happen and what cannot change.
2. **See the interpretation.** A small set of editable inputs shows what was extracted, what is missing, and what was assumed. Ask a clarifying question only when its answer could materially change the comparison. If it is skipped, show the resulting scenario range rather than quietly inventing a precise value.
3. **Compare a few meaningful alternatives.** Show a baseline and two alternatives when that is useful, with consistent conditions. Three is a starting interface convention, not a scientifically established optimum or a reason to invent unsuitable options.
4. **Change what matters.** Drag a schedule, adjust volume, replace a component, or say “our busy season is twice as large.” Controls and language update the same saved scenario.
5. **Stop with a decision record.** Preserve the preferred option, input assumptions, decisive tradeoff, and source versions. Buying or signing remains a separate action.

Required constraints should filter alternatives before preferences are traded against one another. A product that cannot power the required load should not win by being cheap. Among feasible options, show what the extra money buys. This applies the distinction between eliminating unsuitable choices and comparing compensating benefits. [Nielsen Norman Group](https://www.nngroup.com/articles/compensatory-noncompensatory-decisions/) Choice overload research also suggests that complexity and uncertainty matter alongside the number of alternatives, which reinforces the need to simplify the decision rather than merely shorten a list. [Chernev and colleagues](https://myscp.onlinelibrary.wiley.com/doi/10.1016/j.jcps.2014.08.002)

## The architecture to reuse

The reusable product is a scenario workbench with separate, purpose-built domain engines. Each market still needs its own vocabulary, equations, catalog rules, validity limits, and visual explanation. Treating every new industry as a prompt change would erase the feature that makes the idea valuable: trustworthy consequences.

**Input and conversation → proposed scenario change → domain validation → saved scenario → calculation engine → interactive result → next change.** Direct controls connect to the same saved scenario. Source documents and catalog snapshots support extraction and explanation; they do not replace the engine.

The language model performs translation. It identifies devices and schedules in a camping plan, clauses and fee units in a quote, or roles and growth assumptions in a software proposal. It proposes a small typed change, such as setting an order volume, adding a device, or changing a contract horizon. The application checks the proposal before applying it. A schema checks structure; domain logic checks meanings such as watts versus watt-hours or per-order versus per-item fees. [JSON Schema](https://json-schema.org/understanding-json-schema/basics) Tool-capable chat models can request application functions, which provides a documented mechanism for keeping calculations outside the language model. [Hugging Face tool-use documentation](https://huggingface.co/docs/transformers/en/chat_extras)

The scenario should preserve the customer's objective, constraints, values and units, timeline, products or offers, evidence for extracted values, assumptions, unresolved inputs, source-data snapshot, and engine version. Each computed output should identify the scenario revision that produced it. A direct-control edit and an equivalent language edit should therefore have the same consequence.

Most of that structure belongs behind the interface. The initial screen should show the goal, the few inputs most likely to change the decision, and the result. Reveal a source clause or assumption when the customer selects the relevant cost, constraint, or control. Ask one useful question at a time and permit skipping where an explicit scenario range remains meaningful. The Review Studio experience is a reminder that exposing every internal label and evidence field at once can make a sound data model unusable.

Repeatability means the same inputs, rules, data version, and external scenario yield the same output. It does not mean the future is known. Typical-year sunlight is not next weekend's forecast; an assumed sales conversion rate is not the effect of buying an ad package; a rent-versus-buy graph is not a prediction of house prices. When uncertainty matters, compare explicit cases or historical traces and label their meaning. A repeatable animation can still be wrong if the model or its inputs are wrong.

Six mathematical families recur across the research. This is an architectural grouping, not a claim that they can be deployed unchanged in every domain:

| Engine family | Examples | What needs domain-specific work |
|---|---|---|
| Stock and flow over time | Batteries, water tanks, inventory | Losses, caps, lead times, units, unmet demand |
| Cash flow and piecewise tariffs | Software tiers, mortgages, fulfillment fees | Contract clauses, timing, rounding, tax scope |
| Geometry and packing | Boxes, furniture, material cutting | Orientation, clearance, tolerances, feasible layouts |
| Discrete events and queues | Machines, appointments, staffing | Arrival traces, task durations, shared resources |
| Compatibility graphs and state machines | Electronics, smart-home routines | Interfaces, protocols, unsupported transitions |
| Constrained optimization | Allocation, scheduling, assortment | Objective, hard constraints, explainable feasible options |

Lightweight SVG, Canvas, or declarative charting can render these results without generating media. Bindings between visual parameters and input controls are an established capability; the choice of renderer should follow the first domain rather than become a separate platform project. [Vega-Lite parameter bindings](https://vega.github.io/vega-lite/docs/bind.html)

In this proposed design, moving a slider calls the calculation engine directly, and playing an animation reuses its computed result. Neither requires another language-model call. Model work is reserved for interpreting language and explaining the relevant result, which is the key architectural reason the interaction can remain inexpensive without generating pictures or sound.

## What belongs in RAG and local training

The earlier catalog and research work remains relevant, but its role changes. The knowledge base should explain product specifications, contractual rules, evidence quality, and when a simulation is valid. The source of a numerical result is the engine plus its scenario, not a retrieved paragraph that happens to contain a plausible answer.

Use four distinct stores: a current product or offer snapshot; a source corpus with provenance and permitted reuse; a reviewed library of domain rules and simulation fixtures; and intake-to-scenario examples. Keep transient prices and customer-specific negotiated terms out of general model weights. Publicly readable information is not automatically available for unrestricted bulk reuse or training. For example, Xero's developer terms explicitly restrict using API data for AI training or fine-tuning; access rights must be checked per source and use. [Xero developer terms](https://developer.xero.com/xero-developer-platform-terms-conditions)

A useful training example contains the customer's words, existing scenario, intended field changes, supporting evidence spans, any necessary clarification, and the computed result the explanation refers to. Examples should include skipped questions, corrected numbers, mixed units, pasted marketing copy, and a switch between controls and conversation. Teach the model to preserve unrelated choices when the customer changes one thing.

Start by evaluating a locally runnable model on that extraction task. Fine-tune only after identifying repeatable gaps. This research has not benchmarked a model, established GPU fit, measured latency, or started training. No specific model-size claim is needed to test whether the simulation itself helps customers. A deterministic engine can run independently while the language interface is evaluated separately.

Keep the translation service behind a replaceable API and the calculation service separate. That preserves the path from a local RTX prototype to hosted inference without making the interface depend on a particular model provider. A browser or CPU service may handle a small domain engine; actual performance and hosting cost depend on the selected implementation and should be measured after the first scope is chosen.

## How to test the first opportunity

The next commitment should be a narrow decision study, followed by one bounded prototype if the evidence warrants it. The suggested sample sizes below are practical discovery targets, not statistically representative market research or proven acceptance thresholds.

**Obtain real decision material.** Recruit roughly five prospective buyers in one role and ask for a recent decision, the alternatives they considered, and the information they actually used. Obtain several permissioned, redacted quotes, logs, or device schedules. Reconstruct the decision with the customer's existing spreadsheet, calculator, or process before adding AI. If nobody can supply inputs, a beautiful simulation will not fix the adoption problem.

**Prove one engine.** Pick one quote structure, product family, operating horizon, and geography. Use known arithmetic cases and independently recompute a few representative scenarios. For physical performance, compare against measurements where that performance changes the purchase. For contracts, reconcile the model with the complete supplied terms and resolve ambiguities visibly. Report the scope of validation; do not promote a worked example into a universal guarantee.

**Prove the visual interaction.** Compare the existing process with a simple scenario view on the same task. Test whether the person notices a condition that reverses the choice, can explain why, and avoids an option that violates a requirement. Measure time to a defensible decision and important input corrections. Confidence and purchase conversion are secondary because both can increase even when an answer is wrong.

**Add language intake.** Measure field, unit, and clause extraction separately from engine accuracy. Check that edits through conversation and controls agree, that unrelated inputs stay unchanged, and that a missing decisive value leads to an explicit question or assumption. A failure in extraction should not be hidden behind an attractive result.

**Test a paying route.** For direct B2B, establish who owns the decision and its budget, how frequently it recurs, and whether the organization would pay for an evaluation workflow or repeated scenario planning. For a provider-embedded version, establish access to current offers, support questions, and a pilot surface. A paid provider relationship must not determine which simulated option wins.

Continue only if the inputs are obtainable, the result is reproducible within its declared scope, users identify important tradeoffs more reliably than with their existing tools, and a plausible buyer wants to use it for a real decision. If the visualization adds little beyond a table, retain the useful calculation and choose a stronger visual workflow. If setup consumes more effort than it saves, narrow the required input set before expanding markets.
