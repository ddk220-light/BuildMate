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


---

# AI inference and agent operating costs

## Recommendation

This is a strong first BuildMate research direction because the offers are unusually accessible and the cost calculation can be reconciled with actual usage. Start with a help-center assistant: compare three model-and-workflow configurations against a small, permissioned set of support tasks, then let the buyer change traffic, context, tool use and escalation assumptions. The product hypothesis is that seeing the whole task flow changes a decision that a token-price table would get wrong. Demand and willingness to pay still need a customer test.

The decision is not simply which model has the lowest token rate. It is which configuration meets the company's answer-quality, response-time, privacy and integration requirements at an acceptable cost per completed task. The FinOps Foundation distinguishes technical unit costs from business outcomes, and OpenAI's model-selection guidance similarly places task accuracy before cost optimization. [FinOps unit economics](https://www.finops.org/framework/capabilities/unit-economics/), [model selection](https://developers.openai.com/api/docs/guides/model-selection).

## A usable catalog exists now

| Source | What we can obtain | Access and limitation |
|---|---|---|
| OpenRouter Models API | Model ID, context, modalities, supported parameters, token/request prices and conditional price rules | Public listing. An unauthenticated test returned five requested entries and reported 437 total catalog entries on September 10. This is OpenRouter's offering, not a complete list of every provider's direct contracts. |
| Official OpenAI, Anthropic and Gemini documentation | Direct-provider rate cards, cache rules, service tiers, tools and model constraints | Public pages; inference requires credentials and an eligible account. Dates, billing platform, region and service tier must be recorded. |
| Azure Retail Prices API | Product/SKU/meter IDs, region, units, prices and effective dates | Anonymous GET succeeded. One VM-price page returned 1,000 entries with pagination; only five factual sample rows were retained. This demonstrates access, not coverage of every AI service or negotiated discount. |
| AWS price-list files | Versioned service/region JSON or CSV pricing | Public file-download route; the separate programmatic Query/Bulk API operations require IAM permissions. Exclude unsupported items and reconcile discrepancies with the service price page. |
| Hugging Face dedicated endpoints | Provider, GPU type/count/memory and hourly instance prices | Public pricing; actual deployment needs a paid account and available quota. A listed GPU is not a measured serving configuration. |
| LiteLLM cost definitions | Convenient normalized costs and usage categories | Useful ingestion seed and reconciliation helper; cross-check against the provider's rate card rather than treating a community-maintained mapping as final billing authority. |

Sources: [OpenRouter schema](https://openrouter.ai/docs/guides/overview/models), [Azure rates API](https://learn.microsoft.com/en-us/rest/api/cost-management/retail-prices/azure-retail-prices), [AWS downloadable files](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/using-the-aws-price-list-bulk-api-fetching-price-list-files-manually.html), [AWS API permissions](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/price-changes.html), [endpoint prices](https://huggingface.co/docs/inference-endpoints/pricing), [LiteLLM cost accounting](https://docs.litellm.ai/docs/completion/token_usage).

Separate **model**, **provider endpoint**, **rate-card version**, and **measured workload** records. A model can have multiple hosting providers, regions, limits, billing rules and versions. A null capability should remain unknown, and a price per token must be normalized before displaying a price per million. Public access alone does not establish permission to republish descriptions or use them for training.

## What the same illustrative workload costs

Assume 10,000 sessions per month, three model calls per session, and 2,000 uncached input plus 1,000 billed output tokens per call: **60 million input and 30 million output tokens**. The following is token arithmetic at the September 10 standard paid text rates; it is not a measured test of equivalent answers. Different tokenizers, reasoning effort and workflows can consume different quantities for the same task.

| Selected model | Input / 1M | Output / 1M | Illustrated monthly model charge |
|---|---:|---:|---:|
| OpenAI GPT-5.6 Luna | $0.20 | $1.20 | $48 |
| OpenAI GPT-5.6 Terra | $2.00 | $12.00 | $480 |
| OpenAI GPT-5.6 Sol | $4.00 | $20.00 | $840 |
| Anthropic Claude Haiku 4.5 | $1.00 | $5.00 | $210 |
| Anthropic Claude Sonnet 5 | $2.00 | $10.00 | $420 |
| Anthropic Claude Opus 5 | $5.00 | $25.00 | $1,050 |
| Google Gemini 3.1 Flash-Lite | $0.25 | $1.50 | $60 |
| Google Gemini 3.5 Flash-Lite | $0.30 | $2.50 | $93 |
| Google Gemini 3.6 Flash | $0.75 | $3.75 | $157.50 |

These selected rows demonstrate price dispersion, not a model recommendation or exhaustive latest-model catalog. Sol's rate is promotional at least through November 21, 2026. Gemini 3.6 Flash's shown rates end December 31; its listed January rates would double this example to $315. Cached reads, writes, storage, batch tiers, tools, regional uplifts and discounts need separate rules. [OpenAI rate card](https://developers.openai.com/api/docs/pricing), [Anthropic rate card](https://platform.claude.com/docs/en/about-claude/pricing), [Gemini rate card](https://ai.google.dev/gemini-api/docs/pricing).

A dedicated Hugging Face AWS L4 endpoint is listed at $0.80 per hour. One replica for an assumed 730-hour month costs **$584 before other costs**. It is not an alternative of equal capability until a particular model, precision, context and concurrency pass the same workload test. Scaling to zero can reduce idle cost but introduces cold starts. [Endpoint pricing](https://huggingface.co/docs/inference-endpoints/pricing), [autoscaling behavior](https://huggingface.co/docs/inference-endpoints/guides/autoscaling).

## The simulation that adds value

Represent each session as a sequence of routing, retrieval, generation, tool and possible escalation steps. Each step contributes a count of billable units. Sum provider-normalized input categories, billed output, tool calls, stored data and reserved compute; add supplied operating and human-review costs without double-counting them. Cache hits and retries must come from a trace or explicit scenario, not an assumed universal discount. Provider usage fields are preferable to estimating hidden reasoning from visible text. [Langfuse usage accounting](https://langfuse.com/docs/observability/features/token-and-cost-tracking), [OpenAI caching](https://developers.openai.com/api/docs/guides/prompt-caching).

The visual should show a request moving through these steps, with each step's cost and measured waiting time. Controls change context length, calls per session, retrieval depth, output limits, routing and traffic. The output shows total cost, cost per accepted answer, escalation volume and the assumptions that reverse the preferred configuration. A measured quality/latency plot can accompany it; do not fabricate a speed or quality score from model names.

| User starts with | Inputs to recover | What changes visibly | Purchase consequence |
|---|---|---|---|
| “We want a support assistant for our help center.” | Support task mix, document size, expected sessions, accepted-answer criteria, required tools | Three workflow paths; expensive repeated context and additional calls become visible | Choose a provider/model workflow after applying quality and latency gates |
| “Our agent bill doubled even though customer traffic barely moved.” | Before/after usage traces, model versions, context and tool counts, billing rates | Hold traffic constant and replay the usage change by step | Change context/routing or switch offers if those are the actual cost drivers |
| “Should we host a small open model ourselves?” | Exact model/precision, measured throughput and latency, traffic trace, replica and operating costs | Idle capacity, busy windows, cold starts and cost crossover | Rent dedicated capacity only if it meets the same task and service requirements |

A cheap model can be economically worse if it creates enough extra human work. For illustration only, a one-percentage-point increase in escalations across 10,000 sessions produces 100 additional cases; at an assumed $5 handling cost, that is $500. This is a sensitivity control, not an assertion about any model's error rate.

## Completed examples and learning material

The [OpenAI customer-service demo](https://github.com/openai/openai-cs-agents-demo) supplies an inspectable triage, specialist and tool flow with a visible interface and MIT-licensed code. It is useful as a workflow template; its demonstration behavior is not a quality benchmark. The [AWS Application Builder cost guide](https://docs.aws.amazon.com/solutions/latest/generative-ai-application-builder-on-aws/cost.html) supplies worked component-level cost examples. Reuse the accounting structure, not its older model rates or its service eligibility assumptions.

[Hugging Face's endpoint examples](https://huggingface.co/docs/inference-endpoints/pricing) demonstrate replica-hour arithmetic and provide existing capacity diagrams. [vLLM's serving benchmark](https://docs.vllm.ai/en/latest/cli/bench/serve/) exposes measurements such as time to first token and request goodput against stated service targets. Together these are useful anchors for a capacity timeline, but running benchmarks on the intended workload is a separate next step.

Organize the first RAG collection into model capabilities and lifecycle; provider billing rules; caching/context behavior; serving/deployment constraints; tracing and unit economics; and evaluation recipes. Store short evidence records with source URL, exact version/date, field or rule supported, conditions, access status and a review owner. Keep current numeric prices in structured rate tables, measured traces in a separate dataset, and retrieved explanations in RAG. Evaluation tasks should include routing and tool cases, insufficient evidence, different context sizes and output-length limits. [Evaluation guidance](https://developers.openai.com/api/docs/guides/evaluation-best-practices).

## First spike and remaining uncertainty

Build a comparison for one text-only help-center workflow, three eligible hosted configurations and a small reviewed task set. Begin with public rate cards and an explicitly illustrative usage trace; replace that trace with permissioned customer data before claiming savings. Reconcile the calculation against a known usage record, then test whether the visual helps a buyer notice a cost or constraint they had missed. An initial set of roughly 30 reviewed cases would be an exploratory check, not a production acceptance standard; that standard must be determined from the real task and risks.

Existing Langfuse cost tracking, LiteLLM and provider calculators already solve much of the monitoring and arithmetic. BuildMate would need to prove value in **before-purchase scenario comparison with task-quality constraints**, not simply reproduce their token dashboard. Catalog readiness is **ready**; simulation is **ready for cost arithmetic, conditional for latency and task success**; RAG sourcing is **ready with per-source reuse review**. The decisive missing input is a representative workload, not another generic model leaderboard.


---

# Connected finance software — shortlist deep dive

Research date: 10 September 2026. U.S. first. Readiness grades are analyst judgments.

**Recommendation: conditional go for a quote-and-workflow spike.** BuildMate can assemble a small capability/plan catalog and calculate the consequences of customer-entered quotes, budgets and close-task assumptions. A universal live connector and an automatic enterprise price comparison are substantially less ready. No live API, customer account or advertised savings claim was tested.

The buyer is a CFO, controller or FP&A lead deciding whether to extend existing accounting, add planning/close software, or replace the ERP. These are distinct decisions: FP&A/EPM handles plans and scenarios; accounting/ERP records transactions; close tools coordinate reconciliation and completion; BI explains recorded results. Traditional cloud-cost FinOps overlaps through technology-cost allocation. Its 2026 framework now covers wider technology categories, but it still does not substitute for business-wide financial planning or closing books. [S01](https://www.finops.org/insights/2026-finops-framework/)

**What can actually become a catalog**

Keep three records: product capabilities; a versioned plan with entitlements; and a dated offer/quote with currency, term, renewal, minimums, modules, implementation, support and usage charges. A customer-records API is not a vendor software-price API. No complete cross-vendor capability-and-quote feed was established.

| Representative route | Obtainable evidence and decision value | Integration/access boundary |
|---|---|---|
| Microsoft Dynamics 365 Finance + Power BI/Fabric | U.S. Finance/Premium list prices are $210/$300 per user/month, paid yearly; creator planning access differentiates Premium. Power BI Pro/PPU are $14/$24, with separate capacity choices. These support role and entitlement comparison. [S02](https://www.microsoft.com/en-us/dynamics-365/products/finance/pricing), [S03](https://www.microsoft.com/en-us/power-platform/products/power-bi/pricing) | Finance documents OAuth 2.0, Entra app registration, OData and metadata services; an authorized tenant remains necessary. Catalog Fabric capacity and implementation separately. Power BI lists 8/48 scheduled refreshes daily for Pro/PPU; that is not source-data freshness. [S04](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/data-entities/services-home-page), [S03](https://www.microsoft.com/en-us/power-platform/products/power-bi/pricing) |
| NetSuite | Public finance pages map accounting, budgeting, reporting and consolidation. Numerical enterprise offers must remain “quote missing” until supplied; this research found no complete price schedule. [S05](https://www.netsuite.com/portal/products/erp/financial-management.shtml) | SuiteQL examples and its record/field catalog are useful integration anchors; queries cap at 100,000 results. OAuth and sandbox authorization require an account. This is customer data access, not NetSuite offer retrieval. [S06](https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/section_157909186990.html), [S07](https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/section_157780312610.html) |
| Odoo | The official 19.0 documentation source explicitly gates external API access to Custom plans. Website pricing repeatedly timed out, so cached price numbers are excluded. [S08](https://github.com/odoo/documentation/blob/19.0/content/developer/reference/external_api.rst), [S09](https://www.odoo.com/pricing) | JSON-2 uses bearer API keys and database-specific models/fields exposed through its documentation route. Examples are accessible in Odoo’s own repository; actual accounting schema needs the selected database. Deployment/version and hosted-plan entitlement must be recorded. [S08](https://github.com/odoo/documentation/blob/19.0/content/developer/reference/external_api.rst) |
| Xero / QuickBooks Online | Public U.S. plan tables expose limits and promotions. Xero’s regular base prices are $25/$55/$90 monthly. QuickBooks Plus advertises five users and budgeting; its displayed regular price is $140 monthly. Neither substitutes for a collaborative EPM requirements check. [S10](https://www.xero.com/us/pricing-plans/), [S12](https://quickbooks.intuit.com/pricing/) | Xero’s free Starter developer tier allows five connections, but Journals requires Advanced plus security assessment and use-case approval. Developer charges are in AUD, distinct from accounting subscriptions. QuickBooks’ reference rendered a shell and its indexed partner-fee guide returned 404; current connector commercial terms remain unresolved. [S11](https://developer.xero.com/faq/pricing-and-policy-updates), [S13](https://developer.intuit.com/docs/api/accounting/Deposit), [S14](https://developer.intuit.com/cmsimages/partnerprogram/downloads/Intuit-Developer-Partner-Program_Benefits-Guide.pdf) |
| Workday Adaptive / Planful / Anaplan | Adaptive publishes Planning and Close & Consolidation packages with quote-based prices and a requested guided trial. The comparable enterprise catalog is capability-led, with quote slots. [S15](https://www.workday.com/en-us/products/adaptive-planning/pricing.html) | Adaptive’s readable API overview covers versions, accounts and levels with per-call authorization. Planful Help now explicitly requires login. Anaplan publishes APIs but limits certain AI/MCP uses; token, workspace and model permissions also apply. BuildMate permission is not established. [S16](https://doc.workday.com/adaptive-planning/en-us/workday-adaptive-planning-documentation/integration/managing-data-integration/api-documentation/understanding-the-adaptive-planning-rest-api/zny1623708514030.html), [S17](https://help.planful.com/), [S18](https://help.anaplan.com/anaplan-api-844c6d40-a21c-423d-8435-ebaaa0372b76), [S19](https://help.anaplan.com/authentication-access-and-permissions-62989779-a911-415b-a3b7-6a9241eeab39) |
| FloQast / BlackLine | FloQast publishes close, reporting and automation packages with customized pricing and no per-user fee. Capture scope and quote, not guessed seats × price. [S20](https://www.floqast.com/pricing) | FloQast keys require Manager/Admin access; extra services require enablement. Its reconciliation walkthrough also requires vendor configuration for in-app testing. BlackLine’s portal returned an empty body, so its schema, limits and entitlement remain unverified. [S21](https://developer.floqast.app/guides/authentication), [S22](https://developer.floqast.app/guides/setting-up-reconciliations), [S23](https://developer.blackline.com/) |

Refresh a small public plan snapshot manually before comparison, retain retrieval/effective dates, and expire quotes on their own terms. API polling schedules are separate: Xero documents five concurrent calls, 60/minute and 1,000/day per organization on Starter versus 5,000/day on higher tiers. FloQast recommends daily trial-balance refresh while leaving cadence to the accounting team. Other route-specific limits remain discovery work; “not verified” never means unlimited. [S11](https://developer.xero.com/faq/pricing-and-policy-updates), [S22](https://developer.floqast.app/guides/setting-up-reconciliations)

**Worked evidence and a useful RAG corpus**

Microsoft’s completed Corporate Spend report compares plan, actual and latest estimates, with a downloadable PBIX and guided variance drill-down. It anchors a first visual result, although its IT-department dataset is not a general finance benchmark. Its close workspace documents calendars, relative due dates, dependencies and actual completion timestamps. FloQast supplies a reconciliation example and sequence diagrams for entity → chart of accounts → period balances. NetSuite supplies query/request-response examples; Odoo supplies a callable API example. These are inspected reference workflows, not integrations executed here. [S24](https://learn.microsoft.com/en-us/power-bi/create-reports/sample-corporate-spend), [S25](https://learn.microsoft.com/en-us/dynamics365/finance/general-ledger/financial-period-close-workspace), [S22](https://developer.floqast.app/guides/setting-up-reconciliations), [S06](https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/section_157909186990.html), [S08](https://github.com/odoo/documentation/blob/19.0/content/developer/reference/external_api.rst)

Organize RAG by decision and task: budgeting/versioning; account/entity/period mappings; reconciliation thresholds; close dependencies; connector prerequisites; and plan/quote rules. Every chunk needs vendor, product, version, region, source URL, access date, supported claim and reuse status. Keep educational workflow guidance separate from vendor benefit claims and customer financial data. Public reading does not establish scraping, redistribution or training rights. Workday’s readable documentation carries a Confidential footer; Planful is gated. Use concise referenced notes first. Xero expressly prohibits training AI/ML models on API-derived data; this task involves no training. [S16](https://doc.workday.com/adaptive-planning/en-us/workday-adaptive-planning-documentation/integration/managing-data-integration/api-documentation/understanding-the-adaptive-planning-rest-api/zny1623708514030.html), [S17](https://help.planful.com/), [S11](https://developer.xero.com/faq/pricing-and-policy-updates)

**Three purchase scenarios**

| User opener | Editable inputs and visual | Decision and limit |
|---|---|---|
| “Our California services firm has two entities and eight budget contributors; should we keep accounting or move ERP?” | Existing subscriptions, required roles, entity/API needs, implementation quotes and 36-month horizon; capability gaps beside a cost timeline. | Compare accounting plus planning with Odoo/NetSuite migration. Missing quotes remain unknown. No assumed productivity payoff. |
| “Five departments are over plan. Do we need BI or a planning platform?” | Twelve monthly plan/actual exports, account mapping, thresholds, headcount and hiring-date assumptions; variance waterfall and cash-plan sliders. | BI may cover analysis; controlled input/version workflows may justify EPM. Rule-based exceptions are review candidates, not proven errors or future forecasts. |
| “We close five companies with two reconcilers. Would a close package help?” | 120 accounts, dependencies, task durations, review rules, working calendar and vendor quotes; dependency graph and completion timeline. | Compare existing ERP coordination with FloQast/BlackLine proposals. Simulated finish dates depend on supplied durations; measured automation benefits require a pilot. |

**Bounded spike and calculation boundary**

Start with six representative route cards, two pasted anonymized quotes, and synthetic or user-supplied monthly exports. Add a small close-task template. The model translates prose into editable typed inputs; deterministic code evaluates entitlement constraints, recurring/one-time cost schedules, budget variances, allocation rules, cash roll-forwards and dependency timing. Version input files, rates, calendars and formulas. Keep tax/FX as supplied assumptions.

Show three linked views: package fit, cost over time and workflow consequences. Smoke-check one hand-calculated quote, one variance reconciliation and one dependency schedule, then verify identical inputs reproduce identical outputs. No live integration is needed for this first result. Public samples establish patterns, not redistribution permission or measured transformation gains.

Existing ERP, EPM, BI and close products already perform much of the operational work. BuildMate’s remaining hypothesis is cross-vendor decision support: explain which requirement changes the feasible package and expose the cost of the resulting workflow. Validate whether users value that before building many connectors.

| Dimension | Grade | Reason |
|---|---|---|
| Catalog | conditional | Public capabilities/plans exist; enterprise quotes, minimums and add-ons are incomplete. |
| Simulation | ready | Cost arithmetic, variance replay and dependency scheduling have obtainable inputs and worked anchors. |
| RAG | conditional | Strong structured docs exist; access and reuse rights vary. |
| Overall | conditional | A small export/quote spike is attainable. First blocker for a real purchase recommendation is a scoped quote; live validation then needs an authorized customer sandbox and connector entitlements. |

**Source inventory**

All sources were checked on 2026-09-10. “Opened” means documentation was readable, not an authenticated integration test. Exact claim/access notes are in connected-finance.json.

- S01 — [FinOps Framework 2026](https://www.finops.org/insights/2026-finops-framework/), FinOps Foundation; opened.
- S02 — [Dynamics 365 Finance pricing](https://www.microsoft.com/en-us/dynamics-365/products/finance/pricing), Microsoft; opened.
- S03 — [Power BI pricing](https://www.microsoft.com/en-us/power-platform/products/power-bi/pricing), Microsoft; opened.
- S04 — [Service endpoints overview](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/data-entities/services-home-page), Microsoft Learn; opened.
- S05 — [NetSuite Financial Management](https://www.netsuite.com/portal/products/erp/financial-management.shtml), Oracle NetSuite; opened.
- S06 — [Executing SuiteQL Queries Through REST Web Services](https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/section_157909186990.html), Oracle; opened.
- S07 — [OAuth 2.0 for REST Web Services](https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/section_157780312610.html), Oracle; opened.
- S08 — [External JSON-2 API, Odoo 19.0 source](https://github.com/odoo/documentation/blob/19.0/content/developer/reference/external_api.rst), Odoo; opened.
- S09 — [Odoo Pricing](https://www.odoo.com/pricing), Odoo; fetch timeout search index only.
- S10 — [Pricing Plans, United States](https://www.xero.com/us/pricing-plans/), Xero; opened.
- S11 — [Pricing and Policy Updates FAQs](https://developer.xero.com/faq/pricing-and-policy-updates), Xero Developer; opened.
- S12 — [QuickBooks Online Pricing](https://quickbooks.intuit.com/pricing/), Intuit; opened.
- S13 — [Deposit API reference](https://developer.intuit.com/docs/api/accounting/Deposit), Intuit Developer; javascript shell search index only.
- S14 — [Intuit Developer Partner Program Benefits Guide](https://developer.intuit.com/cmsimages/partnerprogram/downloads/Intuit-Developer-Partner-Program_Benefits-Guide.pdf), Intuit Developer; 404 on open.
- S15 — [Workday Adaptive Planning Pricing & Packaging](https://www.workday.com/en-us/products/adaptive-planning/pricing.html), Workday; opened.
- S16 — [Understanding the Adaptive Planning API](https://doc.workday.com/adaptive-planning/en-us/workday-adaptive-planning-documentation/integration/managing-data-integration/api-documentation/understanding-the-adaptive-planning-rest-api/zny1623708514030.html), Workday; opened.
- S17 — [Planful Help](https://help.planful.com/), Planful; opened login gate notice.
- S18 — [Anaplan API](https://help.anaplan.com/anaplan-api-844c6d40-a21c-423d-8435-ebaaa0372b76), Anaplan; opened.
- S19 — [Authentication, access, and permissions](https://help.anaplan.com/authentication-access-and-permissions-62989779-a911-415b-a3b7-6a9241eeab39), Anaplan; opened.
- S20 — [Pricing & Packaging](https://www.floqast.com/pricing), FloQast; opened.
- S21 — [Authentication](https://developer.floqast.app/guides/authentication), FloQast; opened.
- S22 — [Setting Up Reconciliations](https://developer.floqast.app/guides/setting-up-reconciliations), FloQast; opened.
- S23 — [Open API Platform developer portal](https://developer.blackline.com/), BlackLine; empty body.
- S24 — [Corporate Spend sample for Power BI: Take a tour](https://learn.microsoft.com/en-us/power-bi/create-reports/sample-corporate-spend), Microsoft Learn / obviEnce; opened.
- S25 — [Financial period close workspace](https://learn.microsoft.com/en-us/dynamics365/finance/general-ledger/financial-period-close-workspace), Microsoft Learn; opened.
- S26 — [OAuth 2.0 overview](https://developer.xero.com/documentation/guides/oauth2/overview), Xero Developer; javascript shell.



---

# Advertising budgets, channels, and packages

Research date: **2026-09-10**. U.S. first; readiness grades are analyst judgments.

**Recommendation: conditional overall; ready for a CSV-first budget and package replay spike.** A small-business owner, ecommerce operator, or agency buyer can compare what a budget actually buys, what assets and measurement it requires, and the contribution needed to break even. Public catalogs describe advertising capabilities. Merchant-authorized exports supply observed performance. Neither supplies a universal price/performance catalog.

| Route | Obtainable catalog and fields | Access and limitations |
|---|---|---|
| Google public solutions | Search, Shopping, video, Demand Gen, Performance Max; objectives, inventory, required assets | Public pages support a small curated capability catalog, not auction prices or guaranteed reach. Review at spike start and before recommendations. [S1](https://business.google.com/us/ad-solutions/) |
| Google Ads reporting and planning | Campaign/conversion metrics; keyword ideas, monthly history, forecast impressions/clicks/CPC/cost; location, language, bids, dates | OAuth and advertiser permission; Cloud-project access level. Explorer excludes planning; Basic permits relevant services subject to permissible use. Planning is specially rate-limited; historical metrics refresh monthly. [S2](https://developers.google.com/google-ads/api/docs/api-policy/access-levels), [S3](https://developers.google.com/google-ads/api/docs/keyword-planning/overview), [S4](https://developers.google.com/google-ads/api/docs/keyword-planning/generate-forecast-metrics), [S5](https://developers.google.com/google-ads/api/docs/conversions/reporting) |
| Meta | Public educational objective taxonomy; authenticated campaign/ad-set/ad structure, spend, impressions, clicks, actions, action values, reach | Meta's own Postman collection requires an app, token, permissions and ad account. Other advertisers' accounts require Advanced Access to ads_read and/or ads_management; read-only reporting should request the needed read permission. [S6](https://www.postman.com/meta/facebook-marketing-api/documentation/0zr4mes/facebook-marketing-api-mapi), [S7](https://www.postman.com/meta/facebook-marketing-api/request/u07tack/get-ad-insights-l1) |
| Microsoft Advertising | Public Search capability/format pages; authenticated keyword estimates by bid, language, location, network and optional budget | A relevant third route for search-led businesses. OAuth consent, advertiser account and developer token remain required. Estimates include CPC, clicks, CTR, impressions and cost; they are not observed results. [S8](https://about.ads.microsoft.com/en/solutions/ad-products-formats/search), [S9](https://learn.microsoft.com/en-us/advertising/guides/get-started?view=bingads-13), [S10](https://learn.microsoft.com/en-us/advertising/ad-insight-service/getkeywordtrafficestimates?view=bingads-13) |
| Agency/media packages | User-provided proposal: setup fee, retainer, media allowance, markup basis, minimum term, creative deliverables, channels, measurement and cancellation terms | Obtain pasted quotes or exports with permission. No comprehensive public offer API was established. Quotes and promotional credits must carry dates and eligibility; unknown terms remain unknown. |

**A material current change:** Google sunset developer tokens on September 9, 2026; API access is now attached to the Google Cloud project. New Basic/Standard applications require brand verification. The migration page's generated summary still describes the old process; its body and current access table establish the change. [S11](https://developers.google.com/google-ads/api/docs/api-policy/developer-token)

Meta's main developer pages returned retrieval errors, and its Reels product page redirected to login. Advanced Access is verified through Meta's published collection, but the exact current App Review/business-verification steps remain an onboarding blocker, not a verified timeline. Microsoft/Meta numerical quotas were not established here. Start with manually supplied snapshots; later connectors must obey current endpoint quotas and advertiser consent. A successful API request would establish access to the returned account/scope only, not complete market coverage.

**Existing worked references**

| Reference | Concrete completed example | Reuse in the first result |
|---|---|---|
| Meridian demo | Simulated CSV with weekly geography, five paid channels, conversions, revenue per conversion, controls and population; notebook proceeds through modeling and reporting | Use its schema and existing illustrated outputs as a separate educational case; do not transfer fitted returns to an actual merchant. [S12](https://developers.google.com/meridian/notebook/meridian-getting-started) |
| Robyn | Weekly simulated data with TV, outdoor, print, Facebook and search; bounded allocation for maximum response or a target efficiency | Demonstrates carryover, saturation and budget comparison. Documentation is dated December 2024 and labels some features prototypes; verify versions before adopting those features. [S13](https://facebookexperimental.github.io/Robyn/docs/features/) |
| GeoLift | End-to-end simulated 40-U.S.-city case: 90 historical days, constrained market selection, assumed $7.50 incremental-conversion cost and $100,000 ceiling, then a 15-day Chicago/Portland test | Anchor a visual experiment timeline and explain the distinction between attributed conversions and incremental lift. Its sample economics are tutorial assumptions. [S14](https://facebookincubator.github.io/GeoLift/docs/GettingStarted/Walkthrough/) |

These examples are inspectable workflows, not evidence of generic channel ROAS. No model training or account connections were performed.

**Three purchase conversations**

1. **“My Sacramento HVAC business has $6,000 next month; Google, Microsoft, or an agency bundle?”** Illustrative user inputs: $1,000 fees, $5,000 media, $250 contribution per completed job, 20% qualified-lead close rate, and 30 available jobs. The engine calculates 24 jobs/120 qualified leads to cover total spend and a maximum media CPL of $41.67. A funnel and capacity line show that halving close rate doubles the required leads. Choice changes with actual quote coverage, local search history, call qualification and staff capacity; no new-channel CPL is invented.

2. **“Can our clothing store afford a $20,000 launch across Google and Meta?”** Illustrative inputs: $5,000 creative/fees, $15,000 media, $100 net order revenue, $60 variable costs, 350 available orders. Break-even requires 500 orders; inventory can produce only $14,000 contribution even if every unit sells. A stacked cash bar and inventory ceiling make the $6,000 gap visible. Compare a smaller package, more stock or better margin; asset requirements and existing product-feed/creative readiness change feasible channels. Past platform-attributed purchases remain separate from deduplicated store orders.

3. **“Our regional retailer has $100,000; which media package leaves room to learn?”** Illustrative inputs: $15,000 creative/fees, $10,000 measurement and $75,000 media, including a proposed $10,000 test. Import city/week sales, campaign spend, promotions, package channel floors and any existing experiment estimates. Drag a test reserve on a timeline and inspect package coverage for measurement, market exclusions and reporting. The decision is an affordable testable allocation. Whether the test has adequate power requires suitable historical data and experimental analysis; $10,000 alone establishes neither lift nor sufficient power.

**Deterministic engine and bounded spike**

Build one local page with editable quote cards, a channel/asset coverage matrix, budget sliders, historical weekly playback, and a break-even curve. The language model maps pasted goals and proposals into typed fields; the user reviews extracted values. A separate engine computes:

- Total outlay = media + fixed fees + explicitly defined variable fees + creative + measurement.
- Contribution/order = net revenue − fulfillment, goods, payment and other variable costs.
- Break-even orders = ceiling(total outlay / contribution/order); media CPA ceiling = media / break-even orders.
- Lead threshold = break-even jobs / assumed close rate; package feasibility follows budget, asset and service-capacity constraints.

Keep three labeled views: **recorded actuals**, **fixed-assumption scenarios**, and **external model estimates**. Reweighting historical spend at fixed historical rates is a conditional arithmetic exercise; it cannot show what a changed auction would actually have delivered. Freeze input versions, attribution windows, conversion definitions, currency, time zone, scenario assumptions and external model outputs. Do not sum cross-platform attributed sales or unique reach into business totals. Attribution assigns credit; incrementality estimates outcomes relative to a counterfactual.

Inputs are two user-approved quotes, an advertiser CSV and an original clearly labeled synthetic fallback. Smoke-check the three arithmetic examples, one export reconciliation and repeatable replay. First blocker: obtaining comparable advertiser history and actual package terms, rather than building visual controls.

MMM is a later optional import. Meridian recommends roughly two years of weekly geo data or three years nationally, with adequacy depending on variation and model complexity. Merchant data and causal assumptions remain necessary. [S15](https://developers.google.com/meridian/docs/pre-modeling/collect-data)

**Learning corpus, rights, and competition**

Organize RAG records by objective → eligibility/assets → metrics → budget mechanics → attribution → causal measurement, carrying publisher, date, version, geography, evidence type and rights. Google developer documentation declares CC BY 4.0 and samples Apache 2.0; Meridian's repository is Apache 2.0. Robyn is MIT. Retain notices and attribution for reused material; verify individual assets separately. These licenses do not grant rights to advertiser records or vendor marketing creative. [S11](https://developers.google.com/google-ads/api/docs/api-policy/developer-token), [S16](https://github.com/google/meridian), [S17](https://github.com/facebookexperimental/Robyn)

Meta Blueprint provides structured objective/measurement lessons but displays “All Rights Reserved”; initially index descriptions and links, not full lessons. Use concise original notes and links for public product pages and Microsoft references until reuse rights are established. Public readability, scraping permission, redistribution and training permission are separate; no training corpus is proposed. [S18](https://www.facebookblueprint.com/student/path/211544-ads-manager-objectives)

Native Keyword Planners already provide account-specific planning; Robyn supplies allocation, and Meridian now has an interactive Scenario Planner in open beta with spend constraints and response curves. Thus “interactive budget optimization” alone is weak differentiation. The unproven BuildMate hypothesis is that smaller buyers value quote normalization, creative/measurement coverage and business break-even decisions before they have MMM-ready history. [S4](https://developers.google.com/google-ads/api/docs/keyword-planning/generate-forecast-metrics), [S13](https://facebookexperimental.github.io/Robyn/docs/features/), [S19](https://developers.google.com/meridian/docs/scenario-planning/meridian-scenario-planner)

| Readiness | Grade | Reason |
|---|---|---|
| Catalog | conditional | Public capability taxonomy; personalized prices, quotes and performance need user inputs/access. |
| Simulation | ready | Budget, coverage and replay are obtainable; future causal allocation remains conditional. |
| RAG | ready | Strong structured technical resources; selectively licensed ingestion. |
| Overall | conditional | Useful narrow spike; account-independent ROAS prediction is unsupported. |

Source inventory: S1–S19 above are primary publisher resources, retrieved 2026-09-10; all were opened successfully. Microsoft documentation displayed an authorization banner but exposed the cited body. Meta sources S6/S7 are Meta's official Postman publication; S18 exposes its course outline. Exact titles, publishers, URLs, supported claims and access notes are in advertising.json, including the separately recorded Meta developer-page retrieval failures.



---

# Laptop selection: exact configurations, complete setup cost, and compatibility

Research date: **10 September 2026**. U.S. market; California users can enter the tax amount or rate from their actual quote. Readiness grades below are analyst judgments.

**Recommendation: conditional, with a useful no-key spike available now.** Start with several manually verified OEM configurations and user-supplied quotes. Add Best Buy as the first structured offer feed when the user's pending key works and the proposed retention/display design satisfies its terms. BuildMate's defensible first result is an explainable purchase configuration: what fits the user's software and desk, what must be added, and the resulting cost. Specifications alone cannot establish export time, battery life, frame rate, or long-term reliability.

## Catalog routes and access

| Route | Available evidence and useful fields | Access, coverage, and reuse boundary |
|---|---|---|
| **Best Buy Products / Stores** | SKU, manufacturer, model number, UPC, selected specifications, regular/sale price, availability, update timestamp; store/location joins. | Key required; user's key is pending. Public documentation is accessible, but no authenticated request was tested. Current and historical records coexist, so filter status and confirm the exact configuration. The overview's broad catalog claim does not prove complete laptop coverage. [1](https://developers.bestbuy.com/apis), [2](https://bestbuyapis.github.io/api-documentation/) |
| **eBay Browse** | Listing ID, item aspects, GTIN where supplied, price, condition, seller, shipping, returns and availability. | Application OAuth token required. Production Buy API access involves eligibility, approvals and applicable contracts; a sandbox account does not establish live coverage. Useful for refurbished alternatives, with seller-specific uncertainty. [4](https://www.developer.ebay.com/develop/api/buy/browse_api), [5](https://developer.ebay.com/api-docs/buy/buy-requirements.html) |
| **Icecat** | Brand/part code or GTIN matching, structured feature groups, variants, media and lifecycle fields. | Open Icecat covers participating brands; Full Icecat is broader and paid. Current JSON access requires registration and tokens and returns one product per request. It is product content, not a dependable seller price/stock feed. [6](https://icecat.com/content-subscription/), [7](https://iceclog.com/manual-for-icecat-json-product-requests/) |
| **OEM documents** | Lenovo PSREF configuration options; Framework component choices and guides; Apple model specifications. | Public, no-key reading supports a small curated sample. Family documents describe possible combinations, not necessarily the hardware inside a specific retailer SKU. No general redistribution or bulk ingestion permission was established. [9](https://psref.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_P14s_Gen_6_AMD/ThinkPad_P14s_Gen_6_AMD_Spec.pdf), [10](https://frame.work/laptop13?tab=specs), [13](https://support.apple.com/en-us/126320) |
| **Newegg Marketplace APIs** | Seller item, order, return and feed operations. | Registered seller credentials required. These documents do not establish a public buyer catalog; exclude this route until a separate suitable agreement is identified. [18](https://developer.newegg.com/client-library/) |

Two terms materially affect architecture. Best Buy permits only temporary API-content caching of **up to 72 hours** for display responsiveness; its documentation's seven-day link lifetime is not permission to retain content that long. Published limits include 50,000 calls/day and five/second. Persistent offer snapshots or embeddings need an independently permitted basis. [3](https://developer.bestbuy.com/legal)

Icecat's current Open Content License, version 1.4 dated 11 February 2026, explicitly restricts machine-learning and downstream commercial use inside generative AI frameworks. Exclude Icecat from BuildMate's proposed RAG ingestion unless separate written rights resolve that restriction; merely avoiding model training is insufficient. [8](https://iceclog.com/open-content-license/)

Keep three linked entities: **hardware configuration** (exact part/MTM, CPU/GPU, installed RAM/storage, panel, ports, region); **offer** (seller SKU, condition, included accessories, price, availability, timestamp); and **benchmark specimen** (tested hardware, power mode, driver, application/benchmark versions and workload). Never join them solely by family name.

## Existing references that make the first result credible

| Reference | Reusable reasoning example | Boundary |
|---|---|---|
| Lenovo P14s Gen 6 AMD PSREF, revised 27 August 2026 | Port diagram, two DDR5 slots with supported memory up to 96 GB, one SSD slot, and explicit external-display limits support a configuration and upgrade diagram. | Listed options are not one assembled machine. The exact U.S. MTM remains unverified; published storage offerings are not proof of every aftermarket drive's compatibility. [9](https://psref.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_P14s_Gen_6_AMD/ThinkPad_P14s_Gen_6_AMD_Spec.pdf) |
| Framework Laptop 13 AI 300 DIY quick-start and hardware repository | Actual assembly sequence and component drawings anchor a bill of materials with memory, storage, expansion cards and operating system. The hardware repository declares CC BY 4.0. | Match the board generation. That repository license does not automatically license store pages or every linked guide; the detailed expansion-card KB did not render in this research. [11](https://guides.frame.work/Guide/Framework+Laptop+13+(AMD+Ryzen%E2%84%A2+AI+300+Series)+DIY+Edition+Quick+Start+Guide/404), [12](https://github.com/FrameworkComputer/Framework-Laptop-13) |
| Apple M5 Air plus CalDigit TS4 wiring instructions | Apple documents two external displays while retaining the internal display. CalDigit describes one monitor on DisplayPort and a second through a spare Thunderbolt port with a video adapter. | Preserve resolution, refresh, host, cable and monitor conditions. A dock's socket count does not raise the host's supported display count. [13](https://support.apple.com/en-us/126320), [14](https://www.caldigit.com/thunderbolt-station-4/) |

These are established configurations and wiring/assembly references, not completed BuildMate tests. Puget Bench's user guide supplies the separate measurement model: compare appropriately matched application and benchmark versions, settings and hardware records. Public result visibility does not grant a bulk benchmark database or training license. [17](https://www.pugetsystems.com/pugetbench/creators/user-guide/)

## Three substantive user scenarios

**1. Architecture student, $1,800 complete setup budget.** “I need Revit 2027 for school, carry the laptop daily, and already own a monitor.” Ask for the school's required workflow, exact offers, installed memory/GPU, monitor inputs, software entitlements and upgrade quotes. The visual shows requirement checks beside a cost stack and slot map. Autodesk's native balanced profile specifies Windows 11 on Intel/AMD, 32 GB RAM and 6 GB graphics memory; a 16 GB bargain changes the choice if its upgrade path or graphics capability falls short. Autodesk also documents a Mac/Parallels route, with separate host/VM requirements and graphics limitations, so do not label every Mac unsupported. The user chooses native or permitted virtualized workflow, then compares the actual total. RAM capacity alone does not predict model responsiveness. [15](https://help.autodesk.com/view/RVT/2027/ENU/?caas=caas%2Fsfdcarticles%2Fsfdcarticles%2FSystem-requirements-for-Revit-2027-products.html)

**2. Independent video editor, $2,400 including media storage.** “I edit two hours of 4K footage per project and want space for two working copies.” Capture Premiere version, OS, codec/bitrate, effects, source duration, cache allowance, exact GPU/memory and drive configuration. Using an explicitly hypothetical constant **100 Mb/s**, two hours consume **90 GB decimal**; two copies plus a user-entered 100 GB cache allowance total **280 GB**, before applications and other files. A storage occupancy animation and price stack expose why a cheaper small SSD can require an external drive. Adobe's requirements updated 9 September distinguish Windows 4K memory/GPU recommendations from Apple unified-memory requirements; these become versioned checks. Codec, effects and measured specimens can change the shortlist; neither capacity arithmetic nor compliance predicts export time. [16](https://helpx.adobe.com/premiere/desktop/get-started/technical-requirements/adobe-premiere-pro-technical-requirements.html)

**3. California consultant replacing a desk and travel laptop.** “I have two 4K/60 DisplayPort monitors, Ethernet and a USB webcam; I want one laptop cable.” Inputs include exact monitor models, host configuration, TS4 or other dock, cables, charging needs and quoted accessory/tax costs. A wiring diagram highlights the host uplink, display paths and remaining ports; toggles add adapters and adjust the complete price. An M5 Air/TS4 candidate supports a documented two-display route subject to the specified cables and monitors. Adding a third native external display removes the M5 Air candidate; it does not magically work because another dock socket is empty. Unsupported or undocumented combinations remain unresolved, and no physical interoperability test was performed. [13](https://support.apple.com/en-us/126320), [14](https://www.caldigit.com/thunderbolt-station-4/)

## Learning evidence, competition, and a bounded spike

Organize retrieval into versioned **configuration facts**, **software profiles**, **connection rules**, and **measurement records**. Each fact needs its source URL, revision/retrieval date, exact model scope, units, conditions, and evidence status. Start with brief independently authored fact records and links. Use Framework's explicitly licensed hardware material with attribution and applicable conditions. Keep Lenovo/Apple/Adobe/Autodesk documentation references separate from any presumed right to embed entire manuals; exclude Icecat pending permission. Benchmark evidence requires its own permitted access and comparable specimens.

Best Buy already offers product filtering, Framework a configurator, Lenovo structured specifications, CalDigit wiring guidance and Puget benchmark comparisons. The remaining product hypothesis is whether joining **the user's existing equipment, software needs and complete purchase basket** makes an otherwise confusing choice easier. Demand is unproven.

The narrow spike is six manually verified configurations, three independently supplied or synthetic labeled quotes, two software profiles and one documented two-monitor desk. The LLM proposes editable typed inputs. A deterministic engine checks requirement thresholds, upgrade slots and explicit connection rules; sums components, software, shipping and supplied tax; and calculates storage/headroom. Show side-by-side bills of materials, compatibility paths and budget sliders. Store versioned facts only under appropriate rights; refresh retailer offers and obey retention limits.

Validation should reproduce the 90/280 GB example, reconcile one real quoted basket, inspect two wiring paths against OEM/dock documents, and verify that identical versioned inputs reproduce identical output. No live purchasing or benchmark execution is needed. **First blocker for the catalog-backed version: the pending Best Buy key, then reliable offer-to-exact-configuration matching and an acceptable retention design.** The no-key curated spike can proceed now. Catalog: **conditional**; deterministic simulation: **ready**; RAG: **conditional**; overall: **conditional**.

Source inventory: numbered citations above map to the exact titles, publishers, URLs, retrieval dates, access results and claim scopes in `laptops.json`; it also records the two OEM pages whose content could not be extracted.



---

# Phones: quote-based ownership and fit simulator

**Recommendation: conditional go.** Start with a curated U.S. catalog of exact regional variants plus shopper-supplied, dated OEM/retailer/carrier quotes. Build a deterministic ownership-cost and storage/compatibility comparison. Do not make the first spike depend on a Best Buy key, a universal live-price feed, or predicting camera quality. This addresses an individual or family deciding which phone, storage option and purchase arrangement to buy.

Research checked **2026-09-10**. Catalog/API descriptions below establish possible routes, not successful authenticated access or complete coverage. No accounts, paid calls, bulk collection or purchases were made.

## Catalog routes and concrete access

| Route | Obtainable fields and access | Practical limitation |
|---|---|---|
| **Best Buy** | Documented Products API: SKU, UPC, manufacturer model number, variations, specs, price timestamps, availability and mobile-contract price fields. JSON/XML examples and pagination are public. | User has no usable key. Contract fields do not establish complete customer-specific promotional eligibility. Checkout price restrictions can hide actual prices. [Documentation](https://bestbuyapis.github.io/api-documentation/) |
| **eBay Browse** | Listing search by keyword, GTIN/category/aspects; item details add condition, shipping, seller and returns. Application OAuth token uses client credentials. | Requires developer credentials; documented production route adds partner approval/contracts, with no guarantee. A listing catalog is not an authoritative SKU database. [Guide](https://developer.ebay.com/api-docs/buy/api-browse.html), [authentication](https://www.developer.ebay.com/develop/api/buy/browse_api), [requirements](https://developer.ebay.com/api-docs/buy/buy-requirements.html) |
| **OEMs** | Apple identification tables, Google model/region specifications, Samsung part-number/UPC sheet; public comparison pages supply structured attributes. | No anonymous retail catalog API or export entitlement established. Samsung's March 2026 MSRP PDF is a dated business/government-hosted reference, not today's consumer checkout price. [Apple](https://support.apple.com/en-us/108044), [Google](https://support.google.com/pixelphone/answer/7158570?hl=en), [Samsung sheet](https://image-us.samsung.com/SamsungUS/business/solutions/industries/government/msrp-price-sheets/04072026/Samsung_HHP_MSRP_Price_File_%28March_2026%29.pdf) |
| **Carrier quotes** | Public offer/policy pages plus a user's exact agreement: installment schedule, bill credits, required plan, trade-in, activation charges and exit conditions. | Eligibility remains account/device dependent. Verizon requires an unlocked compatible BYOD device and its identifier; supported radio bands alone do not prove activation. [BYOD FAQ](https://www.verizon.com/support/bring-your-own-device-faqs/) |
| **EPREL** | Public EU product fiches; regulated battery endurance, cycles, repairability, durability and identifiers. One FP5 fiche downloaded through the web reader without a key. | Programmatic search requires a key application. The indexed form requires a signed/sealed declaration; its direct page was a JavaScript shell. [Fiche](https://eprel.ec.europa.eu/fiches/smartphonestablets20231669/Fiche_2378858_EN.pdf), [key request](https://eprel.ec.europa.eu/screen/requestpublicapikey) |

Best Buy describes frequent catalog updates, but its API agreement limits caching to **72 hours** and requires attribution; permanent response archives or unrestricted RAG reuse cannot be assumed. eBay lists default Browse limits of 5,000 calls/day for methods other than getItems, and a separate 5,000 for getItems; Buy APIs require an additional license. Its agreement expressly bars using eBay content for machine-learning training. [Best Buy overview](https://developers.bestbuy.com/apis), [terms](https://developer.bestbuy.com/legal), [eBay limits](https://developer.ebay.com/develop/get-started/api-call-limits), [license](https://developer.ebay.com/join/api-license-agreement)

EPREL's API license explicitly permits value-added comparison tools, attribution preserved, with corrections/deletions reflected and locally stored data kept current; selling raw data is restricted. This is a promising enrichment route after access, not an unlicensed global phone catalog. A successful public fiche fetch proves one document's accessibility only. [EPREL terms](https://ec.europa.eu/assets/move-ener/eprel/EPREL%20Public/Public%20API%20Term%20and%20Conditions/API_TERMS_AND_CONDITIONS_EN.pdf)

## Data model, references and RAG

Separate four linked records: **hardware family**, **regional/storage SKU**, **dated merchant offer**, and **carrier commitment**. Preserve model number, UPC where available, storage, SIM configuration, condition/warranty, currency, location, timestamp, eligibility status and source. Apple lists iPhone 17 A3258 for the U.S./Puerto Rico and A3520 for other countries/regions. An EU label must not be joined to a U.S. offer by “iPhone 17” alone. [Model identifiers](https://support.apple.com/en-us/108044)

Usable reference workflows already exist:

- [Apple comparison](https://www.apple.com/iphone/compare/), [Google comparison](https://store.google.com/magazine/compare_pixel?hl=en-US) and [Samsung comparison](https://www.samsung.com/us/smartphones/galaxy-s26/compare/) demonstrate side-by-side specification decisions. Apple's captured page contained unresolved price tokens, demonstrating why generic page extraction is not a dependable quote.
- Best Buy's queries and eBay's phone/category examples show catalog filtering and detail retrieval; these are documented requests, not executions completed here.
- EPREL's FP5 fiche is a worked structured record, including repair links and market dates. Its recorded EU market end also shows that a retrievable fiche need not represent a currently offered product.
- Carrier FAQs provide actual schedule rules: Verizon describes 36 installments and stops promotional credits on payoff; T-Mobile explains service/EIP cancellation and trade-in allocation. Neither substitutes for the exact promotion. [Verizon](https://www.verizon.com/support/device-payment-faqs/), [T-Mobile](https://www.t-mobile.com/support/new-to-tmobile/promotional-cards-credits-and-rebates)

For RAG, use short, attributed technical/policy chunks keyed by model, region, topic, effective/retrieval date and source section. Put volatile prices in typed offer records with expiry, not narrative embeddings. Public readability does not establish scraping, redistribution or training rights. OEM documentation is strong explanatory evidence; unrestricted bulk reuse remains unverified. Keep API-content retention distinct from permitted user-owned scenario inputs.

## Three concrete shopping cases

The figures below are **illustrative inputs, not current offers**.

1. **“Is the free carrier phone cheaper than buying unlocked?”** Input a $720 unlocked phone with a $30/month existing plan, versus a $720 financed phone with $20 monthly credits for 36 months and a $55/month required plan. With equal taxes/fees excluded for illustration, full-term totals are $1,800 versus $1,980: **buy unlocked**, saving $180. A month-by-month chart shows credits earned, outstanding balance and exit cost. The maximum additional service cost that $720 of full-term credits offsets is $20/month, before other charges. Re-run with the actual quote, eligible trade-in and selected exit month.

2. **“Which storage size should I buy for six months travelling?”** Inputs: 180 GB currently retained, measured growth of 4 GB/week, 26 weeks without offloading, 20 GB reserve, and confirmed usable capacities of 230/470 GB for the offered 256/512 GB variants. Required space is 304 GB: **choose the eligible 512 GB variant** if that offline requirement is firm. Show a storage-fill timeline and the premium versus a priced offload/cloud alternative. Cloud capacity does not automatically expand local storage. Confirm SIM/roaming support separately; do not infer image quality from megapixels.

3. **“Can a refurbished phone cover my next four years?”** Inputs: two exact U.S. variants, new/refurbished quotes, seller return terms, observed battery health, repair quote, remaining support and carrier eligibility. Illustratively, a $420 refurbished candidate has only 30 supported months remaining, while a $650 new candidate has 60; a firm 48-month supported-use requirement means **choose the new candidate**. Visualize cost alongside the support cutoff and optional quoted battery replacement. If the requirement relaxes, reconsider the cheaper offer. Remaining support starts from the applicable vendor clock, not purchase date; Google explicitly anchors relevant seven-year policies to first U.S. Store availability. [Google specifications](https://support.google.com/pixelphone/answer/7158570?hl=en)

## Deterministic boundary and first spike

Compute upfront payments + installments paid + remaining balance settled on exit + service + supplied taxes/fees/accessories/subscriptions − credits actually earned − separately identified proceeds. Do not double-count financed principal or trade-in value. Show both full spend and incremental cost against the user's existing plan. Repairs, future plan changes and resale are explicit alternative assumptions.

Storage arithmetic and documented constraint checks are credible. Network speed, future battery degradation and photo appearance are not determined by specifications. EU labels describe regulated test outcomes for matched models, not the user's daily endurance; DXOMARK's camera protocol is measured evidence with version-dependent scoring, not permission to predict arbitrary photographs or freely redistribute its dataset. [EU explanation](https://energy-efficient-products.ec.europa.eu/product-list/smartphones-and-tablets_en), [camera protocol](https://www.dxomark.com/dxomark-smartphone-camera-protocol-v6/)

**Spike:** six verified U.S. variants, two storage tiers, four manual offers and one carrier-credit schedule. Let the LLM propose editable typed inputs; use a versioned deterministic engine for 12/24/36/48-month cashflows, exit-month break-even, storage fill and eligibility flags. Validate against hand-calculated cases above and the exact quoted schedule. No camera scoring in this spike.

OEM comparators, retailer filters, carrier shopping flows and EPREL already address pieces. The product hypothesis is that a combined commitment timeline and variant checks change a purchase decision; demand remains untested.

**First blocker:** obtaining a complete, current offer with its actual plan, trade-in and eligibility conditions. Best Buy credentials are the next automation blocker; eBay approval, OEM reuse rights and EU-to-U.S. model mapping are separate gates. **Readiness:** catalog conditional; simulation ready; RAG conditional; overall conditional. A manual evidence-backed spike can proceed now.

## Source inventory

All accessed 2026-09-10. Exact metadata and access limitations are in phones.json.

| IDs | Publisher | Inspected material / status |
|---|---|---|
| P01–P03 | Best Buy | API overview, reference and terms; public docs, API untested |
| P04–P08 | eBay | Browse, auth, requirements, quotas, license; public docs, API untested |
| P09–P10 | Apple | Comparator partly rendered; identifiers readable |
| P11–P12 | Google | Model specifications and comparator readable |
| P13–P14 | Samsung | March 2026 PDF and comparator readable |
| P15–P17 | Verizon / T-Mobile | Payment, credit and BYOD policies readable |
| P18–P21 | European Commission / Fairphone | Rules and PDFs readable; key form index only |
| P22 | DXOMARK | Protocol article readable; dataset rights unverified |



---

# Smart-home and camera ecosystem selection

As of 2026-09-10; U.S.-first. **Recommendation: conditional, attractive for a tightly curated spike.** A homeowner, renter, or installer chooses a complete system: devices, controllers, bridges, recording destination, subscriptions, and installation. BuildMate can show which requested functions survive an outage and what a three-year offer really costs. It should not promise universal compatibility or predict detection accuracy from specifications.

## Obtainable catalogs and access

Keep `product/model/hardware/firmware` separate from `retailer SKU/region/price/stock/bundle`, and attach evidence to individual capabilities.

| Route | Useful structure and access | Barrier or limitation |
|---|---|---|
| [Best Buy Products API](https://bestbuyapis.github.io/api-documentation/) | Documented `GET https://api.bestbuy.com/v1/products?...&apiKey=...`; SKU, manufacturer, modelNumber, UPC, salePrice, availability, categoryPath, itemUpdateDate. Pagination and update queries are documented. | Developer account/key required; no credentialed call made. Coverage and current key issuance remain untested. |
| [Best Buy terms](https://developers.bestbuy.com/legal) | Published limits: 5 calls/second, 50,000/day. | Content cache limited to 72 hours; attribution/commerce conditions apply. A key does not license a permanent historical catalog. Commerce Gateway needs separate preapproval. |
| [CSA DCL](https://github.com/zigbee-alliance/distributed-compliance-ledger) | Public read REST; [official observer](https://github.com/zigbee-alliance/distributed-compliance-ledger/blob/master/deployment/persistent_chains/main-net/main-net-csa-endpoints.md) is `https://on.dcl.csa-iot.org`. [Routes](https://github.com/zigbee-alliance/distributed-compliance-ledger/blob/master/docs/transactions.md): `/dcl/model/models/{vid}/{pid}`, model versions, certified/revoked records. [Fields](https://github.com/zigbee-alliance/distributed-compliance-ledger/blob/master/docs/transactions/model.md) include productName, partNumber, userManualURL. | Documentation verified; live endpoint payload not tested. Manufacturer/certifier writes are role-gated. Certification is not retailer availability or complete feature support. No published bulk-data reuse grant or refresh SLA established. |
| [CSA search](https://csa-iot.org/csa-iot_products/) / [Thread directory](https://threadgroup.org/What-is-Thread/Certified-Products) | Public certification pages; product/company/certificate; Thread details expose model, version, certification date, supported ecosystems. | No documented public bulk API found for these search pages; do not infer scraping permission or complete retail coverage. |
| [Home Assistant manifests](https://developers.home-assistant.io/docs/creating_integration_manifest/) | Public source metadata: domain, dependencies, documentation, integration_type, iot_class; local/cloud and push/poll distinctions. | Integration-level metadata, not an exhaustive model registry. Individual Reolink manifest fetch failed in this browser; schema and integration page were readable. |
| [Reolink protocol table](https://support.reolink.com/articles/900000617826-Which-Reolink-Products-Support-CGI-RTSP-ONVIF/) / [ONVIF database](https://www.onvif.org/conformant-products/) | Public model/type/hardware conditions; ONVIF profile and firmware records. | Tables require curation. [ONVIF conformance](https://www.onvif.org/conformance-faq/) belongs to a particular firmware/software version. Public access supplies no blanket redistribution right. |

Manufacturer stores, subscription pages, and user-pasted dated quotes can seed offers without accounts. The [Reolink kit page](https://reolink.com/us/product/rlk8-800b4/) exposed specifications and a finished bundle, but no dependable current price in the retrieved text. Leave its offer price unknown. Manufacturer pages are practical small-sample inputs; no general authorized product-feed API was established for Ring, Nest, UniFi, or Reolink. Refresh offers at comparison time and compatibility facts on documented revisions; these are proposed policies, not provider guarantees.

## Interoperability is a feature matrix

[Home Assistant Matter](https://www.home-assistant.io/integrations/matter/) describes local control and warns that native integrations can expose features absent through Matter. [Thread](https://www.home-assistant.io/integrations/thread/) supplies the network transport; a border router joins that mesh to IP, while Matter/HomeKit supplies device control. Represent the border router, controller, vendor bridge, and automation host as separate roles, even when one box performs several.

[Matter 1.5 introduced camera support](https://csa-iot.org/newsroom/matter-1-5-introduces-cameras-closures-and-enhanced-energy-management-capabilities/) in November 2025. That is specification availability for implementation/certification, not evidence that every platform, camera, stream, event, storage target, or two-way-audio feature interoperates. The retrieved [Alexa](https://developer.amazon.com/docs/alexaplus/smarthome/supported-matter-device-categories.html), [Google](https://developers.home.google.com/matter/supported-devices), and [Apple](https://support.apple.com/en-us/102135) supported-type lists do not establish general Matter camera support. Preserve “unverified” separately from “unsupported”; a native camera integration is a different path. Apple also documents local pairing/control without a home hub on qualifying recent iPhones, so “all Apple Matter use requires buying a hub” is too broad.

[Eve Energy](https://www.evehome.com/en-us/eve-energy) provides a useful manufacturer feature matrix: device schedules and energy features have app/platform conditions. A logo is not a sufficient capability record.

| Camera path | Recording and outage consequence | Purchase consequence |
|---|---|---|
| Reolink + local recorder/HA | [HA documents local operation](https://www.home-assistant.io/integrations/reolink/). Reolink's protocol table distinguishes standalone PoE/plug-in models from battery models requiring Home Hub and kit cameras requiring NVR. | Include the correct bridge/recorder and storage; never apply one model's protocol support to the brand. |
| UniFi Protect | [Videos stay on the console](https://help.ui.com/hc/en-us/articles/31234972188951-How-UniFi-Protect-Protects-Your-Data); ordinary remote access involves Site Manager. [Third-party ONVIF](https://help.ui.com/hc/en-us/articles/26301104828439-Third-Party-Cameras-in-UniFi-Protect) now supports motion, PTZ, and audio, with other advanced features excluded. | Include console, drives, PoE, and any required AI accessory. Local storage does not imply an off-site backup. |
| Ring | [Continuous recording](https://ring.com/support/articles/wtr7r/24-7-recording-security-cams) needs eligible powered devices, connectivity, and per-camera add-ons; up to 14 days, incompatible with Ring Edge. [Edge](https://ring.com/support/articles/t6xbc/Store-and-Process-Videos-Locally-with-Ring-Edge-and-Ring-Alarm-Pro) requires Alarm Pro, microSD, subscription and network/account prerequisites; currently 1080p, excluding 2K/4K devices. | Treat Edge as a distinct topology; do not claim subscription-free or universally offline Ring. |
| Nest | [Selected models buffer up to an hour of events](https://support.google.com/googlehome/answer/16589367?hl=en) while powered offline; internal memory is inaccessible, then uploads after reconnecting. | A buffer is not a local NVR. Price the applicable [Google Home Premium](https://store.google.com/product/google_home_premium?hl=en-us) plan and model-specific continuous-recording eligibility. |

## Reusable worked examples and calculations

The Reolink RLK8-800B4 page supplies a completed four-B800/RLN8-410/2TB topology and connection steps. Under an explicit decimal-unit, constant-bitrate assumption, four streams at its declared default 6.144 Mb/s consume **265.42 GB/day**, yielding **7.54 ideal days** on 2TB before overhead. This is arithmetic from configured bitrate, not measured retention; vary bitrate, usable capacity, schedule, and event duty cycle.

[Frigate camera configuration](https://docs.frigate.video/configuration/cameras/) supplies separate detection/recording stream examples. Its [retention examples](https://docs.frigate.video/configuration/record/) retain continuous, motion, and selected-event footage for different periods. These provide runnable configuration patterns and deterministic timeline fixtures; they are not completed household benchmarks.

Installed cost should sum cameras, hubs/bridges, recorder, usable drives, PoE ports/injectors, cables, mounts, power/UPS, quoted labor, shipping/tax, and subscriptions. Add electricity from an editable measured-wattage input. Never silently treat an unknown installation charge as zero. For a narrow recurring-cost example, four eligible non-Elite Ring cameras on [Multi](https://ring.com/plans) cost $99.99/year plus four $3/month continuous-recording add-ons: **$731.97 over three years**. Google Home Premium Advanced at $200/year gives **$600** over three years, with 10-day continuous and 60-day event history. These exclude equipment/tax and are not equivalent service bundles or future-price guarantees.

## Three conversations to test

| User opener and editable inputs | Visual result | What changes the choice |
|---|---|---|
| “We use iPhones and Alexa; make six lamps and two sensors work locally.” Existing hub generations, feature needs, device versions, budget. | Controller/bridge graph and app-by-feature matrix; toggle WAN loss. | Reusing a border router versus buying one; basic switching versus vendor schedules/energy detail. Wireless reach remains unmeasured. |
| “I need four outdoor cameras and two weeks of footage through internet outages.” Wiring permission, event/continuous target, bitrate, available storage, labor quotes, power continuity. | Storage timeline, recording-path animation, installed-cost bars. | Local PoE/NVR versus cloud; larger drive versus event-only retention. WAN loss and total power loss are separate scenarios; recognition quality needs field testing. |
| “Keep my existing cameras, but show them in one app without surprise fees.” Exact model/firmware, desired live view/PTZ/events, existing NVR, current subscriptions. | Feature-by-path comparison and three-year incremental cost. | Direct protocol support versus required hub; supported ONVIF features versus native integrations; account entitlements and migration effort. No assumption that Matter replaces camera integrations. |

## RAG, competition, and spike

Organize evidence by model/version, transport, controller, feature, setup prerequisite, outage behavior, and subscription region/date. Keep short paraphrases with URLs and contradictions; retrieve a feature's conditions together. [HA documentation is CC BY-NC-SA 4.0](https://github.com/home-assistant/home-assistant.io/blob/current/LICENSE.md), unlike [Apache-2.0 Core source](https://www.home-assistant.io/developers/license/). Commercial corpus reuse needs separate consideration. [Frigate's MIT license](https://github.com/blakeblackshear/frigate/blob/dev/LICENSE) and [Google developer notices](https://developers.google.com/terms/site-policies) offer clearer reusable starting points; vendor facts/pages still need source-specific access and reuse checks. No training is proposed.

[UniFi Design Center](https://blog.ui.com/article/all-new-unifi-design-center) already offers camera/floor-plan planning; its [capacity calculator](https://www.ui.com/cloud-gateways/resource-calculator) estimates recorder load and retention. HA and Frigate already configure/operate systems. BuildMate's unproven hypothesis is value from a cross-brand pre-purchase dependency and offer comparison, rather than another single-vendor floor planner.

A bounded spike: 12 curated models, three recorder paths, current manually entered offers, and the three scenarios above. The language model fills editable typed inputs; a separate versioned engine evaluates documented feature prerequisites, graph reachability, retention arithmetic and line-item costs. Validate against manufacturer examples plus one supplied configuration; do not claim measured reliability, Wi-Fi coverage, night vision, or AI accuracy. First blocker: consistently mapping retail bundles and hardware revisions to evidence-backed capabilities.

| Readiness | Judgment |
|---|---|
| Catalog: **conditional** | Good public schemas/tables; live offers need keys or manual capture, identity joins and usable retention rights. |
| Simulation: **ready** | Dependency, storage, and cost arithmetic have obtainable inputs and clear limits. |
| RAG: **conditional** | Strong official explanations; fragmented revisions and HA's noncommercial documentation license matter. |
| Overall: **conditional** | Proceed with the curated spike; do not promise a complete automated smart-home shopping catalog. |

Source inventory: `smart-home.json` records each cited publisher, exact URL, retrieval date, access status, supported claim, and reuse/access limits. No accounts, paid endpoints, device connections, or bulk downloads were used.

