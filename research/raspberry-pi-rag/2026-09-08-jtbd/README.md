# Buying jobs → conversations → source RAG

Completed September 9, 2026. The directory name records when this spike began. This is a local development corpus for choosing one Raspberry Pi or Pico from Adafruit.

- **Nine buying jobs:** three each for Robin, Alex and Morgan.
- **Nine conversation groups / 18 variants:** one basic opener per job, one optional question, answered and skipped histories, three explained choices and an explicit user pick.
- **54 option presentations:** exact Adafruit SKUs, technical differences, reasons, tradeoffs, growth examples and dated price/stock.
- **11 evidence cards / 10 technical sources:** five complete HTML text captures and five focused factual-note entries.
- **52,309 captured words; 25,696 selected words; 204 retrieval chunks in 191 parent sections.** Counts include table labels added during extraction.

Open [Review Studio](https://dragonstar.tail82a190.ts.net:8444/). Jobs to Be Done explains the buying motivations and current alternatives. Conversations starts with JT01-A; filter by persona/job/branch or use **View skipped/answered version** to compare a pair. Source evidence is under Research → Sources → Evidence. Save edits and accept or request changes as usual; Submit review remains a local submission to process later.

All 203 existing review records were preserved, including 47 catalog acceptances and 25 older conversation drafts. Studio now contains 43 conversation records, 56 cards and 96 sources. The new work remains pending human acceptance.

## What is saved

| File / folder | Purpose |
| --- | --- |
| question-plan.json | Openers, clarification decisions, persona/job IDs and synthetic user context |
| dialogue-design.json | Authored rationale for each of the two three-option lists |
| conversations.json / CONVERSATIONS.md | Structured dialogues and a readable export |
| question-research-searches.json | Actual question-specific web research results |
| question-evidence.json | Question → card → source and catalog SKU trace |
| drafts/ and SELF-REVIEW.md | Initial drafts and the improvements made during self-review |
| source-plan.json / sources.json | Capture selection, attribution, dates and coverage limits |
| capture-cache/ | Original HTML bytes, cleaned text, heading sections and hashes |
| knowledge/ | Six-category research guide with source-section links |
| chunks.json / parent-sections.json | Search passages and surrounding source context |
| chroma/ and index-manifest.json | Persistent local vector database and reproducibility metadata |
| retrieval-demo.json / RETRIEVAL-DEMO.md | Actual retrieval results from all 18 user histories |
| RETRIEVAL-REVIEW.md | Observed retrieval strengths, misses and next evaluation work |
| review-import.json | Local import counts, preserved records and backup location |

## Architecture

```mermaid
flowchart LR
  P[Personas] --> J[Buying jobs]
  J --> Q[Openers and optional question]
  Q --> C[Answered and skipped reference conversations]
  S[Manufacturer and retailer sources] --> E[Raw capture, attribution and cleaned sections]
  E --> R[Source-only local RAG]
  E --> K[Research cards and claim links]
  K --> C
  A[Dated Adafruit catalog and verified identity] --> C
  C --> H[Human review in Studio]
  R --> B[Future answer-model baseline]
  H --> B
  B --> T[Future local training and evaluation]
```

Prices, stock and exact retailer variants remain a structured catalog input. They are not embedded as durable technical knowledge. The vector index excludes conversation text, expected answers, option judgments, persona/job descriptions and evaluation labels. Factual paraphrase entries carry a distinct coverage label. No answer model or training was run.

## Collection and retrieval limits

Complete text was collected from five public Raspberry Pi/MicroPython reference pages. Images, schematics and linked PDFs are not included as interpreted evidence. The full Raspberry Pi MicroPython page returned 403; its failed attempt is saved, and only 66 words of factual notes were retained for that entry. Four additional pages contribute focused notes covering the claims used in these dialogues. See [source attribution and licenses](LICENSES.md).

Raw hardware tables initially lost model-to-spec context. The extraction now preserves labeled table rows; the actual Pi 3 B and A+ row checks are saved. Full captures are retained, while topic filters exclude unrelated manual sections from retrieval.

The existing local Nomic embedding model and Chroma produced real results for all 18 branches. WipperSnapper, wireless variants and fitted headers appear in relevant results. Memory questions can confuse RAM with boot storage, and replacement queries can miss the exact firmware page. This is a working retrieval baseline with recorded gaps, not evidence that every reference answer can already be generated reliably.

## Reproduce locally

Use the existing Node runtime and D:/AI/pc-build-advisor/.venv Python environment. No new package was installed. The collection scripts use the earlier spike's extraction and embedding helpers.

```powershell
& 'D:\AI\pc-build-advisor\.venv\Scripts\python.exe' research/raspberry-pi-rag/2026-09-08-jtbd/collect-evidence.py
& 'D:\AI\pc-build-advisor\.venv\Scripts\python.exe' research/raspberry-pi-rag/2026-09-08-jtbd/prepare-text.py
& 'C:\Users\ddk22\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' research/raspberry-pi-rag/2026-09-08-jtbd/author-conversations.mjs
& 'D:\AI\pc-build-advisor\.venv\Scripts\python.exe' research/raspberry-pi-rag/2026-09-08-jtbd/rag.py build
& 'D:\AI\pc-build-advisor\.venv\Scripts\python.exe' research/raspberry-pi-rag/2026-09-08-jtbd/rag.py demo
```

Collection reuses saved captures. Building rewrites only this spike's named local index. author-conversations.mjs reproduces the already self-reviewed design; self-review.py records the one-time editorial changes and retains first drafts. The Studio importer is an append-only, one-time import and refuses existing IDs. Human Studio edits are stored separately and are never overwritten by regeneration.

## Generalization checkpoint and next step

The reusable sequence is job → question → useful clarification → constrained choices → claim evidence → review → source retrieval. A Best Buy laptop spike would reuse that structure while replacing retailer identifiers, catalog attributes, technical sources and buying constraints. Table-aware extraction and explicit partial-coverage labels are reusable lessons; a configurable connector pipeline and local-model-assisted drafting remain backlog items.

Review these pairs before expanding the set. Keep both branches of each opener together when creating a training/evaluation split. Add independent held-out jobs and wording, direct answers when no clarification is needed, and revised shortlists after users reject the options. Then run a baseline answer model with both structured catalog access and retrieval, score constraint fidelity, citations and user choice, and only then decide what local training should change.

Verification: TypeScript/Vite build and 19 existing tests passed; the importer validated all 54 offers against the catalog and found no structural reference issues. Browser checks confirmed paired navigation, editable choices, product links and full saved source text. No human acceptance was recorded during verification.
