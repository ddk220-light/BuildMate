# BuildMate Review Studio — approved design

Date: 2026-09-07. Status: **approved and implemented as a local spike**. See [operation and access](../../../review-studio/README.md) and [verification](../../../review-studio/VERIFICATION.md). The sections below retain the approved design; actual human review and model runs are still pending.

Build a local workspace in which the user can inspect, edit and accept retailer data, research and reference conversations, submit a batch of decisions, and see the results after the assistant processes that submission. The user explicitly chose a saved local submission followed by returning to this task and saying **“process reviews”**. Submitting will not start a background agent.

This is a new review subsystem within the existing repository. It prepares the next conversational-baseline spike. Accepting a dataset does not launch training, run a model, or deploy BuildMate.

## 1. Recommended approach

Use a separate React/TypeScript review client and a small Hono local API, reusing the repository's installed stack. Run them through a dedicated local entry point. Persist review working state and submissions as local JSON files, alongside immutable research snapshots.

| Approach | Trade-off | Decision |
|---|---|---|
| Separate local review client/API in this repository | Purpose-built editing and provenance flow; reuses React, Vite, Hono and TypeScript | **Recommended** |
| Add an admin section to the existing shopping app | Shares its navigation, but couples review tools to the shopper backend and deployment | Defer until this workflow is demonstrated |
| Spreadsheet or generic document editor | Quick editing, but weak links between a conversation, source evidence, SKU and acceptance | Does not meet the central review workflow |

No new database server is needed for this single-reviewer spike. Browser storage may retain filters and selected item; saved edits, decisions and submissions live on the PC through the API.

## 2. Existing inputs and current boundaries

Paths below are relative to `D:/AI/BuildMate`.

| Input | Path | Initial contents |
|---|---|---|
| Retailer offers | `research/raspberry-pi-spike/2026-09-07/catalog-normalized.json` | 47 offers; 16 in stock, 21 out of stock, 10 unknown stock codes in the saved snapshot |
| Original API records | `research/raspberry-pi-spike/2026-09-07/raw-products/` | Original evidence for all 47 offers |
| Product identities | `research/raspberry-pi-rag/2026-09-07/offer-mappings.json` | 47 offer mappings to 17 families; SKU 2733 has tentative exact identity |
| Research cards | `research/raspberry-pi-rag/2026-09-07/corpus.json` | 43 cards in six categories |
| Sources and captures | `research/raspberry-pi-rag/2026-09-07/sources.json` and its referenced files | 27 primary sources; 17 direct captures and 10 partial web extracts |
| Reference dialogues | `research/raspberry-pi-conversations/2026-09-07/conversations.json` | 25 conversations, 150 messages, 75 authored assistant targets; all human review pending |

The current shopper server loads environment variables, injects the database adapter and includes Gemini-related application behavior. The review entry point will use its own routes and fixed local dataset paths; it will not import that server or its database module.

The initial review unit is `adafruit-pi-20260907`, labeled **Adafruit / Raspberry Pi & Pico / September 7 snapshot**. A dataset manifest holds these file paths and labels, leaving room for another snapshot or retailer later without building a connector system now.

## 3. Layout and visual direction

Use a calm editorial workbench: warm off-white surfaces, dark ink text, a restrained green acceptance color, amber for unresolved evidence, and visible text status labels. Favor readable long answers, compact lists and strong source attribution over decorative cards. Use a serif title paired with a clear locally available sans-serif body and monospaced SKU/record IDs. No remote font dependency is required.

Primary navigation: **Overview · Catalog · Research · Conversations · Submissions**. The selected retailer/category/snapshot stays visible in the header, together with **Submit review** and the current save state.

Desktop review layout:

```text
BuildMate Review Studio    Adafruit / Pi & Pico / Sep 7    Submit review
Overview   Catalog   Research   Conversations   Submissions
------------------------------------------------------------------------
Find / filter items     Editable conversation             Evidence
                       DEV04 — Home Assistant             Research cards
DEV01  Pending         User question                      Relevant SKUs
DEV02  Needs changes   Reference answer                   Source excerpts
DEV03  Accepted        User follow-up                     Open original link
DEV04  Reviewing       Reference answer                   Linked issues
...                    Expected behavior / review notes
------------------------------------------------------------------------
Previous / Next        Save draft    Request changes    Accept & next
```

At narrower tablet/phone widths, show the item list first, then a full-width editor with an Evidence tab/drawer. Saving and accepting should remain usable without horizontal page scrolling.

## 4. Screens and editing capabilities

### Overview

Show real counts by review status for catalog offers, research cards and conversations; a separate source-review count; open change requests; and submitted batches. Offer **Continue review** and **Review items needing changes**.

Show two distinct milestones:

- **Review batch ready for baseline:** included conversations and their necessary evidence/offer dependencies have current acceptance and no blocking change requests.
- **Training preparation:** dataset expansion, independent evaluation cases, base-model measurement and training configuration remain pending as appropriate.

The first milestone must not turn the second one green automatically. Initial acceptance counts are zero; successful structural checks and earlier agent-authored review labels do not count as human acceptance.

### Catalog

Search by name/SKU and filter by family, Linux/Pico, board/bundle, saved stock state and review status. Display the retailer listing separately from the hardware family and variant.

Selecting an offer shows the normalized record, mapped RAM/storage/wireless/header attributes, description, retailer link, source timestamp and related research/conversations. An expandable **Original API record** provides the captured raw fields.

Editable working fields include curated name and description, device/offer class, family/variant mapping, notes and manually corrected price/availability. Stable IDs, original raw values and original fetch timestamps remain immutable. Corrections carry their own author/time/reason and supporting source URL; they are visibly labeled **manual correction**, never represented as a new API fetch. An unknown stock code stays unknown unless the reviewer supplies independent verification.

Offer actions: **Save draft**, **Accept**, **Request changes**, **Exclude from this batch** with a reason. Bundle contents can be flagged for research rather than invented. SKU 2733 can be accepted as an accurately documented *unresolved* record, but cannot become a confirmed variant selection while identity remains tentative.

### Research

Provide the six existing category tabs and a hardware-family filter:

1. Board facts and variants.
2. Selection trade-offs.
3. Reference projects.
4. Software compatibility.
5. Required extras and total cost.
6. Constraints and unsuitable choices.

Each card editor separates **Source facts**, **Our guidance**, **Clarifying question**, **Limitations**, **Related families** and **Sources**. All are editable in the working copy. Display the catalog offers and conversations that use the card.

A shared source panel shows publisher, original URL, cited section, capture/check date, saved text and whether capture is partial. **Open original** opens the publisher page in a new tab; the saved excerpt remains available alongside it. Opening a URL is not itself source acceptance.

Allow source title/URL/section corrections and adding a manually entered source record to a card. A new or changed source URL is labeled **capture/research pending**; it does not inherit the previous URL's saved excerpt or verification. The user can submit a request to research/capture it when the assistant processes the batch. Automatic crawling is outside this UI's first version.

Cards and sources have their own review decisions so accepting a conversation does not silently accept all of its evidence.

### Conversations

Show all 25 existing dialogues with search and filters for project, intended action, review status and evidence gaps. Render each as a conversation, with **Reference answer** clearly identified as authored guidance. There are no actual model responses yet.

Allow editing user and assistant text, scenario title, stated constraints, intended action, selected/alternative SKUs, evidence-card references, acceptable alternatives, known gaps, and turn-level “must cover / must avoid” criteria. In the first batch, retain stable conversation IDs and the existing three exchanges; new dialogue generation and expansion are a subsequent step.

Clicking an assistant answer focuses its evidence and offer records in the right panel. Show the corresponding source facts and price/stock timestamps without forcing the user to leave the conversation. Provide a before/after view for edited text.

Review the complete conversation with **Save draft**, **Request changes**, **Accept & next**, or **Exclude** with a reason. The server records the reviewer, time and exact accepted content revision. An optional note can be attached to a specific turn; a change request is explicitly blocking, while an ordinary comment is informational.

### Submissions

Before submitting, show a concise summary of accepted/excluded items, edits, blocking requests and items not reviewed yet. Permit partial submissions; do not require the user to finish all 25 conversations in one sitting.

Clicking **Submit review** freezes the saved revisions and review decisions in a local batch, creates a readable handoff and returns a submission ID. Its confirmation says: **“Saved on this PC. Return to the Codex task and say ‘process reviews’.”**

The submission detail lists changed fields, comments, affected records, processing results and any items returned for the user's review. Batch states: **Submitted → Processing → Needs your review / Ready for baseline**. “Processing” is set only when processing actually begins, not when the user presses Submit.

## 5. Revision and acceptance rules

An item's working state is **Pending**, **Needs changes**, **Accepted**, **Excluded**, or **Needs re-review**. Opening an item is not a state change. A saved edit to an accepted item produces a new revision and makes its previous acceptance stale.

Acceptance stores the content revision plus the revisions of its referenced dependencies. A source correction affects its cards; card, offer or mapping changes affect conversations that cite those records. The UI lists the affected conversations and marks prior acceptance **Needs re-review**. A note that does not change evidence or content does not invalidate unrelated reviews.

An accepted conversation may still have dependencies awaiting review: show that plainly and keep batch readiness incomplete. Evidence does not need to prove an unsupported claim when the accepted response explicitly explains that the evidence is missing. Thus a correct refusal to guarantee battery duration can be accepted; a fabricated battery duration cannot.

For the included conversation subset, readiness requires:

- Each included conversation has current human acceptance.
- Its linked cards, cited source records and relevant catalog/mapping records have current review decisions sufficient for the claims being made.
- Every referenced ID exists; selected SKUs are among the referenced offers; a selected offer does not have an unresolved exact identity.
- No blocking change requests remain for that subset, and any changed dependencies have been re-reviewed.
- A submission/result manifest records the exact revisions and explicitly lists excluded/pending items.

Unreferenced catalog entries remain visible in catalog progress but do not block an otherwise accepted conversation subset. This is readiness for the local baseline, not a promise that the data is ready for a production model or a training launch.

## 6. Local persistence and handoff

Proposed folders:

```text
review-studio/
  client/                    React review interface
  server/                    Hono routes, dataset loading and review storage
  shared/                    Record types and validation schemas
  dataset.json               Labels and paths for this Pi snapshot
  vite.config.ts             Independent client build
  README.md                  Local start, Tailnet and processing instructions
research/retailer-review/adafruit-pi-20260907/
  workspace.json             Saved working records, decisions and revisions
  submissions/<id>/
    submission.json          Frozen changes, notes, decisions and base fingerprints
    REVIEW-SUBMISSION.md     Human-readable handoff
    effective/               Materialized data for exactly the submitted revisions
    result.json              Processing outcomes, unresolved requests and readiness
  accepted/<id>/            Reviewed exports and provenance for the next baseline
```

The original dated API records and corpus remain evidence. The studio presents effective data from those originals plus the saved working edits. JSONL and readable Markdown are exports, not competing editable sources.

Each saved revision includes entity type/ID, content, revision ID, prior revision, editor, time, reason and changed fields. Each acceptance includes accepted revision, reviewer/time and dependency revisions. Use server-confirmed saves and a visible unsaved/saving/saved/error state. If saving fails, retain the visible edit and do not show success. Save accepted content and its decision together; acceptance must never refer to a different revision from the one displayed.

The local API serializes writes. A submission captures one saved workspace revision; later browser edits do not alter that submission. Keep a revision check on saves so a second open tab cannot silently overwrite a newer revision. These are core requirements for trustworthy review, not a broader multiuser collaboration system.

When the user says **“process reviews”**, the assistant reads pending submissions from this folder. Direct user edits already exist in the submitted working data. The assistant resolves actionable research/change requests, records field-level outcomes in `result.json`, and materializes the accepted snapshot when ready. Any assistant-authored change to accepted content returns that affected item to the user for re-review; the assistant never signs human acceptance for its own revision.

The UI reads those results on refresh/return. The assistant updates the roadmap and exports reviewed data with revision provenance. Existing export scripts must consume the submitted/accepted snapshot explicitly; they must not accidentally regenerate exports from the old fixed source directory. Map current accepted conversations to the existing `human_reviewed` record with reviewer/time, while the batch manifest preserves exclusions and dependency revisions.

## 7. Local server and Tailnet access

Confirmed read-only on 2026-09-07: this PC is online in Tailscale as `dragonstar.tail82a190.ts.net`. Its existing Serve configuration uses HTTPS port 443 for several tools, plus a separate TCP forward. Nothing was changed during planning.

Proposed review backend: `http://127.0.0.1:4317`, serving both the built client and its API. Proposed private entry point: `https://dragonstar.tail82a190.ts.net:8444/`. **This is a planned URL, not a running service.** Recheck local port availability and the current Serve configuration during implementation.

Use a dedicated HTTPS Serve listener for the new endpoint. Tailscale documents private tailnet sharing, background Serve operation and selectable HTTPS ports. The implementation will verify the finished URL from a Tailnet connection and report whether remote-device access has actually been tested. The PC, review process and Tailscale must remain running; the first version supplies explicit start/stop instructions rather than installing a startup service.

The API binds to loopback and serves only the configured review dataset and its edits. Tailnet membership/access policy supplies the sharing boundary. Capture the Tailscale reviewer identity when supplied by Serve; for direct localhost review, require a reviewer name and label the identity as locally entered. No reviewer-account management is needed for this single-user spike.

Tailnet hosting was requested, but no Serve mutation is made in this planning step. The application has its own entry point and does not use the Railway database, Gemini credentials or the shopper deployment path. No training launch, public exposure or production change is part of the review UI.

## 8. Delivery sequence and acceptance demonstration

| Step | Concrete implementation | Demonstration |
|---|---|---|
| 1. Local data and edit round trip | Dataset manifest, Hono entry point, JSON review store and API; load existing record shapes | Show initial 47/43/27/25 counts and zero human acceptances; save one edit and read it after restart |
| 2. Catalog and research workbench | Search/filter, normalized/raw view, category editor and source panel | Find a Pico offer, inspect its original stock code; edit a card, open its source, see saved text and partial-capture label |
| 3. Conversation review | Three-pane editor, evidence/offer links, review notes and acceptance controls | Edit a reference answer, save and accept it; navigate away and back; change a dependency and observe re-review status |
| 4. Submit and record results | Batch summary, frozen local submission, readable handoff, processing-result view and accepted export | Submit a partial batch; read its exact changes from disk; record a processing result; show a request returned for review and a ready subset |
| 5. Private access and documentation | Build client, launch local API, add the dedicated Tailnet listener and update the roadmap | Verify the UI and an edit/save cycle through the served endpoint; provide the tested link and start/stop instructions |

Use a small fixture for the save/accept/dependency/submit round trip so testing does not accept the real user dataset. Also perform the review client's type/build check and one browser walkthrough. Broader load testing, concurrent-team workflows and unrelated shopper-app cleanup are deferred.

## 9. Product generalization checkpoint

The reusable parts are entity review, stable references, editable working copies, acceptance by revision, submission/result records and progress toward an explicitly named next step. These can apply to another retailer without changing what “accepted” means.

Retailer fields, hardware variant axes, research categories and conversation criteria remain domain-specific. Keep them in the dataset adapter/manifest and record definitions. A later Best Buy/laptop spike should validate those boundaries using actual data before introducing a connector framework or automated dataset generator.

Deferred: automatic background-agent processing, new AI-generated conversations, crawler refresh controls, model comparison/training buttons, account/role administration and public hosting. These are separate follow-up steps, not requirements for reviewing the existing Pi batch.

## References checked for this design

- Existing stack and app boundaries: `package.json`, `vite.config.ts`, `src/server/index.ts`, `src/server/db.ts`, `src/client/App.tsx`.
- Existing review/export format: `research/raspberry-pi-conversations/2026-09-07/conversations.json` and `prepare_dataset.py`.
- [React shared state](https://react.dev/learn/sharing-state-between-components).
- [Vite independent roots and builds](https://vite.dev/guide/build).
- [Hono Node server and static serving](https://hono.dev/docs/getting-started/nodejs).
- [Tailscale Serve](https://tailscale.com/docs/features/tailscale-serve) and [Serve command reference](https://tailscale.com/docs/reference/tailscale-cli/serve).
