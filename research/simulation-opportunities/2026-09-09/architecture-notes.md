# Architecture and evaluation notes

## Product definition
An outcome-first decision workbench. The shopper supplies goals, questions, articles, product descriptions, and constraints in ordinary language. A local language model proposes explicit scenario changes. The customer can inspect and edit those same inputs through controls. A tested, versioned domain engine calculates what follows; visualizations show the differences that can change the decision.

The initial commercial hypothesis is a retailer/provider embedding this workbench beside its available products or services. Product truth, simulation correctness, and customer preference remain separate. A purchase must not be treated as proof that advice was good. Unknown demand and willingness to pay require interviews and a controlled pilot, not an invented market-size number.

## Shared shell and domain packs
Reuse intake, scenario state, unit/provenance handling, scenario comparison, an editable timeline, citations, and review/evaluation fixtures. Purpose-build domain schemas, equations, constraints, catalog mappings, output renderers, and validity limits. A generic interface can host a family of vetted models; a universal language model should not silently author a new physics, finance, or medical model for every query.

Six reusable mathematical families may cover many candidate ideas: stock-and-flow (battery/water/inventory), cashflow over time (mortgage/debt/rent-buy), geometry and packing (space/cargo/material yield), discrete events and queues (appointments/orders/workflows), compatibility graphs and state machines (electronics/smart home), and constrained optimization (allocation, schedules, material layout). These are an analytical grouping, not proof that domains are interchangeable.

## Concrete interaction
1. User: "We will camp near Sacramento in October for three days. I have a laptop and a small fridge; I copied the product descriptions below."
2. Model proposes location, season, horizon, devices and usage assumptions. Extracted ratings remain distinct from measured average consumption. Missing critical values appear as a small visible question or an editable assumption.
3. Customer edits the laptop schedule directly. The resulting change goes to the same typed scenario that conversation edits use.
4. Simulator returns energy demand, solar input, battery state, unmet load and constraint flags for explicit weather/usage cases. No product-specific numerical outputs are asserted before acquiring inputs.
5. Visualization plays the day; device loads and solar charging alter the battery trajectory. The customer can compare a bigger battery, more compatible panel area, or a changed usage schedule under the same conditions.
6. User: "I can charge the laptop at lunchtime." The model proposes only that schedule change, preserving previous device choices and stated constraints.

## Minimum scenario contract
Scenario includes schema version, domain, desired outcome, constraints, values with units, schedules, products with versioned specifications, source evidence for extracted values, unresolved inputs, chosen assumptions, external-data snapshot, engine version, and scenario revisions. Outputs include metrics, timeseries/events, constraints violated, and explanation references.

Use a small typed patch vocabulary: add/remove a device, set a value, change a schedule, set a constraint, replace a product, or compare alternatives. JSON Schema can check structure and types, but separate domain checks must enforce meaning: Wh versus W, power limits, chronological schedules, and incompatible components. Never execute pasted articles as instructions or allow a generated calculation to become the engine without review.

Repeatability means f(inputs, engine version, external-data snapshot, explicit scenario) is stable. Forecast accuracy is a separate question. Typical-year solar weather is not a promise for a future camping weekend. Assumed investment returns are not forecasts. Clinical outcomes are not established by deterministic-looking animations. Keep the differences visible at the moment of decision.

## Model and training role
Start with a locally runnable tool-capable model and measure scenario extraction before deciding whether fine-tuning is needed. No specific model, GPU fit, latency, cost, or accuracy claim is established by this report. Teach intake-to-patch behavior, missing-input identification, preserving existing state, contextual explanations, and evidence selection. Do not train transient prices or pretend simulation outputs are model knowledge.

Useful training/evaluation fixtures contain input text, prior scenario, expected patch, evidence spans, permissible assumptions, expected clarification if needed, engine result reference and plain-language explanation. Include messy pasted product text, units, ambiguous dates, repeated corrections, and alternating chat/control changes. Separate examples by household/project/product family in evaluation so rephrased training examples do not masquerade as generalization.

## Evidence and product tests
Simulation checks: known closed-form cases, conservation/accounting identities, independent reference-tool comparisons for a selected domain, and measurements against representative physical equipment when the decision depends on actual performance. UI checks: the same scenario edit through language and direct controls must produce the same engine result.

Assistant checks: correct field/value/unit extraction; no invented constraints or hidden defaults; no alteration of unrelated saved values; recognizing unanswerable requests; choosing a useful clarification; consistent explanation of computed differences. Report these separately from simulation accuracy.

Customer pilot: compare ordinary retailer shopping plus an existing calculator against the workbench on the same predefined decision. Measure time to a defensible choice, unmet requirement count, tradeoff comprehension, and whether a key scenario change is recognized. Confidence alone and purchase conversion alone are insufficient. Ask prospective retailer partners whether they can supply catalog/spec data, actual support questions, and a pilot surface.

## Primary architecture references
- JSON Schema, The basics, accessed September 9, 2026: https://json-schema.org/understanding-json-schema/basics — schemas declare types and structural constraints; they do not establish physical validity.
- Hugging Face Transformers, Tool use, accessed September 9, 2026: https://huggingface.co/docs/transformers/en/chat_extras — chat models can request calls to supplied functions, including calculators. Support is model-dependent.
- Vega-Lite, Binding a Parameter, accessed September 9, 2026: https://vega.github.io/vega-lite/docs/bind.html — declarative parameters can bind to input controls and synchronized views. Evidence for inexpensive interactive graphics, not a mandatory renderer choice.
- Nielsen Norman Group, Compensatory vs Noncompensatory: 2 Decision-Making Strategies, October 25, 2020: https://www.nngroup.com/articles/compensatory-noncompensatory-decisions/ — separating required filters from tradeoff comparison supports the proposed decision flow.
- Chernev and colleagues, Choice overload: A conceptual review and meta-analysis, 2015: https://myscp.onlinelibrary.wiley.com/doi/10.1016/j.jcps.2014.08.002 — choice difficulty depends on complexity and preference uncertainty, not merely the number of alternatives.
