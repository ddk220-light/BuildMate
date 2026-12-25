# Review Studio delivery checks

## Minimal review — 2026-09-09

Build passes; 21 tests pass. All 14 current conversations validate under the end-at-options contract and produce 24 assistant replay cases. Browser checks in the isolated simple-review-browser fixture confirmed editing, reload persistence, acceptance and skipped-branch feedback. The real workspace retains all 47 catalog approvals, with no test acceptances. Desktop jobs and conversation layouts were visually checked. See the [delivery record](../research/raspberry-pi-rag/2026-09-09-simple-review/README.md).

## Customer-job revision — 2026-09-09

- TypeScript and Vite build pass; all 19 existing Studio tests pass.
- Content smoke check passes: nine jobs, three per persona; nine distinct openers; exactly one explicit Pi/Pico comparison per persona; five optional-question pairs and four direct examples; 14 dialogues / 42 exact dated catalog choices.
- Import preserves all 224 unrelated review records and 47 catalog approvals. Eighteen superseded JT drafts are backed up; ten continuing IDs retain their prior revision history. Twenty-five earlier DEV records remain accessible separately. Local review workspace version 187; jobs version 2.
- The real Tailnet UI displays all three personas' revised jobs, the new customer-outcome heading, current tools and source-linked priority rationale. Conversations defaults to 14 current records. JT02-D displays four messages with no clarification, three options and the user's explicit selection; visual layout checked at desktop size.
- The choice lists and new source notes were self-reviewed. New entries remain pending human acceptance. No test acceptance was made in the real workspace.
- Six focused source notes and five cards were added. The previous 204-chunk vector index was not rebuilt; no revised retrieval score, answer-model run, training run or public deployment is claimed.

Details: [current revision](../research/raspberry-pi-rag/2026-09-09-customer-jobs/README.md), [content checks](../research/raspberry-pi-rag/2026-09-09-customer-jobs/VERIFICATION.json), [editorial self-review](../research/raspberry-pi-rag/2026-09-09-customer-jobs/SELF-REVIEW.md).

Date: 2026-09-07. Checks use a separate fixture workspace; no real records are accepted by a test.

## Storage and handoff

`review-studio/run.ps1 -Mode test` passes all five focused tests:

- Edits and acceptance persist together; stale writes are rejected without replacing the browser draft.
- Source changes invalidate dependent acceptances; informational notes do not. Blocking requests require resolution.
- Partial submissions preserve their frozen revisions and provenance. Accepted exports include only ready selected conversations and their dependencies.
- Missing references and unresolved selected identities prevent readiness.
- API mutations require same-origin JSON, and the server uses reviewer identity supplied by Tailscale Serve.

The real input smoke check found 47 catalog offers, 43 research cards, 27 source records and 25 conversations, all pending. The five original JSON input SHA-256 hashes still match the pre-implementation values.

The existing dialogue exporter also passed against separate accepted and frozen fixture snapshots: one conversation, six messages, three reference targets, with the other 24 conversations omitted. Snapshot fingerprints remained unchanged, and revision/acceptance provenance appeared in the derived verification output.

## Interface and delivery

TypeScript and the Vite client build pass using Node 24.19. The browser walkthrough verified:

- Overview counts, desktop editor/evidence layout, and the compact 390px layout with edit/evidence tabs and review controls.
- A reference-answer edit saved at revision 2, persisted acceptance, and advance to the next conversation.
- A one-conversation submission with a readable handoff and explicit pending dependency count.
- A processing CLI result appearing as **Needs your review**, with its summary and a link back to the current record.
- A save through the private HTTPS endpoint, attributed to the identity supplied by Tailscale Serve.
- Saved source text and original catalog API evidence; individual variant edits synchronized with the JSON field.

UI writes used `review-studio/.run/browser-fixture`, served temporarily on port 4318. That test process is stopped. The delivered server uses port 4317 and its own workspace, verified after switching the proxy to contain 142 pending records, zero acceptances and zero submissions. The final browser reported no console errors.

Private URL: https://dragonstar.tail82a190.ts.net:8444/. Verified from this PC through Tailscale Serve, including a fixture POST before switching to real data. No separate remote device was used. All prior HTTPS 443 routes and TCP 5012 were preserved; no Funnel/public endpoint was configured.

The automated native-confirm discard walkthrough was blocked by the browser control tool's dialog handling. The draft reset was corrected and typechecked, and variant JSON synchronization was verified through the browser. This does not establish a separate end-to-end discard-dialog check.

The focused code review identified draft-reset, correction-attribution, source-capture status and partial-export integration issues. These are addressed as part of the requested workflow; unrelated shopper-app tests and production changes are outside this check.

## Personas addition — 2026-09-08

The Personas tab sits between Catalog and Conversations. Robin (practical hobbyist), Alex (student learner), and Morgan (experienced builder) each have approximately 150 words using the same fields. They are explicitly fictional draft assumptions, with a name, icon, background, interests, goal, constraints, interaction style, engagement needs, and an example opening question. Journeys and changes to existing conversations remain a later step.

TypeScript and the Vite client build pass. Three focused persona storage/API tests pass, covering initial seeding, persistent edits and additions, and separation from existing review records.

Browser checks used the isolated `review-studio/.run/persona-browser-fixture` on port 4318:

- Edited a persona's name, interests, and goal, saved it, and confirmed the changes survived a browser refresh.
- Added a fourth persona with a chosen icon, name, role, background, and interests; confirmed it survived refresh.
- Clicking the already selected Personas navigation button preserved the current unsaved edit without a misleading discard prompt.
- Inspected the three-column layout through the private Tailnet endpoint. Persona editing uses plain Edit/Save controls and has no snapshot comparison or review-submission step.

The temporary test server was stopped after verification. The actual workspace has the three unchanged seed personas in `personas.json`. Its existing `workspace.json` SHA-256 remains `0d4b0daa9877daf20af3f0e5e760cc0536ed1532825fe36b77084e134c893275`, identical to the pre-change baseline: all 47 catalog acceptances and the 25 existing conversations are preserved. The local studio remains available at the private URL above.

## Audience research revision — 2026-09-08

Following the user's request for Adafruit market research and their confirmation to prioritize Pi/Pico choosers, the three persona contents were revised to project maker, hands-on learner and returning technical builder. The [research note](../docs/adafruit-pi-pico-audience-research.md) maps evidence to profiles and proposed journeys; the [20-record evidence register](../research/adafruit-audience/2026-09-08/evidence.json) identifies source dates, retrieval limits and inferences. These are research-informed hypotheses, not measured buyer segments.

The local persona workspace is now version 2 and matches the updated seed. Its prior contents are retained in the research folder. A browser refresh through the private Tailnet URL displayed all three revised profiles, and expanding the research disclosure displayed the nine supporting links. JSON checks confirm three profiles, unique source IDs and source-limit labels. The existing review workspace hash still matches the value above. This revision changes content and documentation only; no application rebuild or training run was needed. See [verification results](../research/adafruit-audience/2026-09-08/verification.json).

## Journeys addition — 2026-09-08

The user agreed **Idea to shortlist**, **First learning board**, and **Tutorial to compatible purchase** as the starting journeys. The new tab sits between Personas and Conversations. It provides editable journey details and persona links, with a separate text editor for the tutorial example. The [journey record](../docs/buildmate-journeys.md) documents the delivered scope and intended advisor comparison.

TypeScript and the Vite client build pass. All **18 Review Studio tests pass**, including two new journey API/storage tests. Those tests confirm the agreed three seed records, persistence across reopening the store, preservation of existing review/persona files, and exact tutorial text surviving saves and later seed changes. The new tests first failed against the missing endpoints, then passed after implementation.

Browser checks used a separate workspace at `review-studio/.run/journey-browser-fixture`, temporarily served on port 4318:

- Saved an edit to the first journey's successful outcome.
- Saved multiline tutorial text through **Paste tutorial text** and **Save tutorial example**.
- Closed the test tab, opened a fresh tab, and confirmed both saved values appeared. The tutorial retained its line breaks.
- Inspected all three real journey details through the private Tailnet endpoint and the desktop layout. No test edits were made to the real journeys.

The fixture server and tabs are stopped/closed. The real local studio remains on port 4317 and the private URL above, open on the tutorial journey. Its `journeys.json` is version 1, status `agreed_starting_set`, contains three records and matches the seeded journey details.

Final SHA-256 checks confirm the existing review workspace is unchanged (`0d4b0daa9877daf20af3f0e5e760cc0536ed1532825fe36b77084e134c893275`) and the revised persona workspace is unchanged (`31e7446174b38a93aed6f660732df805b2bbd6831d0f8b662659598a55e15393`). The 47 catalog acceptances and 25 draft conversations are preserved.

These checks cover the local design workspace and saved examples. Automatic tutorial analysis, model-generated board comparisons and URL retrieval are not implemented in this step. No training run or shopper-app deployment was performed.

## Jobs to Be Done replacement — 2026-09-08

The new tab replaces Journeys in active navigation and groups nine editable buying jobs by the three personas. The build and all 19 studio tests passed. The added integration test saves nested current-tool entries and a purchase outcome, reopens the store, checks separation across personas, and confirms existing review/persona/journey files are unchanged. It first failed with a missing jobs endpoint and then passed after implementation.

In the isolated `jobs-browser-fixture` on port 4318, browser edits to a tool's friction and a trust requirement saved and survived refresh. The desktop layout was inspected, including persona cards, the three-job index and the current-alternatives table. The real private studio displays the new tab and nine seed jobs. The fixture tab and server were closed/stopped. Job edits remain research-informed drafts; they do not represent human acceptance or observed customer interviews.

## Buying-job conversations and source RAG · September 9

- TypeScript/Vite build passed; all 19 existing tests passed.
- Import validated nine persona/job groups, both branches and all 54 option presentations against the dated catalog; zero structural reference issues.
- Added 39 records, preserving all 203 existing records byte-for-byte at the record level, including 47 catalog acceptances. Local workspace version 186; backup retained.
- Browser: Conversations shows 18 new variants first, persona/job/branch controls, editable choice details and product links. Switching JT01-A to JT01-S changed the user reply and shortlist as expected. Source evidence view displayed the saved text, date and extraction metadata.
- RAG: 204 persistent chunks, 18 actual user-history retrieval probes, no reference-answer text indexed. Known ranking gaps documented in RETRIEVAL-REVIEW.md; no answer model, training or held-out score claimed.
