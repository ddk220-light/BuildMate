# Shared research brief

## Objective
Identify the strongest first market for a product that helps people see the consequences of choices before purchasing or committing. A person starts with a desired outcome, incomplete requirements, questions, or pasted articles. An assistant turns that input into an inspectable scenario. The person can change the scenario through conversation or direct controls. A deterministic, domain-specific engine calculates outcomes and a lightweight browser visualization makes consequential differences understandable.

North Star: resolve the uncertainty that could still change a person's choice. Desired stopping point: this meets my goal, I understand the effort and tradeoffs, and remaining differences do not justify further searching.

This is research, not implementation. Do not change the existing BuildMate app, Studio, live services, training, or catalogs. Work only in your assigned output files under this research folder. No deployments or external messages. Do not spawn additional agents.

## Architecture hypothesis
Unstructured input and conversation -> local language model proposes a typed scenario patch -> validate units, constraints, dependencies, provenance, missing inputs -> versioned scenario shared with direct UI controls -> deterministic calculation/simulation engine -> charts, diagrams, timelines, or animations -> customer feedback -> next patch.

The language model does not invent simulation results. Same inputs + engine version + source-data snapshot + specified external scenario produce the same result. Determinism is not predictive certainty: weather, investment returns, human behavior, health outcomes, and prices require explicit assumptions, historical traces, or bounded scenarios. If randomness is needed, identify a fixed seed and distributions; prefer simpler deterministic scenarios for an initial product. Avoid image/audio/video generation for the initial experience. No requirement to train a model before demonstrating utility.

## Scope and audience
U.S.-first, California-aware where relevant; founder/small team; local-first prototype; future retailer/provider-embedded product. Explore purchase decisions AND relevant financial/service/resource-allocation choices because the user expanded scope beyond retail. Distinguish the customer, paying organization, and product/catalog connection. Do not assume retailer demand, conversion improvements, or willingness to pay from tool existence alone. Existing competitors are evidence of precedent, not proof of whitespace.

## Your deliverable
Research exactly ten distinct opportunities in your assigned domain using current web sources, preferably original official documentation, datasets, research, standards, and actual existing products. Open/read key sources; go beyond search snippets. Include at least five useful distinct sources for the domain and at least one directly relevant source per idea. Sharing an engine/source is allowed but ideas must differ materially. Do not fabricate facts, dates, quotes, URLs, market sizes, cost estimates, performance claims, availability, or licensing permissions. Label speculation and unresolved gaps. For healthcare/finance, avoid personalized advice, diagnosis/treatment choice, promised investment outcomes, or false precision; distinguish arithmetic/process visualization from outcome prediction.

Write `<domain>.json` containing an object with `domain`, `summary`, `sources` and `ideas`. Sources use `{id,title,publisher,url,published_or_updated,accessed,claim_supported,access_notes}`. Each idea uses:

```
{
  "id": "DOMAIN-01", "title": "...", "goal": "...",
  "buyer": "...", "payer": "...", "inputs": ["..."],
  "engine": "Specific equations, algorithm, simulator or rules; name available implementation when verified",
  "visual": "Concrete interaction and animation; no generative image/audio",
  "decision_changed": "The consequential uncertainty resolved",
  "agent_role": "What unstructured input becomes which controls; why AI helps beyond a calculator",
  "uncertainty": "Assumptions and what the simulation cannot establish",
  "data_access": "Actual source/data/license/API/reuse status; unknowns explicit",
  "competition": "Verified examples and remaining hypothesis",
  "mvp": "One bounded first use case",
  "validation": "One comparison/measurement to establish usefulness and correctness",
  "source_ids": ["..."],
  "scores": {"decision_value":1,"fidelity":1,"data":1,"visual":1,"scope":1,"commercial":1,"trust":1},
  "gate": "pass|conditional|defer", "gate_reason": "...",
  "confidence": "high|medium|low"
}
```

Scores are reasoned analyst judgments from 1 (weak) to 5 (strong), not measured facts. Interpret `fidelity` as defensible simulation of the named outcome, `data` as accessible usable inputs/model evidence, `visual` as added decision understanding beyond a table, `scope` as first-MVP feasibility for a small team, `commercial` as plausible distribution/payer with evidence, and `trust` as low risk of misleading the customer within the proposed scope. Weights: decision_value 20, fidelity 20, data 15, visual 15, scope 10, commercial 10, trust 10. Weighted score out of 100 = sum(score * weight)/5. Gate may override score.

Also write `<domain>.md`: concise 1,500-2,500 word domain brief with strongest candidates, ten concrete ideas, limitations, competition, important source findings, and a recommendation. Cite direct URLs near claims. Clearly distinguish sourced facts from proposals. Return a short summary naming your top 2-3 candidates and files written. Do not create another task or agent.

## Domain assignments
1. energy: portable batteries, solar, off-grid/camping power (exclude whole-building HVAC and EV ownership).
2. finance: mortgages, rent/buy, refinancing, debt, saving/investment scenario planning; arithmetic/scenario support, not advice.
3. healthcare: non-diagnostic purchasing, access, scheduling, equipment logistics, benefits/cost scenarios; identify boundaries.
4. pets: pet-care equipment, habitats, logistics, purchasing; do not invent biological predictions.
5. lego: LEGO/building toys, STEM kits, gears and mechanisms, learning purchases; evidence and rights.
6. electronics: maker electronics, Pi/Pico, sensing/control, computer/peripheral configuration; exclude generic home automation.
7. home_automation: household automation, networking, smart-home ecosystems and routines.
8. garden: irrigation, garden supplies, water, greenhouse layout/operations; avoid false plant-growth predictions.
9. home_space: furniture, storage, lighting/layout, renovation fit, physical household planning.
10. mobility: cycling, camping/outdoor equipment, vehicle cargo, EV/transport choices; avoid unsafe load guidance.
11. fabrication: 3D printing, CNC/maker tools, sewing/crafting/material yield; exclude LEGO and generic electronics.
12. business: small-business operations, software/service selection, capacity/cash/resource planning; exclude household finance.

## Updated priority: B2B expansion
The user explicitly asked for more business-focused agents and a separately ranked business category. Expand to 18 specialists / 180 raw ideas. The final report must contain an overall top ten and a separate B2B top ten, with the first-market recommendation prioritizing a plausible business customer/payer. The original consumer and retailer research remains useful; do not discard it. The shared balanced weights remain for comparability, with business-first weights used as an additional view. Do not mistake a business paying for a consumer shopping widget for a direct operational B2B use case; label the distinction.

13. erp: ERP/CRM/accounting/business-suite selection, workflows, migration, total cost; exclude broad household finance and carrier logistics.
14. logistics: shipping carriers (UPS/USPS/FedEx), parcel packing, fulfillment/3PL and reverse logistics; negotiated rates/access limits explicit.
15. marketing: advertising/package/channel purchase planning, budget pacing, break-even and experimentation; do not invent conversion/ROAS predictions.
16. cloud_it: cloud/hosting/API/infrastructure/network/security-service purchasing and resource cost/capacity; no fabricated vendor benchmarks.
17. manufacturing: procurement, inventory, replenishment, machine/capacity planning and supply-chain operations; exclude customer parcel-carrier selection.
18. workforce: staffing, shifts, workforce software/training and service capacity; no inference of protected traits or automated employment decisions.

For each B2B idea identify the operational buyer, budget owner, buying trigger, data a small customer can realistically supply, existing competing products, setup burden, and one first workflow. A generic spreadsheet replacement or a pretty graph is insufficient: explain how unstructured inputs and an interactive scenario resolve a consequential purchase or allocation decision.
