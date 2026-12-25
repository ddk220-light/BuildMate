# Pi/Pico research and retrieval spike

**Historical first pass.** On September 8 the user found these cards and conversations too shallow. The [expanded project research revision](../../research/raspberry-pi-rag/2026-09-08/README.md) supersedes this corpus for the next review and adds indexed source passages. The results below describe the original experiment, not a completed quality review.

Completed 2026-09-07. **Spike 2 is complete for the six-category research corpus and local retrieval demonstration.** See the [corpus index and repeat commands](../../research/raspberry-pi-rag/2026-09-07/README.md), [retrieval results](../../research/raspberry-pi-rag/2026-09-07/RETRIEVAL-DEMO.md), and [product roadmap](../retailer-advisor-roadmap.md).

## Outcome

- Researched 27 primary sources; saved 17 direct page-text snapshots and 10 partial web-research extracts with an explicit capture inventory.
- Authored 43 source-linked cards: 13 board facts, 6 trade-offs, 8 project references, 5 software notes, 6 extras/budget notes and 5 constraint notes.
- Associated all 47 existing catalog offers with 17 hardware families and selected variant attributes. SKU 2733's exact Pi 3 model remains a flagged candidate; the other 46 labels are explicit. Complete bundle contents and exhaustive typed specifications remain incomplete.
- Built a separate local Chroma collection with 43 real 768-dimensional Nomic embeddings through the installed Ollama service.
- Ran 16 development retrieval probes: 14 within the intended evidence coverage plus 2 known gaps. Top five retrieval found all labeled evidence groups for 10/14 supported probes and 25/30 groups overall.

The source/card contents were checked by the agent, not independently approved by a human expert. Retrieval success does not establish answer correctness. No answer-generation model, training, 200-conversation dataset, held-out test set, public API or deployment was run for this spike.

## Process actually used

1. Used the existing PC advisor's research-dossier, compact-note and local-vector-index approach as a reference.
2. Defined six categories and selected manufacturer/project-maintainer documentation.
3. Downloaded source text where available. Recorded nine HTTP 403 responses and saved readable web-research extracts for those sources; one additional source was captured through web research only.
4. Authored focused cards that separate documented facts from derived shopping guidance. Each has a stable ID, family applicability, source sections, check date and review status.
5. Matched retailer offer labels to technical families, preserving independent axes such as RAM, eMMC, wireless and header assembly.
6. Defined development questions and relevance groups before the first retrieval run. Indexed the evidence cards only.
7. Embedded with `nomic-embed-text:latest` using Nomic's document/query task prefixes, persisted in Chroma, and saved the model digest and input hashes.
8. Ran the first retrieval configuration and preserved both successes and misses. Did not tune the corpus or relevance labels to make this run pass.

## What the misses teach us

Questions about several requirements at once can retrieve the main compatibility fact but omit a needed checklist. The Home Assistant-on-Pico probe found the rejection rule but missed setup details. The Pico comparison probe found firmware guidance but omitted one generation's specification card. Broad questions also pull loosely related passages.

Before using the corpus for final advice, the conversational baseline should test how required decision rules and multiple evidence needs are supplied. Potential follow-up experiments are decomposing a question into its requirements or supplying a small fixed set of core selection rules. These are next-step decisions, not implemented retrieval changes.

Exact battery endurance and live California pickup/complete-kit pricing remain unanswerable from the collected evidence. Search still returns nearest passages for those questions, so an advisor's uncertainty behavior needs a separate test.

## Reproducibility and generalization

Replay, local index construction and development probes are scripted. Source discovery, semantic extraction, relevance labels and offer mapping were manual. Some source captures require the web research tool rather than the download script.

Reusable output boundaries are now concrete: source records; evidence cards with separate facts/guidance; offer-to-family associations; index manifest; and retrieval results linked to required evidence. These can carry a different retailer/category later. Domain taxonomies and decision questions must be researched anew.

Deferred product work stays in roadmap items G4–G6. Keep the next spike small: draft/review 20–30 conversations and test the existing untuned local model with RAG before expanding the training set. The planned 40 held-out scenarios must remain separate from development.
