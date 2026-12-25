# BuildMate opportunity research

Start with the [expanded report on Tailnet](https://dragonstar.tail82a190.ts.net:8445/). The current reader is authored in `reader/` and built to `reader/dist/`. The report separates proposed products and analyst judgments from source-backed facts.

The September 10 reading revision adds a two-sentence explanation to every one of the 180 ideas, with source links directly beneath it. The All Ideas and B2B views support search and topic filtering; the Research Report view retains the original recommendations and reasoning. The 70 dedicated B2B ideas are included in the 180, not additional. Forty-six ideas had only one saved source; the reader labels these honestly, shows two links wherever available, and puts further links under a disclosure. This revision preserves the original rankings and source associations; it does not refresh the September 9 research.

This folder contains 18 domain studies, each with ten ideas; a curated overall top ten and B2B top ten; all 180 ideas ranked by balanced weights; and the 70 ideas from seven dedicated business studies ranked by business-first weights. Some business crossovers, such as fabrication and nursery operations, also appear in the wider domain studies.

## Files

- `reader/`: current authored reader, reviewed snapshot, and compiled `dist/` bundle.
- `idea-descriptions-1.json`, `idea-descriptions-2.json`, `idea-descriptions-3.json`: two-sentence descriptions, keyed to all 180 original IDs.
- `prepare_reader_data.py`: reproduces the current reader snapshot from the original research and expanded descriptions.
- `reader-verification.md`: checks performed for the expanded reader and Tailnet publication.
- `report.html`: previous self-contained report snapshot, retained for reference.
- `report.md`: complete manuscript, including source inventory.
- `<domain>.md` and `<domain>.json`: each specialist brief, detailed proposals, ratings, source mappings and access notes.
- `ranked-ideas.json`: all ideas with raw ratings and three weighting profiles.
- `full-ranking.md` and `b2b-ranking.md`: readable complete numerical rankings.
- `shortlists.json`: curated priorities and selection reasons.
- `sources.md`: full source inventory with supported claims and retrieval limitations.
- `brief.md`, `report-plan.md`, `architecture-notes.md`, and `review-notes.md`: research scope and synthesis notes.
- `artifact.json`: complete input to the packaged report reader.
- `rank.py`, `assemble_report.py`, and `build_report.py`: reproduce aggregation and packaging input from the saved research.

## Reproduction

For the current reader, run the following in PowerShell from this research folder:

```powershell
& 'D:/AI/pc-build-advisor/.venv/Scripts/python.exe' prepare_reader_data.py
& 'C:/Users/ddk22/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe' 'C:/Users/ddk22/.codex/plugins/cache/openai-curated-remote/data-analytics/1.0.2/scripts/data-app.mjs' build --project-dir './reader' --separate-data
```

Serve the entire `reader/dist/` directory, including its content-addressed JSON sidecar. Rebuilding does not refresh web research or validate current prices; source access dates remain the research snapshot. The earlier `rank.py`, `assemble_report.py`, and `build_report.py` pipeline reproduces the original aggregation and packaging input, but the old portable builder referenced in `report-plan.md` is no longer installed.

## Tailnet hosting

The report runs at `https://dragonstar.tail82a190.ts.net:8445/`, privately within the Tailnet. Tailscale Serve proxies this dedicated port to `127.0.0.1:4328`, where Python serves `reader/dist/`. Existing Tailnet routes and the Review Studio were left unchanged. The PC must remain awake, connected to Tailscale, and running the local server; no startup task was added.

If the report server has stopped, restart it from this folder:

```powershell
Start-Process -FilePath 'D:/AI/pc-build-advisor/.venv/Scripts/python.exe' -ArgumentList '-m http.server 4328 --bind 127.0.0.1 --directory D:/AI/BuildMate/research/simulation-opportunities/2026-09-09/reader/dist' -WindowStyle Hidden -RedirectStandardOutput './reader-server.out.log' -RedirectStandardError './reader-server.err.log'
```

The requested publication used `tailscale serve --bg --https=8445 http://127.0.0.1:4328`. Manage only this dedicated report route when maintaining the reader; other ports host separate apps.

Thirteen research agents completed the eighteen domain assignments in batches, with completed workers reused after the agent-thread limit was reached. No application or deployment changes, training, customer interviews, hardware measurements, or paid API calls are part of this study.

## Verification

The final inventory contains 180 unique ideas, 70 dedicated B2B entries, two ten-item shortlists, and 290 distinct source URLs. Source references, ratings, counts, and shortlist membership passed the aggregation checks. The report's SQLite score calculations reproduce the Python ranking exactly. An independent report review produced two fulfillment-scope clarifications, both incorporated; see `review-audit.md`.

The original portable builder passed artifact validation, packaging, and exact-payload structural verification; browser QA was unavailable for that original snapshot. For the September 10 expanded reader, the current shared runtime build passed and the live Tailnet page was visually inspected. All 180 entries and the 70-entry B2B view were confirmed in the rendered page; search, clearing search, topic filtering, and the original report view were exercised. No browser errors were reported. See `reader-verification.md` for the checks and their scope.
