# Minimal Studio review

9 September 2026. [Open the local Studio](https://dragonstar.tail82a190.ts.net:8444/).

The user requested a much simpler review surface. Conversations now show one example at a time: the user opener, an optional clarification/reply, and three options. The conversation ends there. Technical identifiers, evidence panels, revision comparisons, criteria and selection/confirmation turns are absent from the main screen.

Use **Edit** for text changes, **Add feedback** for a change request, and **Accept** for the displayed version. The Answered/Skipped buttons compare variants of the same opener. Product links remain visible; source links are behind a closed **Sources** disclosure. The primary navigation is Catalog, Personas, Jobs to Be Done and Conversations; Research and Submissions are under More.

Jobs show the situation, success goal and current tools. Research and editing details are closed by default. Persona content and all nine saved jobs are preserved. This follows the principle of showing the essential task first and revealing secondary information on demand. [NN/g: progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/).

## Data and verification

- Fourteen current examples now use `three_options_v2`: four with two messages and ten with four messages. Every example ends with exactly three options. No user-selection/confirmation messages remain in this current set.
- Introductory answer text is shorter. Option facts, constraints, source references and historical revisions remain saved. All 47 catalog approvals and 235 unrelated records were preserved. Backups precede the content and policy changes.
- The review validator and replay exporter accept the new end-at-options contract. All 14 conversations validate; their 24 assistant turns produce replay cases. Historical v1 data retains its original format.
- TypeScript/Vite build passes. All 21 existing/new Studio tests pass, including direct/clarified endings and rejection of appended selection turns.
- Browser smoke checks in an isolated local workspace confirmed conversation edits survive reload, acceptance saves, and skipped-branch feedback saves. No real record was accepted or changed by these tests. The real jobs and conversation layouts were visually inspected.
- Source/RAG content was not regenerated and training was not started.

Current saved content lives in the local Review Studio workspace; `conversations.json` here records the delivered revision. `migration.json` and `replay-smoke.json` record the data checks. Earlier dated research folders remain historical. Do not regenerate from them over later human edits.

## Product checkpoint

The minimum review surface is **read → optionally edit or leave feedback → accept**. Keep evidence lineage and export metadata in storage. Add controls back only when a concrete review need requires them; apply the same separation when the catalog moves to another retailer.
