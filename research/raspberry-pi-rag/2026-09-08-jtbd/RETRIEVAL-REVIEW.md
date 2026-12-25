# Retrieval review

September 9, 2026. Same-agent inspection of actual local dense-retrieval results; this is not a held-out benchmark or answer-model evaluation.

All 18 probes use only the opener and the user's answered/skipped message. Expected answers, desired SKU IDs and source labels were not inserted into the query. Six chunks are returned per probe. Full results remain in retrieval-demo.json.

| Job | Observed evidence and remaining gap |
| --- | --- |
| JT01 — resolve choice | Pi/Pico board explanations are retrieved. The skipped branch favors Pico, so it does not establish complete evidence for all Linux alternatives. |
| JT02 — setup surprises | Board, header and setup sources are present. Match the specific header SKU in the structured catalog. |
| JT03 — follow instructions | Both branches retrieve WipperSnapper factual notes first, followed by wireless-board documentation. Tutorial coverage is still partial, not a captured full guide. |
| JT04 — first learning purchase | Learning/setup sources appear. Raw ranking does not consistently prioritize the embedded-learning route in the answered branch. |
| JT05 — course requirements | Answered branch retrieves Pico and firmware notes. Course approval is user context, so a skipped question cannot establish a course-approved substitute. |
| JT06 — real budget | Header distinctions are retrieved. The RAG deliberately cannot supply retailer prices, shipping or tax; a separate catalog/checkout input is required. |
| JT07 — technical fit | Hardware and setup evidence appear. Nominal port capabilities still need exact model checks and are not workload tests. |
| JT08 — replacement | Results favor wireless hardware explanations; neither branch retrieves the MicroPython-specific sources in its first six. Firmware evidence exists but routing/ranking needs work. |
| JT09 — memory value | Both branches rank boot-media storage highly. The skipped branch's first six all come from setup documentation. RAM versus storage needs explicit handling before relying on this retrieval for an answer. |

The database contains useful source text, but raw nearest-neighbor retrieval is not sufficient by itself. Next: evaluate catalog filtering plus source retrieval by claim, distinguish RAM from storage, and ensure exact-board firmware evidence is included. The saved misses should become regression examples after human review. Do not report 18 completed probes as 18 correct answers.

References and source cards are authored judgments. No answer model was asked to reproduce them, and no held-out scores or training-readiness claim are made.
