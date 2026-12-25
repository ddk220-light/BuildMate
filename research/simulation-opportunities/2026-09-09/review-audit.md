# Independent report audit

Reviewed 2026-09-09: report-opening.md, report-shortlists.md, report-core.md, report-deep-dives.md, report-method.md, and shortlists.json. Consulted relevant saved logistics, cloud, manufacturing, and ERP records, with two targeted primary-source checks. This is a bounded review of the recommendation and its supporting argument, not a fresh audit of all domain calculations.

**Verdict:** The report is suitable for first-market discovery after two narrow clarifications to the fulfillment pilot. The shortlist ordering is explained as an analyst recommendation distinct from numerical rank; the overall and B2B lists serve their stated purposes. The report appropriately treats determinism, commercial demand, setup speed, and model performance as separate questions. I found no reason in this review to replace the recommended discovery target. The changes below prevent a monthly price comparison from being mistaken for resolution of the whole provider decision.

## 1. Preserve switching costs and the commitment horizon in the first workflow

**Location:** report-deep-dives.md, fulfillment section, paragraph beginning “The first workflow should cover two domestic offers”; corresponding first B2B entry in report-shortlists.md.

**Issue:** The report recommends choosing an outsourcing provider or switching providers, but the concrete pilot stops at one historical month and volume scenarios. A representative month is a useful workload sample; it is not automatically the commitment horizon. Onboarding or inventory moves, a period of overlapping providers, and any quoted exit or remaining commitment charges can change which option is preferable. This is a scope-to-conclusion gap, not an allegation that every provider imposes those charges.

The saved LOGISTICS-01 record already includes quoted move/onboarding costs, horizon variation, and a transition period. Those material inputs have become less explicit in the synthesis. Resolve the gap by retaining supplied one-off terms or by narrowing what the result claims. This does not require a general contract engine.

**Exact suggested insertion after the first-workflow sentence:**

> Use the historical month as the workload sample, and keep the comparison horizon explicit. Include customer-supplied onboarding, inventory-move, overlap, and exit or remaining commitment charges where applicable, with their timing and source clauses. Repeat the sample only under a labeled workload assumption. If those terms are unavailable or outside the pilot, label the result a recurring operating-cost comparison and leave the switching decision open.

**Shortlist edit:** Add “plus the comparison horizon and any supplied transition or exit costs” to the first entry's input description.

## 2. Make service eligibility an explicit prerequisite to a fulfillment cost winner

**Location:** report-deep-dives.md, fulfillment section, paragraph ending “service quality, damage, and future demand remain separate questions.”

**Issue:** The report-core.md rule that hard constraints filter alternatives is sound, but the flagship workflow does not translate it into an explicit intake/output rule. Its examples focus on fee normalization. A cheaper quote need not meet the merchant's required destinations, dispatch commitments, product-handling rules, or required order/returns workflow. These are provider-confirmed requirements to record, not outcomes the cost engine should predict. Leaving all service questions alongside the calculation without a feasibility status risks producing a preferred provider before the customer's goal is established.

**Exact suggested insertion after that sentence:**

> Before an offer can be described as preferred, record whether it satisfies the buyer's stated service requirements, using the quote or explicit provider confirmation: for example destination coverage, required dispatch commitments, product-handling eligibility, and required order or returns workflows. Show unresolved requirements as open questions. The engine compares stated costs among eligible offers; it does not establish delivery reliability or service quality.

This applies the report's existing constraint-first approach to its proposed first customer without expanding into operational forecasting.

## Checks that did not produce findings

- The G2 survey's sample of 1,038, June 2026 timing, global scope, and 40% evaluation-stage figure are supported by the publisher's methodology and findings. The report already limits the inference appropriately. [G2 buyer report](https://sell.g2.com/2026-buyer-behavior-report)
- The Cloudflare R2 worked-example inconsistency is observable: the Infrequent Access example specifies repeated reads per object, but its retrieval-volume row omits that repetition. The report's instruction to reconcile tariffs independently is warranted. [Cloudflare R2 pricing](https://developers.cloudflare.com/r2/pricing/)
- Competitors, data rights, setup burden, conditional gates, and the limits of solar and advertising forecasts are substantially acknowledged. The six shared entries between the overall and B2B shortlists match shortlists.json.
- Planned final domain and idea counts were outside this audit, as requested.

No report or domain file was changed.
