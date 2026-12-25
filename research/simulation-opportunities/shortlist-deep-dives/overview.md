# Six directions for BuildMate: what we can credibly simulate

## Executive summary

**AI inference is the strongest first B2B technical spike. Smart-home systems are the strongest candidate for demonstrating the visual experience.** This is a judgment about accessible evidence and prototype scope, not proof of demand or a final choice of market.

The AI catalog has a demonstrated no-key route: a public OpenRouter request returned five requested model entries and reported 437 total, while an Azure request returned a 1,000-row VM-price page. We can turn usage into costs now; comparing answer quality, response time or hosting capacity still needs a representative workload. [Model catalog](https://openrouter.ai/docs/guides/overview/models), [Azure price API](https://learn.microsoft.com/en-us/rest/api/cost-management/retail-prices/azure-retail-prices).

Smart-home research supplies unusually tangible consequences: the bridge a device needs, which recording path survives loss of internet, how long a drive lasts, and the cost of subscriptions. Exact model and firmware matching is the obstacle. Matter certification alone does not establish every feature across every ecosystem. [Matter device support](https://developers.home.google.com/matter/supported-devices), [ONVIF conformance](https://www.onvif.org/conformance-faq/).

All six remain on the active shortlist. The common starting point is a small catalog plus three worked decisions per area. A model can translate the buyer's language into editable inputs; deterministic code calculates the consequences supported by those inputs. The hardest part is usually securing and joining trustworthy evidence, rather than generating the visual.

## Which area is easiest to start with?

The comparison below grades a narrow first spike. **Ready** means the proposed calculation has obtainable inputs; **conditional** means an access, identity, quote or measurement gap remains. It does not grade market attractiveness or suggest that a complete product is ready.

| Area | Catalog starting point | Credible first visual | Main missing input | My assessment |
|---|---|---|---|---|
| AI inference and agents · B2B | Public model rates and cloud instance catalogs; anonymous listing access demonstrated | A request moves through model/tool steps; change traffic, context and retries to see the bill | Representative task traces and reviewed quality/latency results | **Best first technical spike.** Cost arithmetic is ready; quality-adjusted provider choice is conditional. |
| Connected finance · B2B | Public plan/capability pages plus customer quotes and exports | Package-fit matrix, 36-month cost schedule, close dependencies and variance replay | Comparable scoped quotes and real workflow constraints | **Conditional.** Narrow to one buying job; a full finance-transformation recommendation is too broad. |
| Advertising · B2B | Public platform features plus campaign exports and agency proposals | Budget, break-even, inventory/capacity limits, and a historical timeline | Merchant history, margin and proposal terms; stronger data for causal forecasts | **Conditional.** Budget consequences are ready. Generic future ROAS optimization is the least defensible initial promise. |
| Laptop selection · B2C | Exact OEM configurations and supplied offers; Best Buy after a usable key | Laptop–dock–monitor connections, workload eligibility and complete cost | Exact configuration matching and comparable workload measurements | **Conditional.** Start with compatibility and cost; do not simulate performance from a CPU label. |
| Phone selection · B2C | OEM specifications, exact retailer/carrier offers; EU labels as supplemental evidence | Payment/credit timeline, early-switch cost, storage choices and eligibility | Regional model mapping and complete promotional conditions | **Conditional.** A focused ownership-cost comparison is simpler than predicting camera quality or personal battery life. |
| Smart home and cameras · B2C | Curated device/protocol tables, certification records and dated offers | Dependency graph, internet-outage toggle, recording retention and installed cost | Exact hardware/firmware capabilities and recorder/bundle matching | **Best visual-product test.** More curation than AI, but the hidden consequences are concrete and inspectable. |

These judgments synthesize the six detailed studies; each study provides the source-level access and calculation limits. Within B2B, finance or ads can become the better customer pilot if we already have a willing buyer with usable exports and quotes. Within B2C, phone offer comparison can be the smallest cash-flow demo, while smart home better tests the original “show me what I cannot see” idea.

## What the product would actually do

The user describes a result, pastes a proposal or article, or changes a control. BuildMate extracts a proposed scenario and makes its assumptions visible. A question is useful only when its answer can change the feasible choices; otherwise the user should be able to continue with a clearly labeled assumption. Three options are a presentation target, not a reason to invent a third feasible solution.

For example, “Four cameras, two weeks of footage, and no cloud subscription” becomes camera count, recording mode, bitrate, usable storage, outage requirements and existing hardware. The engine exposes a missing recorder or insufficient storage. The user changes retention or recording mode and immediately sees a different result. A diagram and timeline can explain this without generating an image or waiting for the language model on every slider movement.

The same pattern applies to a help-center assistant: expected traffic becomes a workflow with model calls, retrieval, tools and escalations. The buyer can inspect why a cheaper token rate might still produce a more expensive completed task. Neither a camera diagram nor an agent animation is evidence of reliability by itself.

## Separate four kinds of evidence

| Record | What belongs here | Why it matters |
|---|---|---|
| Product or capability | Exact model/version, hardware configuration, supported features and prerequisites | A family name, logo or marketing category cannot establish the capability of every variant. |
| Offer | Seller/provider, region, dated price, currency, stock, term, eligibility, expiry and additional charges | One product can have many offers. Negotiated quotes and promotional credits are not universal prices. |
| Evidence | Source, claim, conditions, version/date, access and reuse status | RAG explains why a rule exists and when it applies. A public page is not automatically an unrestricted training corpus. |
| Scenario and observations | User assumptions, workload, measured results, external forecasts and accepted outcomes | The engine can reproduce a calculation without making its assumptions or forecasts true. |

Keep frequently changing prices and stock in structured tables. Keep compatibility prerequisites in rules or graphs. Retrieve explanations and setup guidance from an evidence corpus. Store benchmark runs and real business results separately, including how they were measured. Local model training can later improve extraction and explanation; it is not needed to preserve today's prices or to execute arithmetic.

## Three levels of simulation

**Exact arithmetic under stated inputs** includes token bills, offer cash flows, drive retention at a fixed bitrate, plan/actual variances and close-task scheduling. These are the most accessible first engines. Each should reconcile with a worked example.

**Evidence-based constraints** include a laptop's supported monitor topology, a camera's recorder prerequisites, a software plan's API entitlement or a phone promotion's eligibility. These can be deterministic if the exact versions and conditions are known. Missing evidence must remain visible.

**Empirical or uncertain outcomes** include answer quality, laptop battery life, camera recognition, advertising returns and time saved closing books. They need measurements, validated models or explicitly supplied assumptions. A fitted advertising model can return repeatable output, but that does not make its future prediction certain.

This distinction shapes the visual: show a cost schedule as calculated, a supported connection as documented, a benchmark as measured, and an ad-response curve as estimated. Do not combine them into a single unexplained “best” score.

## What counts as a usable reference example

We looked for existing artifacts that expose their inputs and logic: the OpenAI customer-service workflow; Microsoft's downloadable Corporate Spend report and close dependency workspace; Meridian, Robyn and GeoLift examples; and recorder/configuration diagrams from camera vendors and Frigate. They can anchor a first fixture and explain a visual vocabulary. They do not demonstrate BuildMate's performance, grant permission to copy every asset, or transfer a tutorial's assumed outcomes to a buyer. [Customer-service demo](https://github.com/openai/openai-cs-agents-demo), [Corporate Spend example](https://learn.microsoft.com/en-us/power-bi/create-reports/sample-corporate-spend), [Meridian walkthrough](https://developers.google.com/meridian/notebook/meridian-getting-started), [Frigate recording examples](https://docs.frigate.video/configuration/record/).

Existing tools also raise the bar. Langfuse already tracks AI cost; finance products already budget and close; Meridian has scenario planning; and UniFi offers system design. The product hypothesis to test is whether BuildMate helps a buyer understand a consequential cross-product choice before committing, using the buyer's own situation. A visualization alone is insufficient differentiation. [Langfuse](https://langfuse.com/docs/observability/features/token-and-cost-tracking), [Meridian Scenario Planner](https://developers.google.com/meridian/docs/scenario-planning/meridian-scenario-planner), [UniFi Design Center](https://blog.ui.com/article/all-new-unifi-design-center).

## A repeatable process for the next area

1. Choose one buyer decision and three contrasting scenarios. State what could change the purchase.
2. Curate a small set of exact products, versions and offers. Record missing fields rather than filling them from similar products.
3. Attach short, reviewed evidence records to the decisive capabilities and rules. Verify access and allowed reuse before collecting larger bodies of text.
4. Adapt a worked example into a transparent scenario fixture. Make the assumptions editable.
5. Build the smallest deterministic engine and visual that exposes a consequence the buyer might miss.
6. Compare the explanation and result with a hand-worked reference and a knowledgeable user's review. Evaluate extraction, rules, arithmetic and usefulness separately.
7. Generalize the parts that repeated: offer schedules, dependencies, provenance and input editing. Keep domain-specific equations and measured outcomes explicit.

The first commercial-learning question is whether seeing the consequence changes a real decision or increases justified confidence. The research does not establish conversion lift, market size, willingness to pay, or a winning business model. Those require customer evidence.

## Research scope and access

Research was conducted September 10, 2026, using official provider, manufacturer, standards-body and project documentation. The six deep dives include catalog routes, reference examples, RAG resources, three purchase scenarios, proposed spikes and unresolved blockers. Access notes distinguish readable documentation, successful live listing, key-gated APIs and retrieval failures.

Only small anonymous OpenRouter and Azure listing probes were executed. No paid inference, model benchmark, customer account connection, large catalog scrape or training was performed. The saved material is authored research and structured evidence metadata, not a completed production RAG database. Prices and access requirements are a dated snapshot and must be refreshed before implementation or purchase.
