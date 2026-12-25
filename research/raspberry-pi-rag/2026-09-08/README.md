# Pi/Pico project research — revision 2

September 8, 2026. This revision responds to the user's review that the first cards and conversations were too shallow. The original dated inputs remain unchanged. Open the revised content in [Review Studio on Tailnet](https://dragonstar.tail82a190.ts.net:8444/).

## What changed

| Item | First pass | This revision |
|---|---:|---:|
| Research cards | 43 | 44, including irrigation |
| Card prose, guidance and limitations | 2,151 words | 11,190 words |
| Source records used by research | 27 | 59 distinct URLs |
| Development conversations | 25 | Same 25 IDs, rewritten |
| Conversation content | 4,647 words | 15,635 words |
| Indexed documents | 43 cards | 811 source passages + 53 card passages |
| Selected source text indexed | None beyond card summaries | 81,203 words before overlap |

The six categories remain board facts, trade-offs, reference projects, software compatibility, extras/total cost, and constraints. Project cards now cover Home Assistant, Pi-hole, NAS, media playback, weather displays, first LED/stair lighting, robotics, cameras and irrigation. Dialogues have three exchanges and 522–729 words each. Counts describe depth and coverage, not an independent quality score.

All **47 accepted catalog records are preserved exactly**, including revisions and acceptance metadata. New research and conversations remain human-review pending. Studio retains the original 27 source versions for catalog provenance alongside 59 new versions, so its Sources collection contains 86 records.

## Scenario first, evidence next

Start with a concrete project and questions that change the buying decision. Research the evidence needed for those decisions before drafting the reference response. Distinguish a published minimum, a tutorial configuration, an advisor's headroom recommendation and a fictional user's scenario measurement.

```mermaid
flowchart TD
    SC[Specific project and constraints] --> Q[Questions that change the choice]
    Q --> DOCS[Manufacturer and project documentation]
    DOCS --> RAW[Original response, text, headings, dates and hashes]
    RAW --> SECTIONS[Selected source sections and full parents]
    SECTIONS --> CARDS[Facts, trade-offs, parts and limitations]
    CARDS --> DRAFT[Detailed reference conversation]
    CATALOG[Accepted retailer offer snapshot] --> DRAFT
    SECTIONS --> INDEX[Local source and card vector index]
    CARDS --> INDEX
    INDEX --> PROBE[Retrieve evidence and follow source links]
    DRAFT --> REVIEW[Human review in Review Studio]
    RAW --> REVIEW
    CARDS --> REVIEW
    REVIEW --> NEXT[Reviewed subset, then base model plus RAG evaluation]
```

Reference answers, conversations, evaluation labels and retailer prices/stock are excluded from the index. Offers remain a separate input. Another model can retrieve the evidence without being handed the reference answer being evaluated.

## Review these examples first

- **DEV04 / P01, Home Assistant:** lighting and door history, existing devices, radio protocols, OS versus Container, RAM, storage retention and a separate Zigbee coordinator.
- **DEV05 / P02, Pi-hole:** an owned Pi, documented memory requirements, stable addressing, router/client DNS configuration and domain-filtering limits.
- **DEV06 / P03, NAS:** two photographers, a powered USB disk, stable mounting, Samba users/shares, Ethernet and why the tutorial's 8 GB example is not a minimum.
- **DEV01 / P06, first LED:** onboard blink, external LED/resistor, headers/cable and a learning budget, followed by sensors and a separately powered strip.
- **DEV16 / P09, irrigation:** a covered-balcony planter, relative soil calibration, CircuitPython, a 12 V pump, driver/supply checks, timed dosing, soak time and manual off. Pump startup current remains unknown.
- **DEV24 / F13, memory:** framebuffer arithmetic, writable SRAM versus flash, firmware overhead and scenario-supplied peak memory. More capacity does not prove faster refresh.

The [scenario evidence map](SCENARIO-EVIDENCE-MAP.md) links all 25 scenarios to their cards, sources, SKUs and gaps. Expanded prose is also available in [six category documents](knowledge/).

## Captures and retrieval

`sources.json` records publisher URLs, consulted sections, check dates, capture paths and source-ID aliases. Capture directories preserve original responses, readable text, heading sections and metadata with hashes and actual capture times. These are text captures, not complete rendered website archives. Source notices remain in the raw responses; no blanket redistribution or model-training licence is asserted.

Five refreshes returned HTTP 403, so their September 7 captures were retained with original dates: CM4, Pi 4, Zero 2 W, Pi 1 B+ and Active Cooler. Weather README/configuration captures cover those selected documents, not the entire repository. The Pi 3 A+ PDF is extracted by page; its dimension drawing was visually inspected. The [verification report](verification.json) records these limits.

The capture script requests an explicitly researched list; it does not crawl sites or recursively follow links. The index selects relevant sections of long manuals and excludes navigation and comment material from retrieval. Chunks carry source/card IDs, titles, headings, URLs, capture dates and parent IDs. Complete selected parents are in `parent-sections.json`. Long text splits at roughly 320 words; a paragraph exceeding that size uses 40-word overlap.

The existing local `nomic-embed-text:latest` model supplies 768-dimensional embeddings through Ollama. Chroma collection `pi_pico_project_evidence_20260908` is independent of the first index. `index-manifest.json` records model and content fingerprints. No answer model, training, public inference API or Railway change was run.

The [eight real retrieval examples](RETRIEVAL-DEMO.md) cover Home Assistant, Pi-hole, NAS, irrigation, LED learning, memory, cameras and Compute Modules. They show six card and six source hits, then up to two passages per source linked to the two strongest distinct cards. This brings in recorder retention, sensor calibration, driver ratings and framebuffer formats missed by broad nearest-neighbour queries.

Some neighbouring project material still appears. Source expansion improves coverage but does not establish answer correctness. Focused subqueries and a bounded context budget remain follow-up experiments. These examples are development probes, not a held-out score.

## Repeat on this PC

From the BuildMate root, the bundled Python supplies PDF extraction; the existing PC advisor environment supplies Chroma. No package installation is needed.

```powershell
& 'D:\AI\pc-build-advisor\.venv\Scripts\python.exe' -B research/raspberry-pi-rag/2026-09-08/assemble_revision.py
& 'C:\Users\ddk22\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' -B research/raspberry-pi-rag/2026-09-08/capture_sources.py --reextract research/raspberry-pi-rag/2026-09-08/sources.json
& 'D:\AI\pc-build-advisor\.venv\Scripts\python.exe' -B research/raspberry-pi-rag/2026-09-08/build_retrieval.py build
& 'D:\AI\pc-build-advisor\.venv\Scripts\python.exe' -B research/raspberry-pi-rag/2026-09-08/build_retrieval.py demo
& 'D:\AI\pc-build-advisor\.venv\Scripts\python.exe' -B research/raspberry-pi-rag/2026-09-08/build_retrieval.py query 'What do I need for a one-zone Pico irrigation prototype?'
```

`review-studio/import-research-v2.ts` performed the local import, saved backups and attributed changes to the agent. It refuses to overwrite human-reviewed content. This is a bounded migration, not a general onboarding product. **After human edits, Studio's working copy is authoritative:** use its submitted/effective export instead of regenerating these initial drafts over review work.

## Verification and remaining work

Smoke checks passed for source/card/SKU references, conversation structure, selected-offer identity, capture hashes, indexed source coverage and Studio data agreement. All 98 original input fingerprints remain unchanged. Browser inspection confirmed updated counts and detailed dialogue over Tailnet. No review decisions were made on the user's behalf.

Review the examples above, edit or request changes, submit locally, then return to this task with “process reviews”. The reviewed subset can support the first base-model-plus-RAG evaluation. Expand toward 200 reviewed examples after the smaller batch's depth and style are useful; freeze independent held-out scenarios before tuning.

Known gaps remain explicit: accessory prices, checkout/stock, exact bundle contents, pump/driver pairing, unnamed streaming services, custom workload measurements and conflicting CM4 eMMC specifications. Fictional user trials in dialogues are scenario inputs, not tests performed by the agent.

## How this generalizes

The reusable process is **project brief → decision questions → primary evidence → saved sections → curated interpretation → reference dialogue → review → retrieval/answer evaluation**. A laptop advisor could use the same structure for coursework, CAD, gaming or travel, with different constraints and source documents.

Deferred product work: retailer-independent capture adapters; typed minimum/example/inference/measurement claims; claim-to-passage links throughout; source refresh and acceptance invalidation; per-question evidence coverage checks; local-model-assisted drafting with human review. Retailer adapters, category decision rules and learned conversational behaviour should remain separate. This manual spike does not claim those systems are finished.
