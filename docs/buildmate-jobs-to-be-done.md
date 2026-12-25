# Customer jobs for BuildMate

Updated 9 September 2026. The current framework is **personas → customer jobs → example conversations → product design**. The job is the progress a customer wants, not a reason to choose BuildMate.

## Research approach

Jobs to Be Done describes progress in a situation. Each editable draft uses **When… / I want to… / So I can…**, followed by current tools, remaining friction and the evidence behind its priority. See the [Christensen Institute framework](https://www.christenseninstitute.org/theory/jobs-to-be-done/).

We prioritized recurring themes across Adafruit learning collections, beginner material, educator resources, technical integration guides and qualitative community examples. These sources do not provide a verified ranking of buyer jobs. Counts shown on learning pages were not interpreted as sales, purchase frequency or market share. Student budget pressure and upgrade frequency have weaker direct evidence and remain explicit hypotheses.

| Persona | Job 1 | Job 2 | Job 3 |
|---|---|---|---|
| Robin — project maker | Automate a recurring task at home | Keep track of conditions without checking in person | Recreate a useful device from trusted instructions |
| Alex — hands-on learner | Learn programming by making something physical happen | Complete practical lessons and understand the result | Finish an experiment within a small budget |
| Morgan — returning technical builder | Prove that a control-system idea will work | Connect existing software to the hardware it needs | Expand a working build without unnecessary rework |

Robin's priorities are grounded in the [smart-home collection](https://learn.adafruit.com/groups/no-code-budget-smart-home), [Pico control examples](https://learn.adafruit.com/use-dc-stepper-servo-motor-solenoid-rp2040-pico?view=all) and useful-device guides. Alex's are grounded in the [Pico learning path](https://learn.adafruit.com/getting-started-with-raspberry-pi-pico-circuitpython?view=all) and [educator resources](https://www.adafruit.com/educators). Morgan's are supported by [Linux hardware integration](https://learn.adafruit.com/circuitpython-on-raspberrypi-linux/overview), [Pi 5 adaptation](https://learn.adafruit.com/rgb-matrix-panels-with-raspberry-pi-5/raspberry-pi-5-setup) and [manufacturer prototyping resources](https://www.raspberrypi.com/for-industry/design-partners/?country=us).

The full 13-entry source registry, search log, source limits and job-by-job prioritization rationale are in the [customer-job revision](../research/raspberry-pi-rag/2026-09-09-customer-jobs/README.md). Jobs can overlap across personas. All nine are relevant to choosing a Pi/Pico from Adafruit, while the customer's outcome remains the purpose of the purchase.

## Studio

The **Jobs to Be Done** tab now asks **What are they trying to get done?** Select a persona and job, then edit the outcome, current tools, research assumptions and relevant board decision. The “why choose BuildMate?” and switching/trust sections have been removed. Their legacy storage fields are blank in the revised seed; no schema migration is required.

Jobs remain editable local drafts in research/retailer-review/adafruit-pi-20260907/jobs.json. The previous version is backed up. Personas and earlier journey data are preserved.

## Current conversations

The default conversation collection contains nine distinct openers and **14 reference dialogues**: five answered/skipped pairs and four direct examples. There is exactly one explicit Pi/Pico comparison opener per persona. Other openers describe the task; the advisor infers the board class. It asks a question only when a missing runtime, connection or computer-access constraint materially changes the options.

Every list has three exact, dated catalog offers with fit reasoning and tradeoffs; any unavailable or conditional option is labeled. The user owns the choice. No synthetic question/skipped path is added to a request that is already specific enough.

Twenty-five earlier development dialogues remain available under **Earlier development drafts**. The superseded 18 JT drafts are saved in the revision folder and backup, with prior history retained on continuing record IDs. All 47 catalog approvals are preserved. The current content is self-reviewed and awaits human acceptance.

## Research and RAG status

This revision adds five evidence cards and six focused source-note entries, linked to the changed questions and options. They are readable in Studio. The previous source-only vector index still contains 204 chunks; it has not been rebuilt for this revision. Add the new source notes and replay the revised retrieval questions before model evaluation. Authored answer text stays outside RAG. Training and answer generation remain pending.

## Generalization checkpoint

Use **desired customer progress → evidence of recurrence → current tools → concrete requests → relevant decision constraints → three explained options**. For Best Buy laptops, research new jobs and technical evidence rather than carrying over Pi/Pico categories. After these jobs are reviewed, decide how BuildMate should become a useful tool for them.
