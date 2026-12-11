# Issue #124 — work-based spoiler implementation impact audit

**Date:** 2026-12-11  
**Status:** Audit complete; implementation intentionally not changed  
**Audited ref:** `feature/48-spoiler-policy`  
**Policy authority:** `docs/agents/SPOILER_POLICY.md` and `docs/agents/SPOILER_VISIBILITY_MATRIX.json`

## Executive summary

The documentation now specifies a deliberately small work-based policy, but the integration branch's runtime, catalog normalization, validator, and most spoiler-specific tests still implement the superseded claim-level review model. The current central catalog boundary is a sound architectural foundation and should remain. The review lifecycle, per-edge authorization, old visibility vocabulary, and exact-value fingerprint exceptions should be retired in focused steps.

No runtime, schema, or catalog-data changes were made for this audit.

The active catalog currently contains 35 work records, 20 top-level field names, and 53 typed relationship records (all currently represented as required-prerequisite edges). `src/data/publications.json` is an empty array. The isolated #66 candidate is not imported by the application and records 52 relationship dispositions; it is not a current migration source because its inventory does not match the active catalog's present 53-edge structure.

## 1. Implementation map and classification

| Area | Current implementation | Disposition | Rationale |
|---|---|---|---|
| Central catalog boundary — `src/lib/catalog.js` | Keeps raw records private; exports identity-only work collections and value-returning accessors/projections. | **Keep, simplify** | Retain one place that decides which values and relationships consumers may receive. Replace review-contract evaluation with public / owning-work / rare all-of decisions. |
| Work metadata access | `getWorkMetadataValue` uses a field allowlist, synthetic review envelopes, claim eligibility, and visibility evaluation. | **Simplify** | Keep accessor-only consumption and unknown-field denial. Remove per-claim approval and review-snapshot requirements. |
| Safe-baseline fingerprints | `SAFE_BASELINE_FINGERPRINTS` and `SAFE_AS_IS_FIELDS` fingerprint exact title/system values. | **Remove after classification** | These are remnants of the prior narrow grandfathering contract. Apply the current editorial distinction—newcomer-safe public information versus work-protected detail—instead of exact-value hashes. Do not broaden public exposure without classifying the affected values. |
| Prerequisite display fingerprints | `SAFE_PREREQUISITE_EDGE_FINGERPRINTS` and `isPrerequisiteDisplayAuthorized` grant a narrow display exception to selected existing edges. | **Simplify / coordinate** | Keep required-prerequisite readiness and its spoiler-neutral title/link projection separate. Remove per-edge spoiler approval and fingerprint authorization. Coordinate any change to prerequisite semantics with #32; do not infer or alter readiness edges in this work. |
| Relationship access | `getVisibleWorkRelationships` validates each edge as an independently reviewed claim before exposing it. | **Remove as spoiler authorization; preserve relationship projections as needed** | Relationships are not a second authorization system. A relationship disclosure is public-safe or protected by its owning work; use all-of only for a genuinely cross-work disclosure. #32 owns required-prerequisite semantics; #33 owns optional/non-gating relationship semantics and presentation. |
| Visibility evaluator — `src/lib/visibility.js` | Supports `always`, `after_required_prerequisites`, `after_completion`, and `after_all_works_completed`. | **Simplify** | Replace with the current public / owning-work / explicit all-of model. Remove prerequisite-based spoiler thresholds. Preserve known-ID validation and fail-closed behavior. |
| Review lifecycle — `src/lib/review.js` | Defines factual and spoiler status vocabularies, snapshots, invalidation, claim creation, and normalization for works, publications, and edges. | **Remove as authorization machinery** | The current policy expressly rejects mandatory claim-level factual/spoiler review lifecycles. Preserve factual provenance/evidence as independent catalog information; do not delete useful source records merely because their review wrapper is obsolete. |
| Catalog validator — `src/lib/catalogValidation.js` | Combines structural/data validation with review-envelope, visibility-threshold, and nested-entry contracts. | **Simplify; preserve structural validation** | Retain IDs, field shapes, dates, measurements, provenance, relationship references, and graph integrity. Remove review status, stale-snapshot, per-entry authorization, and obsolete threshold validation. Add validation for the new small disclosure vocabulary and valid all-of references. |
| Work data — `src/data/works.json` | Plain source fields are wrapped at runtime into default-unapproved review envelopes; only fingerprinted safe fields and prerequisite edges bypass those envelopes. | **Investigate, then migrate** | There is no persisted work-based disclosure metadata yet. Classify each reader-facing value as newcomer-safe public or protected by its owning work; reserve all-of for genuine cross-work disclosures. Do not infer spoiler safety from field names alone. |
| Publication data — `src/data/publications.json` | Empty array; runtime contains review-aware publication and measurement accessors. | **Keep foundations; simplify if/when populated** | Preserve publication identity, containment, formats, access media, measurements, and provenance semantics. There is no active publication content to migrate now. Avoid maintaining unused claim-review machinery solely for a future empty-data path. |
| Isolated candidate — `src/data/candidates/issue-66-candidate.json` | Historical #66 candidate; not imported by app entry points or catalog consumers. | **Keep isolated for history; do not activate or use as migration input** | It encodes the superseded #59/#65 model and 52 neutral edge dispositions, versus 53 edges in the active catalog. Any future disposition work must reconcile against the current source and current policy. |
| Readiness and progress — `getStatus`, `getRequiredPrerequisiteIds`, `src/lib/actions.js`, `src/lib/storage.js` | Readiness uses typed required-prerequisite edges; explicit completion and normalized progress are maintained separately. | **Keep; coordinate with #32** | Preserve stable IDs, explicit completion, deliberate out-of-order completion, unmark/revocation, and local/cloud progress compatibility. Readiness, shelves, and prerequisite satisfaction must never grant spoiler visibility. |
| Search/filter/sort/group — `src/lib/filters.js`, `src/lib/moods.js`, `src/ui/filterOptions.js` | Builds derived results through catalog accessors; sort/filter options reflect currently returned metadata. | **Keep; simplify dependencies** | Continue deriving search text, facets, sorting, and grouping only from currently allowed values. Hidden values must not influence matches, option presence, order, or counts. |
| Rendering/navigation — `src/ui/bookViews.js`, `quickShelf.js`, `header.js`, `jump.js`, `render.js`, `controls.js` | Cards, details, tables, prerequisite pills, shelves, counts, accessible labels, and jump behavior use accessors or stable IDs. | **Keep; reverify after migration** | No raw-value fallback was identified in these inspected consumers. Preserve escaped rendering and refresh-on-progress-change behavior. Re-run surface tests against the new policy. |

## 2. Data and enforcement observations

### Active catalog shape

- `works.json` has 35 records. Its current top-level fields are identity, bibliographic/classification metadata, descriptive metadata, and typed relationships; the file does not persist the new public/work/all-of disclosure model.
- The active relationship inventory contains 53 edges, all currently typed as `required_prerequisite`. This is a structural count only; this audit makes no claim about the factual or editorial correctness of any edge.
- `publications.json` contains no records.
- The #66 candidate contains 35 work identities but only 52 neutral relationship dispositions. It remains inactive and must not be treated as an authoritative snapshot for a future migration.

### Current effective runtime behavior

`normalizeWorkReviewContracts` adds default `draft` / `not_reviewed` envelopes to ordinary source fields and relationship edges that do not already have review envelopes. `getWorkMetadataValue` then requires both factual verification and spoiler approval before returning those values. Consequently, the active branch currently relies on exact fingerprint exceptions for a narrow set of baseline values and prerequisite display; ordinary unwrapped metadata does not become visible merely because its work is complete.

This is a significant mismatch with the new policy: completion of the owning work should be the ordinary gate for its protected details, not one condition among two claim-level approvals. The migration must preserve intentional denial for unknown or unclassified disclosures without accidentally leaving all ordinary work details permanently hidden.

### Required invariants to preserve

1. **Explicit completion:** only a valid explicit completion record counts. Reading, up-next, unlocked, recommended, owned, or prerequisite status does not.
2. **Out-of-order completion:** a reader may explicitly complete any known work; do not infer a completion sequence.
3. **Immediate revocation:** accessors re-evaluate current completion state; unmarking a work must remove its protected values from every derived and rendered surface on refresh.
4. **Fail closed:** malformed progress, unknown work references, unknown disclosure levels, malformed all-of lists, and evaluator errors grant no visibility.
5. **All-of exception:** require a non-empty, unique list of known work IDs and every listed work explicitly complete. Keep it exceptional.
6. **Readiness independence:** prerequisite graph and status continue to answer whether a work is ready; they do not authorize its protected details.
7. **Provenance independence:** source evidence and factual confidence remain useful, but neither source quality nor a verification status grants spoiler authorization. Spoiler classification does not establish factual correctness.
8. **One boundary:** UI and derived-data modules continue to receive catalog values only through the central access layer. The client-delivered catalog is not confidential; this is an accidental-disclosure safeguard.

## 3. User-facing surface audit

The following surfaces were traced through their current consumers:

| Surface | Current path | Required disposition |
|---|---|---|
| Cards, detail disclosures, and table/list rows | `bookViews.js` calls catalog accessors for metadata and relationship projections. | Keep accessor-only rendering; test public and protected values before/after completion and after revocation. |
| Search text and results | `filters.js:getBookSearchText` builds text from accessor-returned fields before matching. | Keep; prove protected values cannot affect results. |
| Filters and option presence | `filterOptions.js` derives mood/system options and available sort choices from accessors. | Keep; prove hidden values cannot create options or facets. |
| Sorting and grouping | `filters.js` and `moods.js` consume accessors and fall back to stable catalog order when a value is unavailable. | Keep; hidden values must not influence order or grouping. |
| Counts and progress summaries | `header.js` and `quickShelf.js` use completion/readiness summaries, not descriptive metadata. | Keep; ensure no hidden metadata-derived count or group is introduced. |
| Quick shelf / suggested picks | `quickShelf.js` selects by readiness and labels via accessors. | Keep; selection may use readiness, but labels remain disclosure-gated. |
| Prerequisite pills and jump targets | `bookViews.js` renders the prerequisite projection; `jump.js` navigates by stable ID. | Keep readiness behavior under #32; verify that prerequisite labels remain neutral and do not expose protected target metadata. |
| Accessibility and DOM | Accessible completion labels use the title accessor; rendered values are escaped into text. | Keep; test text, accessible names, attributes, and navigation after policy migration. |
| Empty states and dialogs | Empty-state copy and current dialogs are static/neutral. | Keep; no separate metadata path identified. |
| Storage, cache, analytics, export, sharing, external integrations | Progress/theme storage exists; no catalog cache, analytics, export, or sharing feature was identified in the inspected app. | No new infrastructure or tests for absent capabilities. Revisit when such a feature is introduced. |

The inspected runtime has no separate suggestion index, detail-page module, tooltip/popover catalog surface, or catalog-derived page metadata. Do not create work for surfaces that do not exist.

## 4. Test disposition

### Keep the behavior, replace the old policy assertions

- Keep synthetic-only fixtures and neutral sentinels.
- Keep coverage for explicit completion, out-of-order completion, unmark/reset revocation, malformed progress, unknown work IDs, and readiness separation.
- Keep cross-surface checks for card/detail/table rendering, search, filters, sort/group behavior, quick shelves, navigation, accessibility, DOM output, and empty states.
- Keep structural graph, stable identity, progress persistence, provenance, and publication measurement validation where those concerns remain active.

### Retire or rewrite tests that encode the superseded policy

- `tests/review.test.js` and review-lifecycle suites: remove factual/spoiler status cross-products, stale review snapshots, per-claim invalidation, and per-entry approval requirements.
- `tests/issue-65-*` and `tests/issue-67-*`: retain only reusable synthetic surface and progress scenarios; rewrite assertions that require per-edge/per-character approval or old review states.
- `tests/visibility-surfaces.test.js`, `tests/catalog.test.js`, and `tests/spoiler-protection.test.js`: retain their useful boundary, fail-closed, readiness, and surface coverage, but replace old visibility vocabulary and fingerprint-exception expectations.
- `tests/catalogValidation.test.js`: retain structural, provenance, date, measurement, and relationship graph checks; remove review-envelope and old threshold contracts.

The historical #65/#66/#67 issues and their audit artifacts should remain as historical records. They should not be silently rewritten to make their old implementation requirements appear current.

## 5. Risks and unresolved decisions

1. **Classification is not automatic.** A field name does not establish that every value is newcomer-safe. Before exposing current metadata, decide which values are genuinely public and which belong to their owning work. Default new or uncertain detail to hidden.
2. **The active source and candidate differ.** The 53-edge active inventory and 52-edge #66 candidate/historical ledger must be reconciled structurally before any candidate or disposition artifact is reused.
3. **Prerequisite presentation needs a narrow safety check.** #32 owns the readiness graph; the new policy permits ordinary spoiler-neutral prerequisite guidance to remain. Confirm the displayed labels are safe without reintroducing per-edge authorization.
4. **Relationship semantics remain separately owned.** Do not use this migration to invent or reinterpret optional relationships; coordinate with #33 and the evidence work in #25.
5. **Publication paths are currently dormant.** Keep the useful bibliographic/provenance model, but avoid carrying obsolete claim-level authorization machinery forward for an empty publication catalog.
6. **Client delivery is not confidentiality.** The catalog remains inspectable in browser assets/runtime; do not add server-side secrecy infrastructure under this issue.
7. **Historical artifacts can mislead.** #59, #65, #66, #67, their tests, and older audit documents describe the superseded model. Current policy and the latest active catalog take precedence.

No unresolved issue requires blocking unrelated, independently safe work. The audit itself is not a blanket release gate.

## 6. Recommended implementation sequence

Create focused follow-up issues after maintainer review; do not begin implementation under #124.

1. **Work-based catalog access contract (runtime and validator).** Replace the old review/visibility evaluator with a small public / owning-work / explicit all-of decision at the existing catalog boundary. Preserve structural and provenance validation, stable work IDs, and the readiness API. Add synthetic unit tests for public visibility, owner completion, other-work denial, all-of, malformed input, out-of-order completion, and revocation. No real catalog reclassification in this slice.
2. **Active catalog disclosure migration.** Classify the existing 35 work records using the agreed work-based rules; migrate ordinary protected details to their owning work and mark only confirmed newcomer-safe values public. Reconcile all 53 active prerequisite edges against #32's current readiness model; do not change their semantics here. Preserve factual evidence/provenance and stable progress IDs. Add synthetic catalog and structural migration tests; keep the #66 candidate isolated unless separately reconciled and approved.
3. **Surface and legacy cleanup.** Update all consumers and tests to the simplified accessor contract, remove obsolete review/fingerprint machinery and superseded test assertions, and verify immediate revocation across cards, tables, search, filters, sorting, grouping, shelves, counts, navigation, accessibility, and DOM output. Keep publication accessors proportionate to actual data and preserve publication/provenance semantics.

Each step should have its own reviewable PR and targeted tests plus the full `npm test` and `npm run build` checks required by the repository. The sequence does not require a coordinated all-or-nothing release for unrelated work.

## 7. Audit boundary and verification

This was a read-only implementation and data-shape audit on `feature/48-spoiler-policy`. No source, schema, catalog values, candidate data, progress records, or release metadata were changed. No test or build command was run because this PR changes documentation only; implementation follow-ups must run both commands and report exact results.

**Conclusion:** preserve the central catalog boundary, stable identity/progress foundation, structural validation, factual provenance, and readiness separation. Retire claim-level review and per-edge spoiler authorization in small steps, replacing them with the work-based disclosure model now approved in #48.
