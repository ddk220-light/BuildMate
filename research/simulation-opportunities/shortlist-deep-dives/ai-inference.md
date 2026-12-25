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
