# Issue 67 synthetic surface verification — initial crosswalk

**Status:** Initial consumer-surface regression slice; not final #67 sign-off.

This crosswalk maps the existing policy implementation and tests to the #67 acceptance surface. Fixtures and sentinels are fictional and neutral. The suite must not copy catalog prose or relationship explanations into test names, output, or documentation.

## Enforcement contract under test

- `src/lib/review.js` validates independent factual and spoiler-review dimensions, exact snapshots, and supported visibility requirements.
- `src/lib/visibility.js` evaluates completion requirements against known work IDs and fails closed for malformed completion inputs or requirements.
- `src/lib/catalog.js` is the sole value-returning catalog access boundary; public work collections expose identity only.
- Consumer modules must use the catalog accessors rather than raw protected fields. Readiness and prerequisite display remain distinct from spoiler authorization.

## Existing coverage retained

| Area | Existing tests |
|---|---|
| Review envelope shape, independent statuses, stale snapshots, invalidation | `tests/review.test.js` |
| Candidate isolation, default-deny candidate contract, stable identities and deferred edges | `tests/issue-66-candidate.test.js` |
| Stable identity and progress compatibility | `tests/issue-66-compatibility.test.js` |
| Shared accessors, relationship filtering, prerequisite exception, safe baseline and search/sort/mood helpers | `tests/visibility-surfaces.test.js` |
| Current catalog card/table rendering | `tests/bookViews-render.test.js` |
| Completion actions and legacy search bypass | `tests/spoiler-protection.test.js` |

## New initial surface regression

`tests/issue-67-surface-contract.test.js` injects a neutral sentinel into the raw fields of a synthetic work while mocking the central access boundary to return only explicitly approved baseline values. It checks that the sentinel does not reach:

- card and table HTML;
- accessible completion labels;
- search text, filtered results, and mood filtering;
- quick-shelf labels and progress summaries;
- progress text and accessible progress attributes; or
- empty-state output when the sentinel is submitted as a query.

This specifically tests the consumer side of the boundary: replacing an accessor call with a raw field read should make the regression fail.

## Remaining #67 verification slices

1. **Lifecycle and visibility contract:** complete status/requirement cross-product, missing and malformed envelopes, stale approvals, multi-work all-of requirements, explicit out-of-order completion, and revocation after unmarking.
2. **Relationship/readiness separation:** each supported edge type, unknown and malformed edges, target metadata isolation, prerequisite display exception, and proof that deferred edges do not acquire labels, counts, navigation, or readiness semantics through disclosure accessors.
3. **Surface expansion:** controls and filter-option population, result counts and grouping, sorting, navigation/jump targets, details/empty states, rendered DOM attributes, and accessible names/descriptions. Include direct raw-field and legacy bypass regressions identified by #48.
4. **Final matrix crosswalk:** map every relevant matrix rule and every confirmed #48 access-path finding to a named test; record uncovered surfaces and explicit exclusions; run full `npm test` and `npm run build`.

## Boundaries

- Candidate catalog remains isolated and is not activated or runtime-wired.
- No policy thresholds, field classifications, or relationship semantics are changed.
- The 52 deferred relationship dispositions remain deferred; tests must not infer their meaning.
- No real reader progress, accounts, remote services, or catalog prose are used.
- Passing this initial slice is not final end-to-end sign-off or release authorization.
