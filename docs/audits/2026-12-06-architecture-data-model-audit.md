# Catalog Data Model and Application Architecture Audit

**Issue:** [#28 — Audit catalog data model and application architecture](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/28)  
**Audit date:** 2026-12-06  
**Baseline:** `main` at `3bf682084d9962b2a33d97527609e4e7f451bef3`  
**Scope:** Read-only implementation and structural-data review. No catalog prose or protected lore was used as evidence in this report.

## Executive summary

CosMap's current architecture is appropriately small for its present product: a vanilla JavaScript ES-module application, Vite build, pure-ish domain helpers, DOM-oriented UI modules, browser-local progress, and optional Supabase sync. There is no evidence that a frontend framework migration is warranted.

The largest design limitation is not the framework; it is the domain model. The catalog is a flat array of 35 work-like records. Its `prereqs` array is the operative reading-eligibility rule, while recommendation order and chronology are separate numeric conventions. The model has no explicit work/edition identity, narrative role, advisory-context relationship, per-field spoiler threshold, or provenance/confidence representation. This makes future changes likely to overload existing fields further.

The current locked-state implementation has meaningful safeguards across cards, table view, search, and progress actions. However, spoiler policy is duplicated across rendering and search, the complete catalog is shipped to the browser, and the current gating unit is the whole work's readiness status. The product should continue treating this as accidental-disclosure protection unless a deliberate server/data-separation decision is made.

Persistence is more mature than the catalog model: local-first behavior, legacy scalar-to-array compatibility, account ownership tracking, serialized cloud writes, stale-session guards, and per-user row-level security are present. The most important persistence gaps are the absence of an explicit versioned local-storage envelope and limited automated coverage of failure and account-lifecycle combinations.

**Overall recommendation:** first complete the source-validation work in issue #25; then agree a small, explicit domain-model design before implementing prerequisite semantics. Keep current vanilla JS/Vite and local-first architecture. Do not combine schema redesign, data correction, spoiler-boundary migration, and UI refactoring into one implementation.

## 1. Current-state architecture map

### Runtime and data flow

```mermaid
flowchart TD
  A[index.html: shell and modal markup] --> B[src/main.js: bootstrap]
  B --> C[src/data/books.json: bundled catalog]
  B --> D[src/state.js: shared in-memory state]
  B --> E[src/lib/storage.js: local-first progress]
  B --> F[src/lib/auth.js + supabase.js: optional auth]
  C --> G[src/lib/progress.js: catalog map and eligibility]
  D --> H[src/lib/actions.js: progress transitions]
  G --> H
  G --> I[src/lib/filters.js + moods.js]
  D --> I
  I --> J[src/ui/bookViews.js: cards/table]
  G --> J
  D --> K[src/ui/quickShelf.js + header.js]
  G --> K
  H --> E
  E <--> L[(localStorage)]
  E <--> M[(Supabase user_progress)]
  F <--> M
  J --> N[src/ui/controls.js: DOM events]
  K --> N
  N --> H
  N --> E
  O[Vite / GitHub Actions / Netlify] --> B
  P[Vitest tests] -. validates .-> G
  P -. validates .-> H
  P -. validates .-> E
  P -. validates .-> J
```

### Responsibility boundaries observed

| Area | Current implementation | Assessment |
|---|---|---|
| Catalog | `src/data/books.json` imported directly by `src/lib/progress.js` | Simple and fast; data schema is implicit and client-bundled |
| Domain rules | `src/lib/progress.js`, `actions.js`, `filters.js`, `moods.js` | Good separation from most DOM work; eligibility currently hard-wired to `prereqs` |
| UI | `src/ui/*`, `index.html`, `src/styles/main.css` | Clear enough for current scale; templates and event wiring remain DOM-centric |
| Shared state | `src/state.js` | One mutable object; UI and domain actions share it by convention |
| Persistence | `src/lib/storage.js` | Local-first with optional cloud sync; combines local storage, account ownership, queueing, and sync orchestration |
| Auth/config | `src/lib/auth.js`, `supabase.js`, Vite env vars | Optional integration; auth module owns UI binding as well as session lifecycle |
| Backend | `supabase/schema.sql` | One user-owned progress row, RLS scoped by authenticated user |
| Build/deploy | Vite, `.github/workflows/ci.yml`, `netlify.toml` | Automated test/build on CI and deploy build |

The current dependency direction is mostly understandable: UI calls domain actions and storage; domain helpers consume catalog data; storage calls the Supabase client. The main coupling hotspot is `controls.js`, which wires many controls, modal workflows, progress actions, persistence, feedback, and theme behavior. This is a maintainability concern, not a reason for a broad rewrite.

## 2. Catalog data-model assessment

### Verified structure

Structural inspection of `src/data/books.json` (without using catalog descriptions or lore values) found:

- 35 records and 20 top-level fields.
- Stable string IDs are present on all records; no duplicate IDs were found.
- All records contain `prereqs`, `unlockHints`, publication date, and the primary display fields.
- 52 prerequisite edges; no missing references, self-references, or duplicate prerequisite edges were found in the structural pass. The existing graph validator also has tests for cycles and a clean graph.
- `browseOrder` is unique across all records. `chronoOrder` has a shared rank used by six records, so its ordering semantics are not strictly a unique sequence.
- `startingPathOrder` is populated for seven records; the existing tests assert that curated path's identifiers and order.
- Publication dates use a consistent ISO date-shaped string. An explicit `publicationDatePrecision` is present for five records and absent for the remaining 30; the renderer treats absence as day precision.
- `hours` (numeric) and `length` (display string) coexist, creating two representations of reading duration/size.
- The catalog uses free-form strings for series, world, era, format, and recommendation grouping. There is no separate series entity or normalized work/edition relationship.
- There are no catalog-level source URLs, verification dates, confidence values, or provenance classifications.

These are structural observations, not a canon/source verification. Issue #25 remains the correct place to establish the accuracy and evidentiary status of catalog claims.

### Strengths

- Stable IDs and explicit prerequisite references make the current graph inspectable.
- Core fields are consistently present across the current 35 records.
- Recommendation order, browse order, and chronology are not all collapsed into one field.
- Month-level publication precision is representable without forcing the UI to display a specific day.
- Reader-facing discovery metadata (moods, world, length) is separate from protected entity/connection metadata.
- The current catalog is small enough to validate deterministically in tests.

### Gaps and overloaded concepts

1. **`prereqs` conflates relationship semantics.** At runtime it means “must be completed for this item to become ready.” It cannot independently express narrative independence, advisory context, optional series progression, or a spoiler threshold. A record with no prerequisites is not necessarily a standalone work.
2. **Readiness is also the spoiler gate.** `getStatus` derives completed/unlocked/locked from completion and `prereqs`; filters and renderers use that status to decide whether connection metadata is searchable or visible. This couples reading access to metadata disclosure.
3. **No work-versus-edition distinction.** Each record is treated as a single book/work with a single ID. Format is a property, but edition identity, alternate editions, collections, omnibus membership, and work-level equivalence are not modeled.
4. **Series data is denormalized.** `series` is a display string, without a stable series ID or explicit series order. Series membership and reading sequence therefore rely on conventions or other ordering fields.
5. **Chronology and recommendation semantics are underspecified.** Numeric `chronoOrder`, `browseOrder`, `startingPathOrder`, and `recommendationGroup` are distinct but have no schema-level explanation, precision, source, or tie-breaking contract. The existing shared chronology rank reinforces the need to document whether ties are meaningful.
6. **Publication precision is implicit for most records.** Absence currently means day precision in `formatPublicationDate`; this default is not explicit in the data contract.
7. **Duration is duplicated.** Numeric `hours` drives sorting while `length` is rendered. No invariant ensures the display label and numeric estimate remain aligned.
8. **Provenance and uncertainty are absent.** The app cannot distinguish sourced factual metadata from editorial recommendations, fan interpretation, approximate estimates, or claims awaiting review.
9. **No explicit validation schema.** Tests check selected invariants, but there is no single catalog contract covering required fields, types, allowed enums, optionality, date precision, order uniqueness/ties, or cross-field rules.

### Candidate target-state concepts

Treat these as design candidates, not a prescribed schema:

| Concept | Purpose | Design guidance |
|---|---|---|
| Work identity | Stable identity for a narrative work | Keep a stable work ID independent of edition/format |
| Edition / manifestation | Format, publisher, edition-specific metadata | Add only if edition-level behavior or discovery is genuinely needed; avoid premature modeling |
| Narrative role | Standalone, entry point, continuation, companion, reference, collection, etc. | Editorial classification; must not itself imply a prerequisite |
| Required reading dependency | A directed edge that controls readiness | Explicit relation type and safe reader-facing reason; only genuine required groundwork belongs here |
| Recommended context | Optional edge or recommendation with a safe explanation | Must never lock access; rank/strength may be useful if curated recommendations need ordering |
| Spoiler policy / threshold | Governs visibility of a protected field or relationship | Separate from reading eligibility; define threshold vocabulary and evaluation policy centrally |
| Recommendation path | Named editorial path with position and rationale | Keep explicitly editorial; support multiple paths if product need emerges |
| Chronology placement | Relative chronology with tie/uncertainty support | Model as a separate ordering domain; document ties, unknowns, and confidence |
| Provenance assertion | Source, access date, claim/field, evidence class, confidence, review status | Keep internal/editorial; do not expose source notes through reader-facing metadata by default |
| Controlled taxonomy | Series, world/system, format, tags, mood | Normalize only where stable identity, filtering, or validation benefits outweigh added complexity |

Avoid adding every concept as a top-level field on every record. Relationships that have their own semantics, evidence, or spoiler policy are better represented as typed edges or small related records.

### Recommended conceptual separation

At minimum, keep four independent questions answerable:

- **Narrative role:** What kind of work is this in its story/series context?
- **Required prerequisites:** What must be completed before CosMap considers it ready?
- **Recommended context:** What might enrich the experience but is not required?
- **Metadata visibility:** At what progress threshold may a particular protected detail be shown?

A zero-length required-prerequisite list should mean only “no modeled required dependency,” not “standalone.” A narrative-role classification should answer the latter. Do not infer one from the other.

## 3. Reading logic and spoiler-protection assessment

### Reading eligibility and progress

- `src/lib/progress.js:getStatus` returns completed first, then checks every `book.prereqs`; an item is unlocked only when all referenced IDs are completed.
- `getMissingPrereqs` resolves the missing IDs to catalog records for the UI.
- `src/lib/actions.js:normalize` deduplicates and filters progress IDs, removes unknown/completed/locked shelf entries, enforces mutually exclusive shelves, and converts legacy scalar shelf fields to arrays.
- `setCompleted` blocks a new locked completion unless the caller passes `allowLocked`; it preserves previously recorded out-of-order completions.
- `toggleReading` and `toggleUpNext` share a helper that only allows unlocked works and moves an item between shelves.
- `src/ui/controls.js` uses an in-app modal before invoking the locked-completion override.
- `src/ui/quickShelf.js` derives recommendations from currently unlocked works and prioritizes the reader's current/up-next selections.

**Assessment:** The key progress invariants are centralized in `actions.js` and covered by tests. The main conceptual weakness is that eligibility is hard-coded to one relationship type. The public API also relies on a caller-supplied boolean-style override; as more actions are added, consider a narrowly named domain command for deliberate out-of-order completion rather than allowing arbitrary callers to set an option.

### Recommendations, chronology, and sorting

- `src/lib/filters.js` applies tabs, mood/world filters, and search, then sorts by readiness, curated recommendation, chronology, publication date, duration, or browse order.
- Recommendation sorting uses `startingPathOrder` and falls back to `browseOrder`; this is a curated ordering, not a dependency graph.
- Chronology sorting directly compares `chronoOrder`; ties have no explicit secondary chronology rule, so stable input ordering may determine the result.
- Publication sorting compares ISO date strings and uses browse order as a tie-breaker.
- Duration sorting uses numeric `hours`, while the UI displays `length`.

**Assessment:** The separate sort modes are useful and should remain separate. Add explicit documentation/tests for chronology ties, recommendation semantics, and duration consistency. Do not use chronological or publication order as a substitute for required prerequisites.

### Metadata exposure paths traced

| Surface | Current behavior | Assessment / remaining concern |
|---|---|---|
| Card view | `renderCardLoreSection` shows prerequisite pills and `unlockHints` for locked records; connection/entity fields are rendered only when not locked | Central helper reduces divergence; safety of each hint remains an editorial data-quality question |
| Table view | `renderListTieInsCell` delegates to locked hints when locked and connection text otherwise | Same policy, but unlocked connection text is inserted without HTML escaping (see risk register) |
| Search | `getBookSearchText` excludes entity/connection fields for locked records | Positive safeguard; other visible fields, including `vibe` and hints, still need spoiler-safe editorial review |
| Filters and sorting | Use readiness and visible category fields; no protected connection fields are used as filter dimensions | No direct protected-field filter leak found in inspected implementation |
| Quick shelf / suggestions | Only currently unlocked works are selected; title and series are rendered | No locked-record suggestion path found |
| Prerequisite navigation | Missing prerequisite titles are shown and rendered as jump buttons | Deliberate disclosure of required groundwork; safe-title policy should be explicit in target design |
| Progress summaries | Aggregate counts only | No catalog detail exposure |
| Empty states | Generic messages and counts | No catalog detail exposure observed |
| DOM attributes / navigation | IDs are used for jump/action targets; no protected lore values are placed in these attributes in inspected paths | Continue to avoid putting protected metadata into data attributes, labels, page metadata, logs, or analytics |

**Important boundary:** `books.json` is imported by browser code and bundled to the client. UI gating is therefore an accidental-disclosure safeguard, not a security or confidentiality boundary. A user can inspect downloaded assets or runtime data. Current safeguards still have product value and should be consistent, but they cannot promise secrecy against deliberate inspection.

**Recommendation:** Do not build server-mediated gating as part of this audit. First define field-level visibility semantics and decide which metadata truly needs protection. Then make a separate product/architecture decision on whether the operational cost of server-mediated delivery is justified.

## 4. Application architecture assessment

### What is working

- Vanilla ES modules and Vite are proportionate to the current app size and avoid framework/runtime overhead.
- Business rules are mostly isolated in `src/lib`, which makes them testable without a browser.
- DOM rendering is separated into `src/ui` modules.
- Shared escaping helper exists and most dynamic template content uses it.
- Build and test commands are simple and consistently invoked by Netlify and CI.
- No circular module dependency was evident in the inspected import paths.

### Coupling and complexity

- `src/ui/controls.js` is the main orchestration hotspot: it handles filter/view controls, feedback, progress mutations, two modal workflows, and theme persistence.
- `src/lib/storage.js` combines local storage, migration, account ownership, revision tracking, cloud save queues, and cloud hydration. Its complexity is justified by real race conditions, but future changes should preserve the focused tests around these guarantees.
- `src/lib/auth.js` combines Supabase session lifecycle and direct DOM updates. A small future separation between auth/session orchestration and account UI would reduce coupling if account features grow.
- `src/lib/progress.js` imports the JSON catalog directly and exports `BOOK_MAP`; this is convenient now but makes the catalog the implicit global repository. A small catalog access/validation boundary may become useful when typed relationships or alternate metadata payloads are introduced.
- `src/state.js` is a mutable shared object passed into actions and UI. This is simple, but state transitions are convention-based rather than enforced through a single application service.

**Recommendation:** Preserve the current architecture. Refactor only when a concrete feature requires a new boundary (for example, a catalog repository/validator for schema evolution). Do not introduce a framework or generalized state-management library for this work.

## 5. Persistence, accounts, and privacy

### Verified behavior

- Local progress is stored under a fixed key and normalized to arrays on load; legacy scalar `readingId` / `upNextId` values are accepted.
- Local storage failures and malformed JSON are caught; the app can continue without successful local persistence.
- Saves update local storage first, then queue an optional cloud upsert for the active user.
- Cloud writes are serialized per user, tagged with revisions, and guarded by active-user checks.
- Cloud hydration checks a session generation and local revision so stale account responses and concurrent local edits do not overwrite current state.
- Account ownership and per-user pending-sync markers are stored locally.
- Supabase uses the browser publishable key and persistent session settings; the project guidance explicitly forbids a service-role key in client code.
- `user_progress.user_id` is a primary key referencing `auth.users`; RLS select/insert/update policies constrain rows to `auth.uid() = user_id`.
- There is no delete policy in the checked-in schema. The product's progress reset writes empty progress collections; it is not an account-data deletion feature.

### Gaps and risks

- The local storage key's `v3` suffix is a version hint, but the stored object has no explicit schema version or migration dispatcher. Migration logic is currently embedded in normalization.
- Tests cover legacy shape, malformed data, account-switch races, concurrent local edits, and serialized saves. They do not comprehensively cover storage quota failures, cloud read/write errors and retry recovery, sign-out during every sync phase, or first-login/anonymous-progress import permutations.
- Cloud progress is an array-of-text snapshot with no server-side catalog ID validation or revision/conflict model beyond client queueing and timestamps. RLS provides account isolation, not semantic validation.
- Local browser storage is not a strong confidentiality boundary on a shared device. The account-owner marker helps avoid cross-account carryover but is not an encryption mechanism.
- Deleting a user account cascades the cloud progress row through the foreign key; local browser data lifecycle is separate and should be made clear in product behavior.
- No explicit data export or account deletion workflow was identified in the inspected app modules.

**Recommendation:** Keep local-first behavior. Add a versioned storage envelope and a migration registry when the next persisted shape change is introduced, rather than undertaking a standalone migration solely for abstraction. Add focused failure-path tests before materially changing sync logic. Clarify product expectations for local progress cleanup on sign-out and account deletion.

## 6. Testing and data-quality assessment

### Existing coverage

The checked-in Vitest suite covers:
- unique catalog IDs and selected starting-path assumptions;
- prerequisite references and self-reference checks;
- status and missing-prerequisite behavior;
- locked completion override and shelf restrictions;
- normalization, legacy progress shape, and mutually exclusive shelves;
- spoiler-safe card/table helpers and search-field exclusion;
- prerequisite graph missing/self/duplicate/cycle detection;
- local storage compatibility and malformed input;
- selected cloud sync race and ordering scenarios;
- mood mapping and feedback URL construction.

CI runs tests and a Vite production build on pushes/PRs to `main`; Netlify also runs tests before building.

### Concrete gaps

- No single schema validator checks required fields, types, controlled values, date precision, and cross-field invariants.
- No tests assert that `publicationDatePrecision` is explicitly present or that missing precision is handled intentionally for every record.
- No tests cover `chronoOrder` ties or verify that chronology has a documented, deterministic tie-breaker.
- No test validates consistency between `hours` and `length`.
- No tests cover every visible metadata field's locked-state policy or the spoiler-safety of `vibe` / `unlockHints` as editorial content. Those checks need safe review, not automated semantic claims.
- UI regression tests do not exercise full rendered DOM flows for card/table/search/navigation/empty states together; current tests focus on helpers.
- Sync tests cover important races but not the complete matrix of network errors, local storage failures, sign-out, and account transitions.
- CI uses `npm install` rather than `npm ci`; using the lockfile-deterministic install would improve reproducibility.
- The source guidelines describe provenance expectations, but the catalog has no corresponding structured place to record that information.

### Safe validation strategy

Use synthetic catalog fixtures with non-lore identifiers and sentinel protected tokens. Validate field shapes, relationship integrity, sort semantics, and rendering policy without reading or printing catalog prose. For real catalog facts, use issue #25's source hierarchy and report only spoiler-safe status and evidence references.

## 7. Prioritized risk register

| ID | Severity | Evidence / affected area | User impact | Recommended treatment |
|---|---|---|---|---|
| R1 | High | `prereqs` is the sole readiness relation in `progress.js`; issue #25 identifies mixed semantics | Incorrectly locked or prematurely ready recommendations as catalog relationships evolve | Agree typed relationship semantics before any prerequisite redesign |
| R2 | High | Readiness status also gates protected metadata in `filters.js` and `bookViews.js`; all catalog data is client-bundled | A reader may see metadata at a threshold that is too early, or infer that readiness and spoiler safety are identical | Define independent metadata visibility thresholds; retain client-side limitation explicitly |
| R3 | High | No source/provenance/confidence fields in catalog | Editorial guidance or uncertain claims can be mistaken for verified fact; future corrections are hard to audit | Design claim-level provenance and review status; populate after issue #25 verification |
| R4 | Medium | `renderListTieInsCell` returns unlocked `crossovers` without escaping | Malformed catalog text could inject markup into the table view | Escape the unlocked value; add a focused synthetic XSS regression test in a separate implementation issue |
| R5 | Medium | `vibe` and `unlockHints` are visible for locked works; no field-level editorial safety validation | Potential accidental disclosure through descriptive copy even though connection/entity fields are gated | Define approved-safe field policy and add maintainer review/checklist; avoid automated lore inference |
| R6 | Medium | Publication precision is explicit on only five records; absence means day | UI may imply false precision if a date is only known to month/year | Make precision explicit or define a documented schema default; reconcile through issue #25 |
| R7 | Medium | Chronology has a shared numeric rank for six records and no explicit tie contract | Ordering may be surprising or dependent on input order | Define chronology tie semantics and deterministic secondary ordering |
| R8 | Medium | Local storage has embedded migration logic but no explicit schema version; sync code owns several responsibilities | Future progress-shape changes may become brittle; failure cases may be difficult to diagnose | Introduce versioned envelope/migration registry with next persistence change; expand failure-path tests |
| R9 | Low | `hours` and `length` represent related information independently | Display and sorting may disagree | Choose a canonical numeric estimate and derive the display label, or validate both |
| R10 | Low | `controls.js` centralizes many unrelated event workflows | More features may make event wiring harder to maintain | Split only along concrete responsibility boundaries when needed |
| R11 | Low | CI uses `npm install` despite a committed lockfile | Builds may resolve dependencies less deterministically | Switch CI install step to `npm ci` in a small workflow-only issue |

Severity reflects architectural/user risk, not confirmed catalog inaccuracies. R4 is a code-level safety defect identified by inspection; it is not evidence of an exploitable deployed payload.

## 8. Target-state recommendations and decisions confirmed

### Confirmed product and data-model decisions

The maintainer reviewed the audit's design questions on 2026-12-06 and confirmed the following direction. These decisions define the target model; they do not authorize implementation or catalog changes in this audit PR.

1. **Narrative roles are multi-valued.** A work may have more than one controlled narrative role (for example, a work may be both standalone and an entry point). Roles describe the work's narrative function and do not create reading dependencies.
2. **Relationships have distinct semantics.**
   - **Required prerequisite:** a hard dependency that controls readiness.
   - **Recommended context:** optional preparation that may improve the experience but never blocks access.
   - **Related work:** an informational association with no implied reading order.
   Each relationship may carry a spoiler-safe explanation and its own provenance/confidence and visibility policy where appropriate.
3. **Spoiler visibility is independent of readiness.** Use a conservative default, with explicit granular exceptions where a later threshold is justified. Unlocking or completing a work must not automatically expose every metadata field or relationship.
4. **Provenance is structured editorial metadata.** Track source, evidence type (explicit, inferred, or editorial), confidence, verification date, and review status. Editorial recommendations and inferred claims are valid data, but must not be represented as official/canonical facts.
5. **Reader-facing entries should represent the work readers intend to read; acquisition information should explain what to obtain.** Keep individual stories and books as the primary journey entries. Represent collections/anthologies as publications that contain works, rather than forcing a collection to become a separate journey stop. A work may be available as a standalone publication and also appear in a collection. Story cards should identify other publications containing the work (including *Arcanum Unbounded* where verified), while the collection's contents should be unambiguous. Prefer the most commonly encountered/practical acquisition format for the primary display, without implying universal retailer or library availability.
6. **Preserve and evolve the current architecture incrementally.** Keep vanilla JavaScript, Vite, Vitest, local-first progress, and optional Supabase sync. Split work into small, testable issues rather than undertaking a broad rewrite.

### Additional architecture recommendations

- Keep a stable work identity independent of publication/edition identity. Model publication containment only to the degree needed to answer “what can I buy or borrow that includes this work?” Defer detailed edition/manifestation modeling unless edition-specific behavior becomes necessary.
- Use a central pure policy evaluator for metadata visibility. Cards, table view, search, filters, accessibility labels, navigation, and quick-shelf surfaces should consume the same decision.
- Keep chronology, publication order, recommendation paths, and required prerequisites as separate concepts. Document chronology ties and deterministic sorting behavior.
- Treat client-side spoiler gating as accidental-disclosure protection only; the full catalog remains available in the browser bundle. Server-mediated delivery remains a separate future architecture decision.
- Preserve local-first progress and account isolation. Add a versioned storage envelope/migration registry when a persisted shape change warrants it, and strengthen failure-path tests without redesigning Supabase pre-emptively.

## 9. Recommended follow-up plan: nine scoped issues

The audit should lead to **nine focused follow-up issues**, in addition to the already-open source-validation issue #25. This is a deliberate balance: each issue has a coherent deliverable and test boundary, while the work remains small enough to review and validate independently. The issues below are a recommended breakdown, not issues created by this audit PR.

### 1. Define and approve the target catalog domain model

Document the work/publication distinction, multi-valued narrative-role taxonomy, relationship types, spoiler-threshold vocabulary, provenance shape, chronology/recommendation semantics, and migration mapping from current fields. Include safe examples and explicit non-goals. This is a design-only issue; no runtime or catalog behavior changes.

### 2. Add a machine-checkable catalog schema and validator

After issue 1 is approved, define the catalog contract and add structural validation to tests/CI. Cover required fields, controlled values, typed relationship targets, publication containment references, date precision, ordering rules, and provenance shape. Validate the existing catalog without silently changing its meaning; use synthetic, spoiler-neutral fixtures and identifier-only diagnostics.

### 3. Migrate readiness to explicit required-prerequisite relationships

Replace the implicit prereqs contract with the approved typed required relationship while preserving current intended unlock behavior, existing progress IDs, and deliberate out-of-order completion. Keep narrative roles independent from readiness; do not infer “standalone” from an empty prerequisite list. Add graph and regression tests.

### 4. Add recommended-context and related-work relationships

Introduce the two non-gating relationship tiers, with safe reader-facing explanations and optional priority where needed. Verify that neither tier affects readiness, progress actions, or locked-state completion. Populate only relationships supported by issue #25 or explicitly approved editorial review.

### 5. Centralize spoiler metadata visibility

Implement the conservative-by-default visibility policy with explicit granular exceptions. Apply it consistently to cards, table view, search, filters, sorting, navigation, quick shelf, accessibility text, and empty states. Add synthetic tests proving that protected values do not leak through alternate UI paths; document the client-bundle limitation.

### 6. Model publications and work containment for acquisition guidance

Keep individual works as the primary reading-journey entries. Add the minimum publication/collection representation needed to show where a work can be acquired or borrowed, including standalone and anthology appearances. Show “also included in” information within the relevant story card; use a practical primary acquisition format without claiming universal availability. Verify *Arcanum Unbounded* contents and alternate publication details through issue #25's evidence process before changing real catalog data.

### 7. Add provenance records and apply approved source-audit corrections

Use issue #25's reviewed findings to populate source, evidence type, confidence, verification date, and review status. Distinguish explicit facts, inferences, and editorial recommendations. Apply only approved corrections, and keep sensitive source explanations and plot context out of public-facing fields and GitHub artifacts.

### 8. Harden local progress persistence and account lifecycle coverage

Introduce a versioned local-storage envelope and migration registry when aligned with the new data contract, then expand tests for storage failures, cloud read/write errors, sign-out, account switching, and anonymous-progress import. Preserve local-first operation and per-account isolation; do not expand Supabase schema without a concrete requirement.

### 9. Fix focused UI/data-safety gaps and add cross-view regression coverage

Escape unlocked table connection text in renderListTieInsCell and add a synthetic HTML-injection regression test. Add integration-style coverage to verify consistent metadata visibility across card, table, search, navigation, and other exposed surfaces. Keep this issue separate from the domain-model migration.

### Dependency and sequencing

Recommended sequence:

- **Evidence input:** issue #25 source validation (already open).
- **Design and contract:** issue 1 → issue 2.
- **Core semantics:** issue 3 and issue 4 after the approved model/validator; issue 5 after the visibility vocabulary is approved.
- **Acquisition model:** issue 6 after the work/publication concepts are defined; use issue #25 evidence for real collection contents and publication claims.
- **Catalog evidence migration:** issue 7 after issue #25 review and the schema contract.
- **Independent hardening:** issues 8 and 9 can be scheduled separately once their focused scopes are agreed; issue 9 should not be bundled into the relationship migration.

Do not combine all nine into one implementation branch. Each issue should have its own acceptance criteria, tests, and PR, with branches cut from the latest main in accordance with docs/agents/GITHUB_WORKFLOW.md.

## 10. Validation performed and limitations

- Inspected the active issue, issue #25 context, required agent guidance, source modules, UI modules, storage/auth/Supabase code, tests, package scripts, CI workflow, and Netlify build configuration.
- Performed a structural-only catalog check: record/field presence, ID uniqueness, prerequisite-reference integrity, duplicate/self edges, and ordering/date-shape summaries. No catalog descriptions or protected lore were used in the report.
- Existing tests were reviewed but **not executed** in this audit environment. No claim is made that `npm test` or `npm run build` passed.
- No external canon/source verification was performed; that remains issue #25's scope.
- No code, catalog values, schema, or runtime behavior was changed.

## Appendix: key implementation references

- `src/data/books.json` — catalog records
- `src/lib/progress.js` — catalog map, readiness, missing prerequisites, graph validation, summary
- `src/lib/actions.js` — progress normalization and transitions
- `src/lib/filters.js` — search visibility, filtering, sorting
- `src/ui/bookViews.js` — card/table metadata presentation
- `src/ui/controls.js` — event wiring and confirmation modals
- `src/ui/quickShelf.js` — unlocked suggestions and progress summary
- `src/lib/storage.js` — local storage and cloud synchronization
- `src/lib/auth.js`, `src/lib/supabase.js` — auth lifecycle and client setup
- `supabase/schema.sql` — user progress table and RLS
- `tests/progress.test.js`, `tests/actions.test.js`, `tests/spoiler-protection.test.js`, `tests/storage.test.js`, `tests/storage-sync.test.js` — current domain, protection, and persistence coverage
- `.github/workflows/ci.yml`, `netlify.toml`, `package.json` — validation/build pipeline
