# Issue 67 synthetic surface verification — final crosswalk candidate

**Status:** Milestones 1–3 are complete. This is the integrated milestone 4 crosswalk candidate after the #65 per-character enforcement prerequisite merged. Final sign-off remains pending end-to-end verification, full CI evidence, and maintainer review.

All fixtures and sentinels are fictional and neutral. No catalog prose, real work-specific claims, or relationship explanations may appear in tests, diagnostics, screenshots, or GitHub artifacts.

## Enforcement contract

- `src/lib/review.js` validates independent factual and spoiler-review dimensions, exact snapshots, and supported visibility requirements.
- `src/lib/visibility.js` evaluates completion requirements against known work IDs and fails closed for malformed completion inputs or requirements.
- `src/lib/catalog.js` is the sole value-returning catalog access boundary; public work collections expose identity only.
- Consumer modules must use catalog accessors rather than raw protected fields. Readiness and prerequisite display remain distinct from spoiler authorization.
- Filter and sort controls must be populated from currently authorized metadata, not merely from static catalog categories or raw values.

## Policy-matrix test crosswalk

| Matrix requirement | Synthetic verification |
|---|---|
| Every visibility vocabulary value | `tests/issue-67-review-lifecycle.test.js`; `tests/visibility-surfaces.test.js` |
| Unclassified and unknown fields default hidden | `tests/visibility-surfaces.test.js`; `tests/catalog.test.js` |
| Unknown relationship type hidden | `tests/issue-67-relationship-readiness.test.js`; `tests/issue-67-deferred-relationship-deny.test.js` |
| Missing/malformed policy and review state hidden | `tests/issue-67-review-lifecycle.test.js`; `tests/review.test.js`; `tests/catalogValidation.test.js` |
| Malformed progress grants no gated visibility | `tests/issue-67-review-lifecycle.test.js`; `tests/issue-67-relationship-readiness.test.js` |
| Explicit out-of-order completion counts | `tests/issue-67-review-lifecycle.test.js`; `tests/issue-65-progress-transition-consumers.test.js` |
| Validated/unvalidated imported completion | Not applicable: no import feature or import adapter exists. No imported state is accepted as completion; any future import path must add explicit validation tests before it can affect visibility. |
| All-of multi-work requirement | `tests/issue-67-review-lifecycle.test.js` |
| Unmark/reset completion revokes immediately | `tests/issue-65-progress-transition-consumers.test.js`; `tests/issue-65-reset-progress-revocation.test.js`; `tests/issue-65-locked-completion-revocation.test.js`; `tests/issue-65-consumer-enforcement.test.js` |
| “Why wait?” is safe with no completed works | `tests/visibility-surfaces.test.js`; `tests/bookViews-render.test.js` |
| No global override | `tests/catalog.test.js`; `tests/visibility-surfaces.test.js` |
| Search/filter exclude hidden values | `tests/issue-67-surface-contract.test.js`; `tests/issue-65-consumer-enforcement.test.js` |
| Filter options and sort choices reflect approved values | `tests/issue-67-filter-controls.test.js` |
| Sorting/grouping/counts do not leak | `tests/visibility-surfaces.test.js`; `tests/issue-65-consumer-enforcement.test.js`; `tests/issue-67-surface-contract.test.js`; `tests/issue-67-filter-controls.test.js` |
| Cards, tables, details, quick shelves, empty states | `tests/issue-67-surface-contract.test.js`; `tests/bookViews-render.test.js` |
| Nested character entries render only after both list and entry requirements; unmarking revokes rendered entries | `tests/issue-67-character-entry-surface.test.js`; `tests/issue-65-character-entry-visibility.test.js` |
| Accessibility names and progress attributes | `tests/issue-67-surface-contract.test.js`; `tests/issue-65-progress-transition-consumers.test.js` |
| Prerequisite links and navigation targets | `tests/issue-67-navigation-targets.test.js`; `tests/visibility-surfaces.test.js`; `tests/issue-67-relationship-readiness.test.js` |
| Per-edge disclosure separate from readiness | `tests/issue-67-relationship-readiness.test.js`; `tests/issue-67-deferred-relationship-deny.test.js` |
| Existing prerequisite title/link exception only | `tests/visibility-surfaces.test.js`; `tests/issue-67-navigation-targets.test.js` |
| Content/evidence/context/visibility invalidation | `tests/issue-67-review-lifecycle.test.js`; `tests/review.test.js` |
| Review dimensions independent; disputed/rejected/missing states deny | `tests/issue-67-review-lifecycle.test.js` (all 16 factual/spoiler status combinations) |
| New or normalized claims default to unverified and not reviewed | `tests/review.test.js`; `tests/issue-65-character-entry-visibility.test.js` |
| Exposure requires verified factual review, approved spoiler review, and an explicit satisfied visibility requirement | `tests/review.test.js`; `tests/issue-67-review-lifecycle.test.js` |
| Containing-list and per-entry gates both apply; the outer list's owner-work identity gate is a separate pending check | `tests/issue-65-character-entry-visibility.test.js`; `tests/issue-67-character-entry-surface.test.js` |\n| Outer character-list approval must require completion of its owning work | Pending #65 PR [#92](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/pull/92); the generic validator currently accepts an unrelated completion-work reference. |
| Stricter individual character-entry thresholds override the containing list's threshold | `tests/issue-65-character-entry-visibility.test.js`; `tests/issue-67-character-entry-surface.test.js` |
| Review approval scoped to exact claim/entry, including nested character entries | `tests/issue-67-review-lifecycle.test.js`; `tests/review.test.js`; `tests/issue-65-character-entry-visibility.test.js`; `tests/issue-65-character-entry-validation.test.js` |
| Empty prerequisite/all-works requirements deny | `tests/issue-67-review-lifecycle.test.js`; `tests/catalogValidation.test.js` |
| Errors/logs/metadata do not echo protected catalog values | Static consumer audit: no catalog-derived diagnostics, analytics, or error-reporting surface is implemented. Storage diagnostics log external error messages only. Revisit if telemetry or export surfaces are introduced. |

## Disclosure-surface inventory

| Matrix surface | Current application state | Evidence / disposition |
|---|---|---|
| Cards, tables, details, lists | Implemented | Accessor-only rendering; synthetic sentinel absence in `issue-67-surface-contract` and render regressions. |
| Search index and results | Implemented | Search text is assembled from authorized accessors before matching; synthetic sentinel regression. |
| Suggestions | Not implemented | No suggestion/autocomplete surface exists. |
| Filters/facets and control presence | Implemented | World values derive from authorized metadata; mood groups and sort choices now appear only when their backing values are currently authorized. Controls refresh on progress changes. |
| Sorting | Implemented | Sort keys use accessors; revoked/denied values fall back to the established neutral catalog order. Static sort options are now removed when no backing value is authorized. |
| Counts and progress summaries | Implemented | Counts derive from explicit completion and prerequisite readiness, not protected metadata. Sentinel regression covers rendered text and ARIA progress attributes. |
| Grouping | Implemented | Mood groups derive from approved mood values; hidden values cannot create a group or match a filter. |
| Relationship labels/links/navigation | Narrowly implemented | Existing prerequisite title/card-link exception only; independently reviewed relationship projections are tested separately. No target-work metadata is inherited. |
| Quick shelves | Implemented | Identity/status selects shelf entries; title/series labels use accessors. |
| Empty states | Implemented | Query-driven empty state is neutral and does not echo the query. |
| Tooltips/popovers | Not implemented | No catalog-derived tooltip/popover surface exists. |
| Dialogs | Implemented, static | Completion/reset/feedback dialog copy is static and contains no catalog claim values. |
| Accessibility names/descriptions | Implemented | Completion labels use authorized title accessors; progress ARIA values are aggregate progress counts. |
| DOM text/attributes | Implemented | Rendered text is accessor-gated; neutral sentinels are absent from tested HTML and attributes. Opaque IDs remain only as internal event/navigation keys, not reader-facing labels. |
| Page titles/metadata | Static | `index.html` metadata is constant; no per-work data is inserted into page metadata. |
| URLs | Static navigation only | No catalog claim is serialized into a URL; prerequisite jumps are in-page and edge-authorized. |
| Browser storage | Progress/theme only | Storage persists completion and shelf IDs plus theme preference; it does not cache catalog claim values. |
| Caches | No catalog cache | No separate catalog cache/index persistence exists. |
| Analytics/telemetry | Not implemented | No analytics surface exists. |
| Logs/diagnostics/errors | No catalog-derived logging surface | Storage/auth errors are external service/runtime errors; no catalog metadata is intentionally logged. |
| Screenshots/exports/shares | Not implemented | No application-generated screenshot, export, or share feature exists. |
| Future integrations | Not implemented | Any future consumer must use the catalog access boundary and add surface-specific tests. |

## Confirmed #48 structural-audit finding crosswalk

| Audit finding | Verification / disposition |
|---|---|
| F1 — legacy evaluator and override behavior | `review.test.js`, `catalog.test.js`, and `issue-67-review-lifecycle.test.js` verify the approved status/visibility contract and denial cases. |
| F2 — raw catalog records bypass the access boundary | Public identity-only collections and `issue-67-surface-contract.test.js` exercise the consumer boundary; #65 tests cover event-driven consumers and revocation. |
| F3 — missing independent review lifecycle | `issue-67-review-lifecycle.test.js` covers the full status cross-product, stale snapshots, and scoped invalidation. |
| F4 — relationship review and prerequisite exception | `issue-67-relationship-readiness.test.js`, `issue-67-deferred-relationship-deny.test.js`, and `issue-67-navigation-targets.test.js`. |
| F5 — validator does not enforce the complete authorization envelope | `review.test.js`, `catalogValidation.test.js`, and lifecycle cross-product tests. |
| F6 — editorial content types are conflated | Default-deny sentinel checks in `issue-67-surface-contract.test.js`, `visibility-surfaces.test.js`, and render tests. |
| F7 — derived search/filter/order/group/count paths bypass policy | `issue-65-consumer-enforcement.test.js`, `visibility-surfaces.test.js`, `issue-67-surface-contract.test.js`, and `issue-67-filter-controls.test.js`. |
| F8 — renderers and quick shelves read raw values | Card/table/details/shelf and accessibility sentinel tests in `issue-67-surface-contract.test.js`; event-driven revocation tests in #65. |
| F9 — tests encoded legacy behavior and lacked matrix coverage | Replaced/extended by lifecycle, relationship, deferred-class, filter-control, navigation, and surface-contract suites; full CI remains required. |
| F10 — policy/matrix approval metadata consistency | Documentation status was checked against the recorded #48 approval; no policy threshold or classification was changed in this milestone. |

## Per-character claim enforcement verification

The per-character enforcement prerequisite identified by this crosswalk is implemented in #65 PR [#90](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/pull/90), merged into `feature/48-spoiler-policy`. The catalog access boundary requires both the containing list claim and each nested entry claim to pass independent factual/spoiler review and visibility checks. The effective visibility requirement is the combination of both gates; raw entries normalize to default-deny envelopes.

Synthetic coverage now includes:
- `tests/issue-65-character-entry-visibility.test.js`: raw-entry default denial, outer approval not authorizing an unreviewed entry, stricter per-entry requirements, independent completion revocation, sibling-review independence, stale content, and disputed state.
- `tests/issue-65-character-entry-validation.test.js`: strict nested-envelope validation, allowed independent requirements, malformed review state, and unknown completion-work references.
- `tests/issue-67-character-entry-surface.test.js`: actual card rendering exposes only the independently approved entry after both list and entry requirements are complete, omits unreviewed sibling entries, and revokes the rendered entry immediately when the stricter completion is removed.

The outer list snapshot tracks entry values rather than nested review bookkeeping. This preserves a valid list approval when nested review state changes, while content changes still invalidate the list snapshot. No real character data was migrated or reclassified. The #66 candidate remains isolated.

### Additional owner-completion gate blocker

The policy's character-list allowance is tied to completion of the work that owns the list. Final reconciliation found that the generic `after_completion` contract currently accepts a different known work ID for the outer `keyCharacters` claim. That means an unrelated completion could satisfy the outer gate before the owning work is complete. The nested-entry checks from #90 do not close this distinct outer-list requirement.

This is owned by #65. Draft PR [#92](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/pull/92) requires the outer list to use `after_completion` for its owning work, or an `after_all_works_completed` requirement that includes the owner, and applies the rule in both strict validation and runtime access. Keep this row open until PR #92 is reviewed, merged, and verified on the integration branch. Do not mark the character-list matrix item or #67 milestone 4 complete before then.


Milestone 4 must still demonstrate this contract end to end through the rendered and derived surfaces and reconcile all remaining #48 audit findings. PR #90's implementation and targeted tests clear the schema/access prerequisite; they do not by themselves constitute #67's final surface sign-off.

## Explicit boundaries

- The #66 candidate remains isolated and inactive.
- No policy thresholds, field classifications, or relationship semantics are changed.
- The 52 deferred #66 relationship dispositions remain deferred; tests do not infer their meaning.
- No real reader progress, accounts, remote services, or catalog prose are used.
- Unsupported import, suggestion, tooltip/popover, analytics, export/share, screenshot, and future-integration surfaces are not claimed as tested; they require coverage if implemented.
- This document is a milestone 4 crosswalk candidate, not final end-to-end sign-off or release authorization.
