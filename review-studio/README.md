# BuildMate Review Studio

**Current interface — minimal review, September 9:** Conversations shows one example at a time and ends at the three options. Use Edit, Add feedback or Accept; compare Answered/Skipped when applicable. Source links are closed by default. Jobs shows only the situation, success goal and current tools, with research under a disclosure. Research and Submissions are under More. See the [current delivery and verification](../research/raspberry-pi-rag/2026-09-09-simple-review/README.md). Older walkthroughs below document the earlier, detailed interface.

A local workbench for reviewing the Adafruit Raspberry Pi/Pico dataset before the conversational-model baseline. It uses the repository's React and Hono dependencies and a separate local server. It does not start training or load the shopping app's database/Gemini configuration.

**Open the studio:** [BuildMate Review Studio](https://dragonstar.tail82a190.ts.net:8444/). The link is private to your Tailnet. Keep this PC awake and connected to Tailscale. Verified on this PC through the HTTPS endpoint on 2026-09-07; a separate phone or remote-device session was not tested.

## Current customer-job revision

The Jobs to Be Done tab now starts with customer outcomes and research priorities, not why someone would choose BuildMate. There are three jobs per persona. Sources and assumptions are shown with each job.

Conversations defaults to **Current customer-job examples**: nine openers and 14 reference dialogues. Four go directly to three choices; five have answered/skipped variants of one relevant question. Only one opener per persona explicitly compares Pi and Pico. Use **Earlier development drafts** for the previous 25 DEV records. The superseded JT drafts are retained in backups and provenance files. All catalog approvals remain intact.

See the [current research, dialogue coverage and limitations](../research/raspberry-pi-rag/2026-09-09-customer-jobs/README.md). New source notes are available in Studio; the previous vector index has not been rebuilt for them. Human review, model evaluation and training remain pending.

## Review flow

1. Open **Catalog** to inspect the 47 retailer offers and their variant mappings. Expand the original data to compare corrections with the API snapshot. Prices/stock remain dated, and manual corrections carry separate provenance.
2. Open **Research** to review the six categories and their source records. Use the evidence panel to open publisher links and inspect saved text. Partial captures remain labeled; opening a link does not accept the source.
3. Open **Conversations** to edit user messages, reference answers, evidence references, offer choices and review criteria. These are authored reference answers, not recorded model responses.
4. **Save draft** persists edits without accepting them. **Request changes** adds a blocking request. **Accept & next** records human acceptance of the displayed saved revision. Exclusions need a reason.
5. **Submit review** freezes the selected conversation batch plus the evidence, edits and review decisions. Partial batches are allowed. Return to the Codex task and say **“process reviews”** so the assistant can process that local submission.

Readiness is specific to the selected conversations and their linked evidence. Accepting a conversation does not implicitly accept its sources. Edits to linked evidence mark prior acceptance for re-review. A correctly scoped “we do not have that measurement” answer can be accepted; acceptance does not require fabricating missing evidence.

## Start and stop on this PC

From PowerShell in `D:\AI\BuildMate`:

```powershell
.\review-studio\run.ps1 -Mode build
.\review-studio\run.ps1 -Mode start
.\review-studio\run.ps1 -Mode status
.\review-studio\run.ps1 -Mode stop
```

The default local address is `http://127.0.0.1:4317`. The launcher uses the bundled Node 24 runtime because the PC's default Node 20.10 is older than this project's Vite requirement. To use a different compatible executable, set `REVIEW_NODE` to its absolute path. Dependencies come from the existing `package-lock.json`; run `npm ci` if they are missing, using a compatible Node runtime for install/build tools.

The launcher starts a hidden process with logs and process metadata in `review-studio/.run/`. Closing a browser tab does not stop the server. The PC must remain awake, with both the review process and Tailscale running for remote access. No automatic startup service is installed.

Tailscale Serve forwards only its dedicated HTTPS port 8444 to this server. Its existing port 443 routes and TCP port 5012 remain unchanged. The saved Serve configuration is:

```powershell
& 'C:\Program Files\Tailscale\tailscale.exe' serve --bg --https=8444 http://127.0.0.1:4317
```

The aliases `npm run review:build`, `review:start`, `review:stop`, and `review:test` call the same PowerShell helper. They do not call the shopper application's build/start scripts.

## Data ownership

- Input configuration: `review-studio/dataset.json` points to the existing dated catalog, mappings, corpus, sources and conversations.
- Working review state: `research/retailer-review/adafruit-pi-20260907/workspace.json`.
- Frozen submissions and readable handoffs: `research/retailer-review/adafruit-pi-20260907/submissions/<id>/`.
- Accepted exports: `research/retailer-review/adafruit-pi-20260907/accepted/<id>/`.

Working data, submissions, exports and launch metadata are git-ignored local files. The original snapshots remain unchanged. Copy the local review-data directory if you want a backup or need to move the review process to a different PC. Do not delete it when cleaning generated client build files.

The browser's reviewer name is locally entered when using localhost. Tailnet identity is used when supplied by Tailscale Serve. A decision records the actor identity type explicitly; an agent edit cannot sign a human acceptance.

## Process submissions in the Codex task

When asked **“process reviews”**, inspect the pending submission and its handoff before changing anything. The user has already provided specific review instructions in that batch.

1. Read `submission.json` and `REVIEW-SUBMISSION.md`. Preserve the frozen submitted revision; do not silently include later browser edits.
2. Distinguish direct user edits, accepted records, informational comments and blocking requests.
3. Resolve the requested research or corrections against linked sources and the catalog evidence. Attribute new findings and keep unanswered requests explicit.
4. Record assistant-authored content changes through the store with an `agent` actor. Any changed accepted content needs new human review; never copy a human's previous acceptance onto the new revision.
5. Record the result for the submission. A ready export must pass the submitted subset's current-acceptance/dependency checks. Otherwise record `needs_review` and concrete outstanding items.
6. Update the roadmap and report what is ready for the local baseline. Do not start model inference or training merely because a review batch is ready.

The server reads processing results from disk; refresh the UI to see the latest outcome. No background agent or notification automation runs when Submit is pressed.

Use the same Node runtime as the launcher for the processing CLI:

```powershell
$reviewNode = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe'
& $reviewNode --import tsx review-studio/server/process.ts list
& $reviewNode --import tsx review-studio/server/process.ts show <submission-id>
& $reviewNode --import tsx review-studio/server/process.ts --help
```

`edit <kind>/<id> <edit.json>` saves an agent-attributed revision. `capture <source-id> <capture.json>` attaches explicitly supplied, dated source text for human review. `result <submission-id> <result.json>` records processing or review outcomes. See `--help` for the JSON fields; pass expected workspace/record versions from the current workspace when editing. Use `REVIEW_DATA_ROOT` to target a test workspace. A `ready_for_baseline` result exports only the unchanged, accepted submitted subset, with all dependencies accepted; any assistant changes require a new human review and submission first.

To produce readable dialogue and JSONL derivatives from that accepted snapshot, supply explicit input and output directories to the existing exporter:

```powershell
$reviewPython = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe'
& $reviewPython research/raspberry-pi-rag/2026-09-08-choice-v3/prepare_choices.py --input-dir 'research/retailer-review/adafruit-pi-20260907/accepted/<submission-id>' --output-dir 'research/retailer-review/adafruit-pi-20260907/derived/<submission-id>'
```

Replace `<submission-id>` with the actual batch ID. To inspect a submitted batch before acceptance, use `submissions/<submission-id>/effective` as the input instead. Explicit snapshot mode respects the manifest's selected conversations and records its hashes and review provenance. It never regenerates from the original draft directory implicitly. Creating these files does not start a training run.

## Verification

```powershell
.\review-studio\run.ps1 -Mode test
.\review-studio\run.ps1 -Mode build
```

Persistence/review tests use a temporary store, not the real review workspace. For a browser edit walkthrough, launch an independent test store and port:

```powershell
.\review-studio\run.ps1 -Mode start -Port 4318 -DataRoot 'D:\AI\BuildMate\review-studio\.run\browser-fixture'
.\review-studio\run.ps1 -Mode stop -Port 4318
```

Never mark real records accepted as a UI smoke test. The user has accepted all 47 catalog records. Preserve those decisions. The current workspace has 61 research cards, 102 sources and 39 saved conversations (14 current examples plus 25 earlier drafts), all awaiting review.

See [delivery verification](VERIFICATION.md) for the checks and their limits.

## Product checkpoint

The reusable component is the edit, evidence, acceptance and submission workflow. The dataset manifest and Pi-specific field editors currently handle this first retailer/category. Best Buy/laptops will need different product attributes and decision questions; its connector and automated data generation remain separate follow-up work.

Design and implementation record: [approved specification](../docs/superpowers/specs/2026-09-07-retailer-review-studio-design.md), [implementation progress](../docs/superpowers/plans/2026-09-07-review-studio-implementation.md), [product roadmap](../docs/retailer-advisor-roadmap.md).

## Current single-pick conversations

The [choice revision](../research/raspberry-pi-rag/2026-09-08-choice-v3/README.md) supports 4, 6 or 8 messages: at most one optional question, three A/B/C option cards, then context-led revisions or an explicit user pick and brief confirmation. Expand **Edit option A/B/C** for the visible card fields and evidence. The evidence desk groups references by option. Acceptances remain human actions.

Use the v3 exporter above for `three_options_v1` datasets: it preserves visible option cards and user-selection events in replay. The original `research/raspberry-pi-conversations/2026-09-07/prepare_dataset.py` remains available for historical v1/v2 recommendation datasets. Do not use it for v3 because it omits structured options.

## Personas: the current product-design step

Open **Personas** after Catalog. Robin (project maker), Alex (hands-on learner), and Morgan (returning technical builder) have equal detail, about 165–175 words each. Each profile has a name and icon, background and interests, a goal, practical constraints, interaction style, what earns or loses attention, and one likely first question. Their revised profiles and source links reflect [Adafruit audience desk research for the Pi/Pico chooser](../docs/adafruit-pi-pico-audience-research.md); they remain hypotheses for user validation.

Use **Edit** and **Save persona**, or **Add persona** to create another. A name and role are enough to save a new draft; fill in the rest as the audience becomes clearer. **Discard edits** returns to the saved profile. Personas are assumptions to discuss, not customer interview findings, and have no acceptance/snapshot comparison workflow.

The editable profiles live in `research/retailer-review/adafruit-pi-20260907/personas.json`. `review-studio/personas.seed.json` supplies the initial three profiles only when that local file does not exist. Saved edits and additions survive refreshes and server restarts. Persona saving does not change catalog reviews or conversation records and does not submit a training batch.

Jobs to Be Done is now the next tab. The earlier journeys remain historical data. See [persona research and scope](../docs/personas-research.md).

## Journeys: the agreed starting set

**Superseded:** the user subsequently replaced this framing with the **Jobs to Be Done** tab. The description below records the earlier iteration; saved journey data remains intact.

Open **Journeys** between Personas and Conversations. The three choices are **Idea to shortlist**, **First learning board**, and **Tutorial to compatible purchase**. Each shows the relevant personas, starting point, example request, useful input, decision to resolve, one optional question, comparison criteria, and a successful outcome or refinement. The shared flow remains one optional/skippable question → three explained choices → pick or add context.

Use **Edit journey** and **Save journey** to refine the details or persona links. These are the agreed three starting journeys; their descriptions remain editable. There is no snapshot comparison, acceptance or submission step for journey design.

In the tutorial journey, **Paste tutorial text** opens a dedicated editor. **Save tutorial example** stores the text, including its line breaks, for developing a realistic conversation. The initial example is explicitly illustrative and untested. Saving does not run a model or fetch links. The later advisor should compare each board against the tutorial's requirements and explain what stays the same, what changes and what remains unverified.

Saved journeys live in `research/retailer-review/adafruit-pi-20260907/journeys.json`. `review-studio/journeys.seed.json` initializes a missing workspace only. Edits survive refreshes and restarts; persona and review records are stored separately. See the [journey decision and next step](../docs/buildmate-journeys.md).

## Jobs to Be Done: the current design workspace

The tab between Personas and Conversations is **Jobs to Be Done**. It contains three editable customer jobs per persona, nine total. Each uses When / I want to / So I can, followed by current tools, remaining friction, research evidence and the relevant Adafruit board decision. These are research-informed priorities; each job links its supporting sources and assumptions. BuildMate's proposed role is deferred until job review.

Select a persona and a job, then **Edit job / Save job**. You can also add, edit or remove current-tool entries and their links. Saved data lives in `research/retailer-review/adafruit-pi-20260907/jobs.json`; `review-studio/jobs.seed.json` only initializes a missing file. Existing persona, journey and review files are preserved. See the [framework, nine jobs and authorized conversation/RAG continuation](../docs/buildmate-jobs-to-be-done.md).

## Earlier buying-job conversations and source evidence · September 9

**Historical spike:** superseded by the customer-job revision described at the top of this document. The corpus and vector index below remain the previous retrieval experiment.

The Conversations tab now includes JT01–JT09: one opener for each buying job, with answered and skipped clarification variants (18 records). Filter by persona, job or branch; use the paired-version button to compare alternatives. The job context replaces scenario/family fields for these new drafts. Three editable product cards show technical differences, tradeoffs, conditions, dated offers and Adafruit links.

Research includes 11 new cards and ten new sources. Open Sources → Evidence to inspect saved full text or clearly labeled factual notes. Existing content and 47 catalog acceptances remain intact. See the [conversation/RAG spike](../research/raspberry-pi-rag/2026-09-08-jtbd/README.md) for self-review, provenance, reproduction commands and retrieval gaps. Nothing was accepted on the human reviewer's behalf; training remains pending.
