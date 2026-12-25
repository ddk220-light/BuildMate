# BuildMate
AI Based Shopping Assistant for Complex product builds

## Retailer advisor development

Follow the [product roadmap](docs/retailer-advisor-roadmap.md) for the Adafruit/Raspberry Pi spike sequence, current architecture and deferred work for repeatable onboarding and other retailers. The [catalog spike report](docs/spikes/catalog-ingestion.md) records the completed collection/normalization work and how to repeat it.

The [Pi/Pico research and retrieval spike](docs/spikes/pi-rag.md) records the six-category corpus, local vector database, first retrieval results and remaining evidence gaps.

The current [single-pick choice revision](research/raspberry-pi-rag/2026-09-08-choice-v3/README.md) turns the 25 development scenarios into one optional question, three explained options and a user-owned pick or refinement. It retains the expanded source-passage RAG, adds option-comparison guidance, and prepares structured choice replay for the next human review and local-model baseline.

The local [Review Studio](review-studio/README.md) provides catalog, research and conversation editors, revision-specific acceptance and saved submissions for manual processing. Its server and data are separate from the shopping app.
