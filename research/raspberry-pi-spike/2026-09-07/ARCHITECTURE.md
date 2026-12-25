# Raspberry Pi advisor: data and design spike

Prepared 2026-09-07. Scope: help a customer pick the appropriate Raspberry Pi or Pico for a project, using Adafruit offers. Include useful clarification turns. This is a proposed design, not an implemented advisor or a trained model.

Track implementation status and spike reviews in the [product roadmap](../../../docs/retailer-advisor-roadmap.md). Catalog collection/basic normalization is the first completed spike; reproducible ingestion and local-model-assisted preparation are recorded for later, after the end-to-end spike.

## Deliverables and scope

- `adafruit-raspberry-pi-full.json`: all public detail-API fields for the selected products, plus original listing data and retrieval metadata.
- `raw-products/<id>.json`: one independently timestamped record per API request.
- `CATALOG.md`: readable product index and descriptions, generated from the export.
- `catalog-normalized.json`: lightweight offer records for the next ingestion step; raw responses remain authoritative for what the API actually returned.
- `candidate-listings.json` and `selection.json`: discovery and selection audit, including accessories and discontinued candidates that are not part of the final selection.
- `reference-sources.json`: proposed official-document source map. A source registry is not yet an embedded RAG database.
- This document: proposed conversation, RAG, training, evaluation, and serving architecture.

Selection includes the listed Raspberry Pi Linux computers, keyboard computers, Compute Modules, official Pico boards, and Pi-containing bundles. The user explicitly included Pico microcontrollers. Accessories sold alone and other vendors' RP2040/RP2350 development boards are outside this first selector. Products not flagged discontinued remain in the export even if stock is zero or unclear. A currently listed product is not necessarily purchasable right now.

## Architecture

```mermaid
flowchart TD
    API[Adafruit product API] --> OFFERS[Timestamped offers: SKU, price, stock, bundle contents]
    OFFERS --> MAP[Map offered variants to official Raspberry Pi documents]
    DOCS[Official specifications and project documentation] --> MAP
    MAP --> KNOW[Verified variant facts and source-tagged reference chunks]
    OFFERS --> DATA[Catalog-aware project dialogues with reviewed answers]
    KNOW --> DATA
    DATA --> TRAIN[Local RTX 5090: LoRA training in WSL2]
    TRAIN --> EVAL[Compare base plus RAG with fine-tuned plus RAG]
    EVAL --> MODEL[Selected model export and inference API]
    USER[Customer project and previous answers] --> ADV[Advisor: requirements and candidate retrieval]
    OFFERS --> ADV
    KNOW --> ADV
    ADV --> MODEL
    MODEL --> CHECK[Check selected SKU, facts, price and requirements]
    OFFERS --> CHECK
    CHECK --> ANSWER[Clarification question or product recommendation]
    ANSWER --> USER
```

There are two consumers of the same catalog and reference evidence. The training pipeline uses snapshots to construct realistic dialogues. The live advisor uses refreshed offers and retrieved documentation. A stock or price update changes retrieval immediately; it does not require a new model training run.

Train locally and serve locally during development. The public pilot can later keep BuildMate on Railway and call a separate advisor/inference service hosting our model. No production change is part of this spike.

## Three kinds of data

### 1. Retailer offers: changing facts

Keep `retailer`, `sku_id`, name, retailer part-number field, URL, price, optional sale price, currency, raw stock, normalized availability, quantity if explicitly provided, lifecycle flags, retrieved time, product kind, and included variant IDs.

An Adafruit ID is an offer identifier; a board family/model is a separate identity. A Pi 5 8GB board, that board inside a kit, and a header-fitted board should not be collapsed into an interchangeable SKU. For bundles, record included parts before comparing their prices to bare boards.

The export preserves stock text and undocumented negative codes. Only an explicit positive quantity or `in stock` means confirmed in stock in our derived view. Zero means zero reported stock. A negative code remains unresolved; it must not become an invented inventory count or a confirmed availability claim. Price is the API snapshot, not a checkout guarantee.

### 2. Variant facts and reference documents: slower-changing evidence

Keep a typed `variant` record: family, revision, device class (`sbc`, `keyboard`, `compute_module`, `microcontroller`), RAM, processor, onboard flash/eMMC, storage options, Wi-Fi/Bluetooth, header status, USB/Ethernet/display/camera interfaces, physical size, power, cooling and carrier requirements. Every extracted fact needs its source URL/section and date; absent facts stay null.

Use the manufacturer documentation for technical claims, and Adafruit for its actual offers and kit contents. API descriptions can contain stale phrases such as 'newest Raspberry Pi'; do not promote those into facts. Neither a product title nor a retailer HTML description establishes complete technical coverage.

For each RAG chunk retain: `chunk_id`, publisher, URL, title, section, related variant IDs, topic, text, retrieved date, document revision if available, and license notice. Split at useful headings (power, memory, wireless, interfaces) and retrieve evidence for shortlisted families. Start with roughly 3–5 short passages per turn, then measure sufficiency; no need to index unrelated electronics documentation.

Current product identities drive reference discovery. When the offer import introduces a new variant, match it to the official source registry, extract supported facts, and review the mapping. Reference discovery is an ingestion step, not arbitrary web browsing performed by the small model on every customer turn.

Add project requirements from official software documentation only as relevant scenarios are introduced: supported architecture/OS, minimum memory and required interfaces. Exact performance or battery-life claims require suitable measured evidence. Do not infer 'supports N users/containers/cameras' solely from RAM.

### 3. Training dialogues: behavior

Fine-tuning teaches useful questions, evidence use, tradeoffs and output structure. It should not teach today's prices or stock from memory. A training example contains full conversation history, extracted requirements, supplied candidate offers, supplied reference chunks, the expected assistant response, scenario ID and reviewer status.

Use author-written or permitted factual scenarios, catalog-aware examples where reuse permits, and explicit per-source attribution. Adafruit's public API access is not a blanket training license. Preserve its data-use terms separately; source documentation and product PDFs also have different notices. Dataset source eligibility should be settled before adding retained retailer text to a training corpus.

## Conversation contract

The first question distinguishes a Linux computer from a microcontroller only when the project description leaves that uncertain. Other useful questions concern required software, budget and whether it covers extras, physical size, connectivity, headers/soldering, and existing hardware. Ask one question when its answer could change the choice; do not require a fixed questionnaire or invent a budget.

Proposed output fields:

```json
{
  "action": "clarify | recommend | no_match",
  "question": null,
  "requirements": {
    "project": "...",
    "linux_required": null,
    "software": [],
    "budget_usd": null,
    "budget_scope": null,
    "wireless_required": null,
    "ethernet_required": null,
    "soldering_ok": null,
    "owned_hardware": []
  },
  "recommendation": null,
  "alternative": null,
  "required_extras": [],
  "source_ids": []
}
```

This is a field sketch, not an executable JSON Schema. A recommendation contains an allowed SKU ID, variant ID, short reasons and evidence IDs. An alternative is optional and should express a meaningful tradeoff. The backend fills displayed names/prices/links from the selected offer rather than accepting generated prices. A no-match answer explains the unmet requirement without inventing a product.

Examples for dataset design (not actual stock-checked recommendations):

- 'I want a garden monitor.' Ask whether it just reads sensors or needs Linux/camera/server software.
- 'Run Linux on a Pico.' Explain the device-class mismatch and consider supported Linux boards from the candidate set.
- 'Small Wi-Fi Linux project.' Check software, memory and interface needs before selecting a Zero versus a full-size Pi.
- 'A desktop for lots of browser tabs.' Ask about budget and an integrated keyboard if those affect the choice.
- 'Put it on our own PCB.' Clarify carrier compatibility, memory, wireless and eMMC before selecting a Compute Module.
- 'I own this case and power supply.' Use sourced compatibility facts before choosing a newer board.

## First local training experiment

1. Normalize the exported offers and map variants to the small official reference set.
2. Build a baseline with the untuned model using those same candidates and references.
3. Author and review about 200 short dialogues, mixing immediate answers, useful follow-ups and no-match cases. This is a starting experiment size, not a claim of sufficiency.
4. Reserve 40 independent project scenarios before training; split whole scenarios, not near-duplicate paraphrases. Include changed prices/stock and held-out variants to check evidence use rather than SKU memorization.
5. Train a fresh Raspberry Pi LoRA from the selected base model on the RTX 5090. Do not continue the PC-build adapter: its task and output structure differ.
6. Compare base+RAG and fine-tuned+RAG using identical evidence. Measure correct device family/variant, justified clarification, valid selected SKU, supported claims, required-extras accuracy, response time and generated tokens.
7. Keep the fine-tune only if it improves the held-out task. Export adapter and merged model; measure quantized serving quality separately.

Suggested initial settings are inherited from the working local stack: WSL2, Unsloth, rank-16 QLoRA, response-only loss, at most 8K sequence length, and a small batch sized to observed VRAM. Choose epoch count/checkpoint using held-out performance. No unmeasured runtime, token cost, or quality guarantee is implied.

## Model recommendation

**First: `Qwen/Qwen3-4B-Instruct-2507`.** A 4B nonthinking checkpoint under Apache-2.0, already used by this machine's grounded-picks workflow. It is a practical first choice for short clarification turns and structured selections; it has not yet been evaluated on this Raspberry Pi task. Its maximum supported context is unnecessary here; begin with the existing compact 8K workflow.

**Challenger if the first model has a quality gap: `Qwen/Qwen3.5-4B`, with thinking disabled.** Its training path differs: current Unsloth guidance recommends BF16 LoRA rather than 4-bit QLoRA for Qwen3.5 and requires Transformers v5. Do not silently replace the base-model name in the existing script.

**Optional smaller comparison: `HuggingFaceTB/SmolLM3-3B`, with reasoning disabled.** A smaller parameter count does not establish lower end-to-end latency or better value; compare only if runtime resource reduction becomes material.

The RTX 5090 has 32GB VRAM according to NVIDIA. Small-model LoRA is a plausible fit; actual memory consumption depends on sequence length, batch and runtime. Training has not been launched for this spike.

## Existing implementation to reuse

The separate `D:/AI/pc-build-advisor` project already provides catalog loading, per-vertical Chroma collections, local Ollama and OpenAI-compatible backends, constrained SKU choices, training and exports.

Narrow changes for this selector are conversation/history support, the single-product `clarify/recommend/no_match` response contract, typed capability filters, variant-to-offer mapping, and preserving source IDs through retrieval. Do not inherit the PC pipeline's percentage budget allocations or minimum-one-pick assumption for clarification turns. `train/finetune.py` defaults to a Llama checkpoint unless overridden; the Qwen base must be selected explicitly.

Relevant files: `config.py`, `catalog.py`, `serve/app.py`, `serve/rag.py`, `schema.py`, `train/finetune.py`, `train/gen_teacher.py`, and `train/README.md` in that project. They were inspected read-only.

## Serving after the local experiment

Use Ollama/GGUF locally. Preserve adapter and merged Hugging Face model formats for a future vLLM endpoint. For an online pilot, BuildMate's backend can call an advisor service that retrieves evidence, invokes our model and checks the result. Switching a Gemini URL/key alone cannot provide this workflow or translate Gemini's payload format.

A custom Runpod vLLM worker is a candidate for serving the exact trained model. Cold-start time, minimum GPU allocation, response length and traffic determine cost; benchmark before selecting a host. Current Fireworks/Together documentation does not establish cheap shared token-priced hosting for this exact custom adapter, so do not use the old local hosting document's price assumptions as a commitment. A hosted endpoint still needs its own access credential even after Gemini calls are removed.

## Sources checked

- Adafruit public API fields and rules: https://www.adafruit.com/products_api
- Raspberry Pi hardware: https://www.raspberrypi.com/documentation/computers/raspberry-pi.html
- Keyboard computers: https://www.raspberrypi.com/documentation/computers/keyboard-computers.html
- Compute Modules: https://www.raspberrypi.com/documentation/computers/compute-module.html
- Pico series: https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html
- Documentation notices: https://www.raspberrypi.com/documentation/
- Product-document licensing: https://www.raspberrypi.com/licensing/
- RAG paper: https://arxiv.org/abs/2005.11401
- First model: https://huggingface.co/Qwen/Qwen3-4B-Instruct-2507
- Challenger: https://huggingface.co/Qwen/Qwen3.5-4B
- Smaller comparison: https://huggingface.co/HuggingFaceTB/SmolLM3-3B
- Qwen3.5 training requirements: https://unsloth.ai/docs/models/qwen3.5/fine-tune
- GPU specifications: https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5090/
- Runpod: https://docs.runpod.io/serverless/vllm/get-started
- Fireworks custom adapters: https://docs.fireworks.ai/fine-tuning/deploying-loras
- Together adapters: https://docs.together.ai/docs/dedicated-endpoints/v1/adapter

These are design references; no training examples, model weights, or retailer data have been uploaded to a model host.
