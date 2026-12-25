# Pi/Pico research corpus and retrieval spike

> Execution: inline in the current task, following the user's approved six-category design. This is a research spike; use proportionate smoke verification as requested by the project instructions.

**Goal:** Create a source-linked six-category corpus and demonstrate local retrieval against realistic board-selection questions.

**Architecture:** Keep the 2026-09-07 retailer snapshot separate from technical evidence. Author compact evidence cards from manufacturer and project-maintainer sources, map catalog offers to board families, embed the cards locally, and query an isolated Chroma collection. Demo questions and relevance expectations stay outside the index.

**Tech stack:** Existing `D:/AI/pc-build-advisor/.venv/Scripts/python.exe`, Python standard library, existing Chroma installation, and existing local Ollama embedding model. No training or public serving is required.

**Spec:** The user approved the six categories and a small retrieval demonstration on 2026-09-07, following the discussion recorded in this task. See [product roadmap](../../retailer-advisor-roadmap.md).

## Constraints

- Work inside `research/raspberry-pi-rag/2026-09-07/` and update the roadmap/spike documentation.
- Include Linux computers, Compute Modules, keyboard computers, and Pico microcontrollers from the existing catalog scope.
- Preserve evidence links and dates, distinguish source facts from derived advice, and label remaining uncertainty.
- Do not treat retailer snapshot prices as current checkout prices.
- Do not train, create the full 200-conversation set, modify the other repository, or deploy.
- Run a proportionate corpus check and retrieval smoke demonstration; defer framework/generalization work.

## Files

- `research/raspberry-pi-rag/2026-09-07/sources.json`: researched source registry.
- `source-snapshots/`: fetched page text and response metadata for reproducibility.
- `corpus.json`: source-linked evidence cards across six categories.
- `knowledge/*.md`: readable views of those same cards.
- `offer-mappings.json`: reviewed family/variant associations for the 47 catalog offers; bundle caveats retained.
- `demo-questions.json`: development questions with relevant evidence groups, including known gaps; never embedded.
- `rag_spike.py`: snapshot fetching, index construction, querying, and smoke report generation.
- `chroma/`, `embeddings.json`, `retrieval-demo.json`, `RETRIEVAL-DEMO.md`: generated retrieval artifacts.
- `README.md`, `docs/spikes/pi-rag.md`, and roadmap: results, process, gaps, and generalization review.

## Steps

- [x] Research primary sources for board facts, trade-offs, projects, software compatibility, extras/total cost, and unsuitable choices.
- [x] Preserve source snapshots and author evidence cards with IDs, applicable families, source sections, facts, and derived guidance.
- [x] Associate all 47 retailer offers with technical families; keep uncertain bundle contents explicit.
- [x] Define development retrieval questions and required evidence groups before the first retrieval run.
- [x] Build the local collection from evidence cards only, using the same embedding model and task prefixes for ingestion and queries.
- [x] Query the collection, save ranked passages and citations, measure development evidence coverage, and review misses without hiding them.
- [x] Document observed results, limitations, repeat commands, and the reusable elements to discuss after this spike.

## Verification

The smoke run must verify unique card/source/offer IDs, six nonempty categories, source references that resolve to the registry, all 47 snapshot offers accounted for, successful source retrieval metadata, embedding/card counts, and a real query against the persisted collection. The demo report must expose both full and partial evidence retrieval and distinguish unsupported questions from retrieval misses. This is a development probe, not a held-out golden evaluation or answer-quality benchmark.
