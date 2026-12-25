# Catalog ingestion spike: completed work and repeat process

Completed snapshot: 2026-09-07. Status: **one Adafruit/Pi catalog spike complete; general-purpose ingestion deferred**. See the [product roadmap](../retailer-advisor-roadmap.md) for the rest of the workflow and return items G1–G3.

## What we actually did

| Work | Implementation/evidence |
|---|---|
| API discovery | Read Adafruit's public product API documentation and made unauthenticated list/detail requests. |
| Candidate collection | Read the complete public catalog in memory; saved a discovery subset matching Raspberry Pi in manufacturer/name or Compute Module in the name. The saved subset is not the entire retailer catalog. |
| Selection | Manually reviewed candidates; recorded 25 computer/Compute Module listings, 9 Pico listings and 13 Pi-containing bundles in `selection.json`. Excluded discontinued products and standalone accessories from full-detail export. |
| Detail collection | Fetched the selected IDs, waiting 13 seconds between requests. Saved each response with URL, UTC retrieval time, source listing and product group. |
| Source preservation | Retained all fields returned by the public API, including original HTML descriptions, stock strings, lifecycle fields, parent IDs and any pricing arrays. Retained image URLs as data without downloading images. |
| Basic cleanup | Derived readable text by stripping HTML tags and decoding entities; converted price strings to numeric USD offer fields; assigned coarse device/offer types; normalized known stock forms while preserving raw values. |
| Outputs | Produced per-product JSON, aggregate JSON, normalized offer JSON, a readable Markdown catalog and verification JSON. |
| Smoke verification | Checked 47 unique selected IDs against the export, 47 raw files, 47 normalized offers and no missing descriptions. No selected detail record was marked discontinued. |
| Supporting design | Proposed the RAG/training/API architecture, official reference source registry, conversation contract and first model candidate. These are research/design artifacts, not running components. |

**Storage is JSON files, not a database.** There has been no SQL/vector database ingestion, embedding generation, model training, production change or change to the separate local advisor repository.

That describes the catalog acquisition spike. The subsequent [Pi/Pico research spike](pi-rag.md) created a separate technical-evidence vector database; the retailer catalog itself remains in JSON.

## What “cleaned” means here

The normalization is ordinary scripted transformation, not local-model inference. For each offer it establishes a common set of names and types, retains source metadata, and presents the description in readable text.

- Positive stock quantities or the string `in stock` become `in_stock`.
- Zero becomes `out_of_stock` with reported quantity zero.
- Negative stock values remain `unresolved_negative_code`; their meaning was not documented in the public field description.
- Original stock values and API descriptions remain available to inspect.
- `variant_id` and `verified_specs` are null; `variant_mapping_status` explicitly indicates pending reference review.
- A bundle is labeled as a bundle, but its component list has not been extracted into structured records.

This is not semantic verification of CPU, RAM, software support or compatibility. The description extraction is a convenience text view, not a general HTML-cleaning product. Prices and stock are timestamped observations, not guaranteed current checkout values.

Observed snapshot: 16 in-stock listings, 21 zero-stock listings and 10 unresolved negative codes. The 47 selected records have 23 distinct public detail field names across the export.

## Saved artifacts

All snapshot files live under [the dated snapshot directory](../../research/raspberry-pi-spike/2026-09-07/README.md).

| File | Role |
|---|---|
| `candidate-listings.json` | Discovery subset, source timestamp and original retailer catalog count |
| `selection.json` | Reviewed scope and product IDs by group |
| `raw-products/<id>.json` | Full public detail response, original listing and retrieval metadata |
| `adafruit-raspberry-pi-full.json` | Combined source-preserving export |
| `catalog-normalized.json` | Basic derived offers; variant mapping/spec verification still pending |
| `CATALOG.md` | Readable index and detailed records |
| `verification.json` | Count, description and field-coverage evidence |
| `export-details.ps1` | Resume collection for the saved selected IDs |
| `summarize-export.ps1` | Rebuild normalization/readable output and check this snapshot's counts |
| `reference-sources.json` | Proposed official reference map; not an ingested corpus |
| `ARCHITECTURE.md` | Detailed proposed RAG, conversation, training and serving design |

## Reproduce the existing snapshot

There are three different operations to keep distinct:

| Operation | Current capability |
|---|---|
| Replay cleanup/output from saved data | Supported by `summarize-export.ps1`; no network request or new price/stock observation. It rewrites the generated views and verification timestamp. |
| Resume interrupted detail collection | Supported by `export-details.ps1`; reuses existing per-product files and fetches only missing IDs. It is not a fresh refresh. |
| Discover and fetch a new current catalog | Still manual. Requires a new list request, scope review, a new selection and a fresh run directory; not yet a configurable one-command workflow. |

For an offline replay of the existing snapshot:

```powershell
& 'D:\AI\BuildMate\research\raspberry-pi-spike\2026-09-07\summarize-export.ps1'
```

The current scripts intentionally contain the reviewed 47-record assumption and group counts. They are spike tools. Do not copy them to Best Buy and assume they form a reusable connector.

## Next fresh Adafruit run — documented manual process

1. Choose a new dated run directory and keep this snapshot intact. Define the requested product scope and whether to retain listed out-of-stock offers.
2. Check the documented list/detail endpoints and current access/rate rules. Fetch the catalog once; record retrieval time and retain the relevant discovery records.
3. Review candidates against the scope. Record exclusions and selected IDs; for this vertical, distinguish Linux computers, Pico boards, bundles and accessories.
4. Adapt the snapshot-specific count/group configuration for the new run, then collect complete details with source timestamps and the documented rate limit.
5. Produce normalized offers from the preserved responses. Make only supported field conversions; keep uncertain values visible. Use separate later enrichment to establish canonical variants and technical facts.
6. Export machine-readable records and a readable view. Check selected/exported/unique counts, required fields and description coverage, and report unresolved fields.
7. Record the result and discuss generalization before adding automation. Later refresh behavior and storage follow retailer-specific data-use constraints.

This records how to repeat the work. A new run or refresh has not been performed as part of the documentation update.

## Proposed reusable process — return item, not built

```text
retailer connection + vertical scope + run configuration
  -> discover products
  -> select relevant offers
  -> fetch and preserve source records
  -> normalize retailer fields into common offers
  -> propose/verify variant and specification enrichment
  -> check and export
  -> ingest into the storage chosen for the advisor
```

Keep three configurable pieces separate:

| Piece | Adafruit/Pi example | Future Best Buy/laptop example |
|---|---|---|
| Retailer connection | Public list/detail requests and Adafruit field mapping/rate rules | Key-authenticated product queries, pagination, requested fields and Best Buy availability mapping |
| Vertical scope | Pi/Pico families, headers, modules, boards versus kits | Laptop configurations, operating system, CPU/GPU, RAM, display and intended use |
| Common outputs | Retailer + SKU identity, name/link, price/currency, availability/scope, source time, raw-record reference | Same offer contract; retailer-specific facts remain in source records or documented extension fields |

For the future shared schema, key offers by retailer plus SKU; add location/condition where the source distinguishes them. Keep canonical product/variant identity separate from offers. Currency is explicit in the proposed shared contract; the present spike instead uses `price_usd`. Do not automatically carry Adafruit-specific values, units or stock conventions to Best Buy.

When Best Buy credentials become available, first sample real laptop responses, measure field coverage and document its mapping. The API documents `show=all`, pagination and store-specific availability. Its terms include a 72-hour caching limit, so the next connector must not assume these permanent Adafruit research snapshots can be copied as its retention policy. These are connector differences to resolve when that spike starts. [Best Buy API documentation](https://bestbuyapis.github.io/api-documentation/), [Best Buy terms](https://developer.bestbuy.com/legal).

## Future role for a local model

A local model could assist with category relevance, aliases, board-versus-kit classification, extracting technical facts from descriptions, and matching offered variants to reference documents. Its proposed fields should include supporting source passages and be checked against the original records. Reviewed corrections from these spikes could become examples for a future extraction/classification model.

The model does not replace the API client or invent exact prices, inventory or identifiers. Known field mappings and numeric conversions remain deterministic. First establish this workflow manually across the end-to-end spike, then decide whether local inference or training actually reduces onboarding work. This is backlog item G3, not a component already implemented or trained.

## Sources and review boundary

Adafruit documents public product listing/detail endpoints and a maximum of five requests per minute. Its content-use rules remain separate from technical accessibility. [Adafruit API documentation](https://www.adafruit.com/products_api).

Only proportional export checks were performed. Broader automation, persistent databases, source refresh, arbitrary retailer support and semantic spec extraction are deferred. The next active spike is product facts and RAG using the existing snapshot.
