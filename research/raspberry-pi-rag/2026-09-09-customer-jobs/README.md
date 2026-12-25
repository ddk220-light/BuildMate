# Customer jobs and task-first conversations

Updated 9 September 2026. Current local Studio: [open Review Studio](https://dragonstar.tail82a190.ts.net:8444/).

This revision replaces the nine buying-friction jobs and the 18 JT reference drafts from September 8. Jobs now describe customer progress. The Studio asks **“What are they trying to get done?”**, shows current tools and research evidence, and defers BuildMate's proposed value until after job review.

## Research basis and limits

We searched Adafruit's learning categories, themed collections, education resources, practical guides and community examples. Manufacturer material corroborates prototyping and integration. Repeated editorial coverage is a useful signal for selecting initial coverage; it is not a sales ranking or a measured distribution of customer jobs. The forum school-project account is an older individual example retrieved as a search excerpt, with full access unavailable. Student budget pressure and the relative frequency of upgrade work are weaker assumptions to validate.

The framework follows [Christensen's definition of progress in a situation](https://www.christenseninstitute.org/theory/jobs-to-be-done/). The existing tool is a means to the outcome. Choosing BuildMate is not the job.

| Persona | Three customer jobs | Main evidence |
|---|---|---|
| Robin, project maker | Automate a recurring task; monitor conditions remotely; recreate a useful device from trusted instructions | [Smart-home collection](https://learn.adafruit.com/groups/no-code-budget-smart-home), [Pico control examples](https://learn.adafruit.com/use-dc-stepper-servo-motor-solenoid-rp2040-pico?view=all), [Pi learning guides](https://learn.adafruit.com/category/raspberry-pi) |
| Alex, hands-on learner | Learn through physical experiments; complete practical lessons; finish an experiment within a small budget | [Pico beginner learning path](https://learn.adafruit.com/getting-started-with-raspberry-pi-pico-circuitpython?view=all), [educator resources](https://www.adafruit.com/educators), [school-project support example](https://forums.adafruit.com/viewtopic.php?t=169192) |
| Morgan, returning builder | Prove a control-system idea; integrate existing software with hardware; expand a working build with limited rework | [Blinka on Linux](https://learn.adafruit.com/circuitpython-on-raspberrypi-linux/overview), [Pi 5 integration example](https://learn.adafruit.com/rgb-matrix-panels-with-raspberry-pi-5/raspberry-pi-5-setup), [manufacturer design partners](https://www.raspberrypi.com/for-industry/design-partners/?country=us) |

All jobs are relevant to a Pi/Pico purchase at Adafruit, but purchasing is a supporting step toward the customer's outcome. Current-tool sequences and friction are research-informed hypotheses, not observed browsing sessions. Personas can share jobs.

## Conversation coverage

There are **nine distinct openers and 14 replayable reference dialogues**, containing 42 option presentations. Exactly one opener per persona explicitly compares Pi and Pico. Each other opener names the intended work. The advisor infers the board class from that work and its constraints.

| Group | Example | Clarification |
|---|---|---|
| JT01 | Water plants; explicit Pi/Pico comparison | Home Assistant host or standalone controller? Answered + skipped |
| JT02 | Greenhouse temperature/humidity on Adafruit IO over Wi-Fi | None: go directly to wireless options |
| JT03 | Recreate the Pi-hole device from a guide | Ethernet or Wi-Fi? Answered + skipped |
| JT04 | Learn code/electronics; explicit Pi/Pico comparison | Already have a programming computer? Answered + skipped |
| JT05 | CircuitPython button/LED lesson, laptop, no soldering | None: go directly to fitted-header options |
| JT06 | Temperature-logging experiment, board under $15 | Need a Wi-Fi dashboard or local readings? Answered + skipped |
| JT07 | Prototype sensors/outputs; explicit Pi/Pico comparison | Need existing Linux software? Answered + skipped |
| JT08 | Existing Linux logger, RAM measurement, Ethernet and USB 3 | None: compare computers meeting the stated interfaces |
| JT09 | Grow a Pi 4 service with a 3 GB measured total RAM peak | None: compare memory margins and migration effort |

Direct examples have four messages. Clarified examples have six. There is no artificial skipped-question duplicate when no question is needed. Each list offers three distinct catalog SKUs with reasons, tradeoffs and any conditions. The user selects; they may instead provide missing context for a revised list. This batch does not yet include rejection-and-revision replays.

## Source evidence and RAG boundary

- Reuses 11 J-K technical cards and their previously captured sources.
- Adds five C-K cards and six C-S source notes for the changed tasks, linked per question and option.
- Saves source URLs, checked dates and factual paraphrases in `sources.json` and `evidence/`. These are explicitly **partial notes, not full-page scraping**.
- Job research has its own 13-entry registry (one framework plus 12 evidence entries) in `jobs.seed.json`; full search outputs are saved in `research-searches.json`.
- Separates observed source facts from fictional user context and authored fit judgments in `question-evidence.json`.
- The previous **204-chunk source-only vector index is unchanged**. The six supplemental notes are available in Studio but have not been embedded or retrieval-tested. Reindex and rerun the revised queries before evaluating a model on this batch. Do not ingest these reference answers into RAG.

The Pi-hole example preserves the useful customer outcome while rejecting stale installation steps: [Adafruit's guide warns about version 6](https://learn.adafruit.com/pi-hole-ad-blocker-with-pi-zero-w); [current Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/) supply the technical requirements. Ambient greenhouse temperature requires an external sensor; it is not the processor temperature example in the [wireless Pico guide](https://learn.adafruit.com/quick-start-the-pico-w-with-wippersnapper?view=all).

## Local review and reproducibility

The Studio defaults to **Current customer-job examples**. Use **Earlier development drafts** to inspect the 25 older DEV dialogues. Previous JT drafts were superseded at the user's request and are retained in `superseded-conversations.json`, the complete workspace backup, and same-ID revision history where applicable. All 47 catalog approvals and 224 unrelated records remain unchanged.

The authored inputs are `jobs.seed.json` and `author-conversations.mjs`. Run the latter with Node to regenerate the JSON and readable conversations. `review-studio/import-customer-jobs.ts` performs the backed-up, one-time local import; it deliberately refuses an already-applied import. Subsequent human edits belong to the Studio workspace and should be processed as reviews, not overwritten by rerunning the import. `verify-artifacts.py` checks coverage, the choice contract, source references, prices, stock and local review state.

All new content remains pending human review. No model response generation, training, Railway deployment, retailer checkout or catalog refresh was performed.

## Generalization checkpoint

Use **customer progress → evidence of recurrence → current tools → example requests → relevant decision constraints → explained options**. This sequence transfers to Best Buy laptops; the actual jobs, technical evidence and offer fields must be researched for that audience. Do not force users into the retailer's product taxonomy or ask a category comparison when their stated task already determines it. The next product-design step is to review the jobs, then decide what BuildMate should do particularly well for each.
