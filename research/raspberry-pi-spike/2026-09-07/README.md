# Raspberry Pi selection spike

This snapshot and design live in the current BuildMate workspace. The existing local training project at `D:/AI/pc-build-advisor` was inspected, not modified.

## Start here

- [Product roadmap](../../../docs/retailer-advisor-roadmap.md): spike status, current architecture and deferred generalization work.
- [Catalog spike report](../../../docs/spikes/catalog-ingestion.md): completed steps, exact cleanup boundaries and the repeat process.
- [Readable catalog](CATALOG.md): product index, API prices and availability, complete descriptions and remaining public fields.
- [Full JSON export](adafruit-raspberry-pi-full.json): source records and provenance, suitable for programmatic inspection.
- [Normalized offers](catalog-normalized.json): a proposed import format; technical specifications and variant mappings are deliberately marked unfinished.
- [Architecture and model choice](ARCHITECTURE.md): updated diagram including local training, RAG design, conversational output, first experiment and model alternatives.
- [Reference source registry](reference-sources.json): official documents to ingest next, grouped by product family.
- [Export verification](verification.json): counts, description coverage and field names observed across responses.

## Data boundaries

The reviewed selection has 47 listings: 25 Linux-computer/Compute Module variants, 9 Pico variants and 13 Pi-containing bundles. The public catalog discovery includes both manufacturer-name and product-name matches. `selection.json` records the IDs chosen after reviewing those matches. All selected entries were not marked discontinued in that discovery snapshot. That does not mean all are in stock.

Bare accessories, carrier boards without a Compute Module, and discontinued products are not recommendation candidates in this export. `candidate-listings.json` preserves the discovery subset so this choice can be checked. Pico boards are included; other vendors' RP2040/RP2350 boards are outside the initial scope.

Every detail response is preserved under `raw-products/` and in the aggregate JSON, including original HTML descriptions and every field returned without reseller credentials. Image links are retained as data, with no images downloaded or embedded. Negative stock codes are retained as unresolved, not interpreted as quantities or confirmed availability. Prices and stock can change between the list request and individual detail requests; the export records both snapshots.

## What exists and what comes next

The catalog export and proposed architecture exist. The model is not trained, the RAG source registry is not yet an embedded database, and no online service was deployed.

The proposed next stage is to map offers to canonical Pi/Pico variants, collect the relevant official reference sections with attribution, prepare reviewed conversational examples, evaluate the untuned Qwen3-4B-Instruct-2507 with the same RAG evidence, then train and compare a fresh Raspberry Pi LoRA locally. The training run should learn to ask useful questions and use supplied facts, not memorize current prices or stock.

## Collection tools

`export-details.ps1` uses the reviewed selection and the saved discovery snapshot. It waits 13 seconds between public detail requests, below Adafruit's documented maximum of 5 requests per minute. Existing per-product files are reused to resume this snapshot; rerunning it is not a fresh catalog update.

`summarize-export.ps1` renders the completed export and checks the reviewed 47-ID selection. The data-use rules are linked in the architecture document; the files are a research snapshot, not a declaration of unrestricted rights to republish or train on all source text.
