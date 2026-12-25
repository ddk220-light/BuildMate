# Pi/Pico development dialogue batch 1

Created September 7, 2026. **25 synthetic development conversations: 150 messages and 75 authored assistant reference responses.** Start with the [readable review document](REVIEW.md).

These are draft examples of the behavior we want, authored against the existing catalog and research cards. They have not been independently reviewed by a human, answered by the local model, used for training or inserted into RAG. The earlier retrieval results apply to the separate 16-question probe, not these conversations.

## What the batch covers

Every conversation has three user/assistant exchanges. Across the batch, the intended final response is a recommendation or reuse suggestion in **14** cases, a scoped no-match in **4**, and a request for necessary information/evidence in **7**. The latter deliberately remain unresolved: the advisor should not invent a purchase decision when it lacks firmware, benchmark, power or live-store information.

The authored references link all **43 evidence cards** across the six research categories, and **25 retailer offers**. This is reference coverage, not measured retrieval success. The cases span 20 scenario families, including Home Assistant, Pi-hole, NAS, weather displays, lighting, cameras, robotics, keyboard computers, compact Linux projects and Compute Modules.

| Behavior | Examples |
|---|---|
| Ask a useful first question and remember the answer | DEV01 beginner project; DEV10 compactness and willingness to wait |
| Prefer an adequate or already-owned board | DEV05 Pi-hole; DEV06 NAS; DEV13 camera capture |
| Match exact variants | DEV02 fitted wireless headers; DEV09 CM4 RAM/eMMC/Wi-Fi; DEV24 SRAM versus flash |
| Respect hard constraints | DEV03 5 GHz-only Pico; DEV18 total budget; DEV22 processor architecture |
| Change direction when requirements change | DEV14 sensor robot becomes Linux vision |
| Explain the limits of evidence | DEV15 streaming; DEV16 battery; DEV17 pickup; DEV19 bundle identity; DEV20 charger |

These are deliberately selected development cases, not a sample of customer traffic. All are three exchanges long; longer interactions, varied user styles and independent evaluation scenarios remain future work. A reference recommendation can be conditional: for example, DEV10 selects a technically suitable board while explicitly retaining its saved out-of-stock status.

## Files and provenance

| File | Purpose |
|---|---|
| [conversations.json](conversations.json) | Authoritative editable dataset, shared rubric, per-dialogue constraints/review records, and per-turn reference answers and criteria |
| [REVIEW.md](REVIEW.md) | All dialogues with source links, intended actions, review requirements and evidence gaps |
| [conversations.jsonl](conversations.jsonl) | One development conversation per line; generated export |
| [turn-cases.jsonl](turn-cases.jsonl) | 75 future replay cases; preceding history in `input_messages`, target answer/labels separately in `reference`, `actual_response` still null |
| [catalog-context.json](catalog-context.json) | Referenced offers copied from the saved snapshot, including original timestamps and separate variant mappings |
| [verification.json](verification.json) | Structural check results, coverage counts and SHA-256 fingerprints of the four input artifacts |
| [prepare_dataset.py](prepare_dataset.py) | Local check and export script; no model, network or training calls |

Input evidence: [catalog](../../raspberry-pi-spike/2026-09-07/catalog-normalized.json), [research cards](../../raspberry-pi-rag/2026-09-07/corpus.json), [source registry](../../raspberry-pi-rag/2026-09-07/sources.json) and [offer mappings](../../raspberry-pi-rag/2026-09-07/offer-mappings.json). Technical facts come from those cards; selection judgments are authored guidance. Price and stock claims use the dated catalog. User claims such as already-tested firmware remain attributed to the synthetic user.

No API stock refresh occurred. Unresolved negative stock codes remain unknown. The tentative exact-model mapping for SKU 2733 is never selected as confirmed. Accessories and complete kit contents remain incompletely covered.

## Review and repeat

1. Read the conversations and their linked evidence. Check whether each question could change the choice and whether later responses retain earlier constraints.
2. Correct `conversations.json`, including the reference criteria if an alternative response is valid. Keep uncertain claims conditional or record the evidence needed to resolve them.
3. A human reviewer records `review.status`, `reviewer`, `reviewed_at` and notes. Current status is `human_review_pending` on every conversation; structural validation alone never promotes it to reviewed.
4. Regenerate the exports from PowerShell:

```powershell
& 'D:\AI\pc-build-advisor\.venv\Scripts\python.exe' -B 'D:\AI\BuildMate\research\raspberry-pi-conversations\2026-09-07\prepare_dataset.py'
```

The script uses only Python's standard library, works from any current directory, and rewrites this directory's derived exports. It checks unique IDs, turn order, evidence/SKU references, confirmed selection identities, all six categories and replay history boundaries. It does not evaluate the truth of every sentence or score a model.

## How to use these in the next local-model spike

Each replay case keeps the target reference answer separate from the preceding input messages. This follows the useful distinction between multi-turn inputs, references and observed responses described in [Ragas evaluation samples](https://docs.ragas.io/en/stable/concepts/components/eval_sample/); no Ragas dependency was installed.

For the next baseline, retrieve from the real conversation history and look up the saved offers, then ask the untuned local model to clarify, recommend or report a scoped no-match. Save the actual retrieved evidence, actual response and timing separately. **Do not pass `reference`, `must_cover`, expected card IDs or final future constraints to the answer model.** These are review labels, not information the customer gave it.

The exported later-turn cases include earlier *reference* assistant answers. This allows controlled turn-by-turn checking, but cannot measure how an entire conversation unfolds when the model makes an earlier mistake. A separate interactive replay using the model's own prior answers is needed for that. Neither kind of replay was run in this step.

Compare against five rubric dimensions: clarification/continuity, technical grounding, offer/constraint fit, uncertainty/freshness and usefulness. Score each 0–2 and flag critical errors separately. Accept supported equivalent answers; do not require exact reference wording. If evidence retrieval fails, distinguish that from an unsupported claim made despite good evidence.

These 25 cases are development material already seen during construction. The later ~200 training/development target requires review and expansion. The separate planned 40 held-out scenarios should be authored independently, split by scenario rather than paraphrase, frozen before tuning and excluded from both training and RAG.

## Product generalization checkpoint

The reusable part demonstrated here is a record linking **conversation history → desired action → supported reference answer → evidence and offers → review criteria**. A different retailer or category can retain that record, provenance and review workflow.

Pi-specific parts are the project choices, runtime distinction, RAM/storage/header/network constraints and hardware judgments. Best Buy laptops would replace those with laptop workloads, operating-system/software compatibility, portability, battery evidence, display needs and exact configurations. Its prices and availability would still come from dated retailer offers rather than model memory.

This batch was authored manually. Automatic scenario generation, model-assisted review and a generic conversation framework are return items after the full spike. The next concrete step is human review followed by an untuned local-model baseline, as tracked in the [roadmap](../../../docs/retailer-advisor-roadmap.md).
