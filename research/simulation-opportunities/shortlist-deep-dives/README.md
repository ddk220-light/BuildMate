# BuildMate: six active research directions

Research date: September 10, 2026. U.S. starting market. This is the user's evolving shortlist; it does not replace the original 180-idea inventory.

Read the local report at **http://127.0.0.1:4329/**. Choose **Six deep dives**, select an area, then **Read the study** or **Sources & access**. This report has not been published to Tailnet. Its static server is bound to this computer's loopback interface.

- [Overview and comparison](overview.md)
- [AI inference and agents](ai-inference.md)
- [Connected finance software](connected-finance.md)
- [Advertising](advertising.md)
- [Laptops](laptops.md)
- [Phones](phones.md)
- [Smart home and cameras](smart-home.md)
- [Consolidated report](report.md)
- [Active shortlist](active-shortlist.json)
- [Source register](source-register.json)

Each area also has a same-named JSON file containing catalog routes, access conditions, reference examples, RAG resources, three scenarios, readiness judgments and exact source metadata. `catalog-access-probes.json` contains the small actual OpenRouter/Azure anonymous listing results. `ai-price-snapshot.json` holds the selected dated provider rates and illustrative workload assumptions. These are research records, not a complete shopping catalog, production RAG corpus or measured model evaluation.

## Reproduce the reader

The authoring app is `reader/`; compiled output is `reader/dist/`. It has its own stable report identity. Keep that identity when updating. Do not copy the old report's identity or build into its live-served output directory.

1. Update the relevant Markdown and structured research files after checking sources. Record the actual research cutoff and change the builder's date deliberately; rebuilding alone does not refresh evidence.
2. Run `build_reader_snapshot.py` with the local Python environment. It reads the six studies and overview, keeps authored text/source links, creates reviewed table rows, preserves the existing app ID, and assembles the source register and consolidated Markdown. Progress is `creating` for the first snapshot or `updating` for an existing app. Set `src/data.json` and `reader-snapshot.json` to `buildStatus: complete` only when authored research is finished.
3. Follow `reader/AGENTS.md` and the installed Data report build command, using `--separate-data`. Serve the entire `dist` directory; it includes a content-addressed data sidecar.
4. Refresh the same localhost tab and check changed studies, tables and source links. The local preview currently uses port 4329.

Known runtime paths on this machine:

```powershell
& 'D:/AI/pc-build-advisor/.venv/Scripts/python.exe' 'research/simulation-opportunities/shortlist-deep-dives/build_reader_snapshot.py'
& 'C:/Users/ddk22/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe' 'C:/Users/ddk22/.codex/plugins/cache/openai-curated-remote/data-analytics/1.0.2/scripts/data-app.mjs' build --project-dir 'D:/AI/BuildMate/research/simulation-opportunities/shortlist-deep-dives/reader' --separate-data
```

If the local server is stopped, run:

```powershell
& 'D:/AI/pc-build-advisor/.venv/Scripts/python.exe' -m http.server 4329 --bind 127.0.0.1 --directory 'D:/AI/BuildMate/research/simulation-opportunities/shortlist-deep-dives/reader/dist'
```

Live publication is a separate action requiring the user's explicit approval under their production rule. No BuildMate app deployment, model training, paid inference, customer-account integration, account signup or bulk catalog ingestion was performed for this research.

## How to extend the shortlist

Keep the six stable IDs in `active-shortlist.json`. Add research rather than overwriting the original idea inventory. For a new area, follow `brief.md`: accessible catalog, reference configuration or worked example, structured evidence, three purchase decisions, deterministic boundary and first blocker. Update the reader's area list when a new study is ready. Readiness is an analyst assessment of the scoped prototype, not a measured score of demand or vendor quality.
