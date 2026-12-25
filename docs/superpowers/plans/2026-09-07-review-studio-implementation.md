# Review Studio implementation plan and progress

Approved through the user's “sg” on 2026-09-07. Spec: [Review Studio design](../specs/2026-09-07-retailer-review-studio-design.md).

## Scope and working choices

- Local-only code on `codex/review-studio`; preserve the existing uncommitted research and docs in this checkout. The new subsystem has its own entry points under `review-studio/`.
- The user's narrow-spike preference governs process: focused persistence/invalidation/submission tests and a UI walkthrough, without unrelated app tests, cleanup or a broad hardening pass.
- The installed default Node is 20.10; build and serve using the available bundled Node 24.19. Dependencies were installed from the existing lockfile. No dependency upgrade is required.
- No shopper server imports, production database, Gemini calls, training, push or Railway deployment. The approved Tailnet hosting uses a separate HTTPS listener.
- Working state: `research/retailer-review/adafruit-pi-20260907`. Fixtures use a separate temporary data directory and never approve real records.

## Shared contract

Types are defined in `review-studio/shared/types.ts`. Catalog record `data` is `{ offer: <normalized offer>, mapping: <mapping> }`; research/source/conversation records retain their existing JSON object shape. Record keys are `<kind>/<id>`.

HTTP contract (same origin):

- `GET /api/workspace` → `Workspace`.
- `POST /api/records/:kind/:id` body `SaveRequest` → updated `Workspace`.
- `GET /api/evidence/:kind/:id` → `Evidence` (raw catalog record or source capture).
- `POST /api/sources` body `{ expectedVersion, reviewer, data: { id, title, publisher, url } }` → updated `Workspace`.
- `POST /api/submissions` body `SubmissionRequest` → `SubmissionDetail`.
- `GET /api/submissions/:id` → `SubmissionDetail`.
- Errors return `{ error: string }` with a non-2xx status. Stale saved versions return 409 without discarding the browser draft.

There is no model input, inference endpoint or automatic task trigger. Source URLs and source captures remain separately attributed. Every new workspace begins with zero acceptances.

## Task 1 — storage, local API and handoff

- [x] Load the five existing inputs and construct records/dependencies; capture original input hashes.
- [x] Add focused tests for persistent edits/acceptance, dependent re-review and immutable partial submissions/readiness. Run against fixture storage only.
- [x] Implement versioned JSON save, decision/notes, dependency checks and reference validation.
- [x] Implement fixed-data raw/source readers, new sources and manual-correction provenance.
- [x] Save submission JSON, readable handoff and materialized effective inputs; supply a local processing CLI for listing, inspection and recording results/accepted exports.
- [x] Serve API/static client on loopback with explicit actor identity and mutation origin checks appropriate to a writable Tailnet app.

## Task 2 — review interface

- [x] Build the editorial five-view shell with live counts and training explicitly pending.
- [x] Add catalog search/filters, field editing, original record inspection and mappings.
- [x] Add six-category research editing and source capture/original-link review.
- [x] Add conversation editing, per-turn evidence focus, before/after, criteria and acceptance.
- [x] Add save/request-change/exclude controls, notes and partial submission/result display.
- [x] Keep tablet/mobile access usable; edits need explicit server-confirmed save.

## Task 3 — integration, verification and delivery

- [x] Add isolated Vite/TypeScript builds and start/stop scripts.
- [x] Run scoped type/build and persistence tests, then review integration against the spec.
- [x] Browser walkthrough with real read-only data and fixture edit/accept/submit cycle.
- [x] Recheck Tailnet routes, start the local helper hidden, publish dedicated HTTPS port 8444, verify URL and document precise reachability scope.
- [x] Record completed work, local submission processing instructions and generalization in README/roadmap. Keep original data acceptance unchanged.

## Progress notes

- Initial data counts: 47 catalog, 43 research, 27 sources, 25 conversations. Existing human reviews: zero.
- Frontend and backend can proceed independently against the shared contract; the root agent owns integration, launch and final review.

- Delivery completed: private HTTPS port 8444 targets the real local server on 4317. All 142 real records pending, zero submissions. The fixture server is stopped. See the Review Studio README and VERIFICATION.md for tested behavior and the automated discard-dialog limitation.
