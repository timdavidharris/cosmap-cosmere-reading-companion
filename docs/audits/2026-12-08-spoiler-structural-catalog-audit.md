# Read-only structural catalog and access-path audit

**Date:** 2026-12-08  
**Baseline:** `feature/48-spoiler-policy`, after integration of PR #60  
**Purpose:** Complete the structural audit required by issue #48 against the approved `SPOILER_POLICY.md` and `SPOILER_VISIBILITY_MATRIX.json`.  
**Scope:** Catalog schema, validation, access boundaries, derived-data paths, UI disclosure surfaces, and existing synthetic tests.  
**Method:** Static inspection and structural inventory only. No catalog prose, lore claims, record titles, or protected values are reproduced here.

## Executive conclusion

The existing catalog architecture and progress foundation are reusable, but the current runtime is **not yet an implementation of the approved policy**. It still enforces a legacy field allowlist and legacy thresholds, exposes raw catalog records to consumers, and lacks the per-entry review metadata and per-edge visibility metadata required by the approved specification.

The audit confirms that implementation work is necessary in four connected areas:

1. Replace the legacy evaluator with a policy-driven, fail-closed access boundary that enforces independent factual and spoiler review.
2. Extend the canonical data model and validator to represent the approved lifecycle and visibility vocabulary at claim/entry and relationship-edge granularity.
3. Route every catalog-derived disclosure—including sorting, filtering, grouping, quick shelves, and prerequisite links—through that boundary.
4. Add synthetic tests for the approved matrix across all applicable surfaces, including revocation and indirect disclosures.

This is a structural gap assessment, **not** a content-safety verdict. No record has been classified, reclassified, approved, rejected, or corrected by this audit.

## 1. Structural inventory

The canonical source is `src/data/works.json`, containing 35 work records. Its current record shape has 20 top-level fields. Nineteen fields are present on every record; publication-date precision is present on a subset. The current source contains:

- scalar bibliographic, descriptive, editorial, measurement, and ordering fields;
- arrays for editorial tags, character references, and reading hints;
- a `relationships` array;
- no per-value wrapper carrying factual review, spoiler review, and an explicit visibility requirement;
- no per-edge review or visibility metadata.

The relationship inventory contains 52 edges. All currently use the `required_prerequisite` type and have only `targetId` and `type`. No edge carries its own safe-review decision, factual-verification status, spoiler-review status, or visibility requirement.

The current canonical source does not contain a collection dataset. The validator has optional collection-shape support, but that is not an active catalog source.

The runtime adds compatibility aliases (including a `world` alias) and legacy prerequisite projections when it constructs its read model. The matrix names both the canonical and compatibility forms; their lifecycle and retirement relationship should be made explicit during the data-model follow-up.

The matrix also describes structured measurement entries for page counts and audio editions. The current canonical records still use legacy scalar duration/length fields rather than those structured measurement entries. The validator has partial support for the structured form, but the current catalog does not populate it.

## 2. Confirmed structural findings

### F1 — The visibility evaluator implements legacy policy, not the approved contract

**Severity: Critical**

`src/lib/visibility.js` currently:

- accepts `after_prerequisites_or_completion`, which the approved policy explicitly disallows;
- accepts a `spoilerOptIn` flag that can bypass a valid threshold;
- treats `always` as immediately visible without requiring safe-review approval;
- does not implement `after_all_works_completed`;
- does not validate the completed-work IDs against the canonical work set or validate the full policy/review metadata before authorization.

The approved matrix explicitly denies a global override and requires the combination of factual status `verified`, spoiler status `approved`, and a valid explicit visibility requirement. Unknown, malformed, unreviewed, or evaluation-error cases must deny disclosure.

**Required follow-up:** replace the legacy evaluator contract with a matrix-aligned evaluator. Remove the override bypass and legacy OR threshold. Add explicit all-of multi-work evaluation and fail-closed validation. Do not change catalog classifications as part of this structural fix.

### F2 — The catalog access layer is not the sole enforcement boundary

**Severity: Critical**

`src/lib/catalog.js` exports the complete raw work objects through `WORKS`/`BOOKS` and their maps. It also exposes helpers that return raw records or raw relationship objects. This means UI and derived-data modules can bypass the visibility helpers by reading object properties directly.

The current field allowlist in `catalog.js` is hard-coded separately from the approved JSON matrix. It does not consult the matrix or per-entry review state. The boundary therefore cannot enforce the approved rule that every current and future field must be explicitly classified and reviewed before exposure.

**Required follow-up:** make policy-authorized projections/accessors the supported read interface. Keep readiness/progress APIs separate from spoiler authorization. Prevent UI and derived modules from receiving unrestricted raw records where practical, and add tests that fail when protected raw fields are consumed outside the boundary.

### F3 — The current catalog has no independent factual/spoiler review lifecycle

**Severity: Critical**

The canonical work records have no per-value factual-review or spoiler-review metadata. The existing validator has a limited legacy provenance check for measurement entries, using an older verification-status vocabulary. It does not enforce the approved lifecycle:

- factual: `draft`, `needs_verification`, `verified`, `disputed`;
- spoiler: `not_reviewed`, `needs_review`, `approved`, `rejected`;
- explicit visibility requirement tied to the exact reviewed value or edge.

There is no structural mechanism to invalidate approvals when content, evidence, context, or visibility requirements change. Nor does the validator require the paired statuses for every exposed field.

**Required follow-up:** define the smallest practical claim/entry wrapper and validation contract, including version-scoped review state, source/provenance, review timestamps, and invalidation semantics. The implementation must fail closed when either review dimension or visibility metadata is missing. The actual review/population of content belongs to the separately scoped baseline and review work, not this audit.

### F4 — Relationship policy cannot be represented or enforced per edge

**Severity: Critical**

The current relationship validator accepts only four relationship types and validates only edge shape, target references, duplicates, and prerequisite cycles. The approved matrix enumerates additional relationship types, requires unknown types to deny, and requires every edge to carry an explicit visibility requirement and individual safe review.

The current catalog edges contain only `targetId` and `type`. `getVisibleWorkRelationships` gates the entire relationship array using a single owner-work completion threshold. That does not implement per-edge authorization or the matrix's narrow prerequisite-title/link exception.

Separately, `getVisibleWorkPrerequisites` returns prerequisite work records without per-edge review. The UI renders prerequisite names and jump targets from those records. The approved policy permits that disclosure only for the individually reviewed prerequisite edge; it does not permit an unconditional category-wide allowance.

**Required follow-up:** introduce edge-level factual/spoiler review and visibility metadata; validate every enumerated relationship type and deny unknown types. Implement the reviewed prerequisite-title/link exception as an edge-scoped projection that never grants target-work metadata. Preserve the separate, exact-text review requirement for “Why wait?” guidance.

### F5 — Catalog validation is shape-oriented and does not enforce policy completeness

**Severity: High**

`src/lib/catalogValidation.js` currently validates required identifiers, basic field types, dates, measurements when present, relationship references, and a limited visibility wrapper. It does not:

- require a classification for every current/future field;
- require factual and spoiler review statuses on every claim/entry;
- validate the approved factual and spoiler status vocabularies;
- require an explicit visibility rule for every exposed value and relationship edge;
- support `after_all_works_completed`;
- reject empty prerequisite or all-works requirement sets as non-authorizing;
- enforce the matrix's full relationship-type vocabulary;
- validate stale approvals or content/evidence change invalidation.

Its current relationship-type allowlist is narrower than the approved matrix. Its current visibility vocabulary is also not the approved vocabulary.

**Required follow-up:** make validation matrix-driven or keep a generated/contract-tested schema in strict lockstep with the matrix. Validate the entire authorization envelope, not just the presence and basic type of optional values.

### F6 — Description and editorial content types are conflated

**Severity: High**

The current runtime treats the legacy `vibe` field as immediately visible editorial copy in cards and search. The approved policy distinguishes existing descriptions—which must remain hidden and must not be split, redacted, paraphrased, or repurposed—from a separately authored, vague, newcomer-friendly teaser that may be shown only after exact safe review.

The current model has no structural distinction between those content types and no review metadata on the legacy editorial field. The same problem applies to moods/tags and unlock hints: the runtime's hard-coded `always` treatment does not prove that the exact text has been reviewed. The approved “Why wait?” exception is for exact, generic, reviewed guidance; it is not blanket authorization for all existing hint strings.

**Required follow-up:** keep legacy descriptions out of reader-facing output. Model any future teaser and generic reading guidance as distinct content entries with independent review and visibility requirements. Do not reuse existing description or hint values by assumption.

### F7 — Derived ordering, filtering, and aggregation bypass policy authorization

**Severity: High**

`src/lib/filters.js` uses the shared metadata helper for search text, but also reads raw catalog fields for world filtering and for browse, starting-path, chronological, publication-date, and duration sorting. `src/ui/controls.js` builds world-filter options directly from raw records. Mood grouping uses the metadata helper, but the helper itself is still the legacy hard-coded policy.

These paths can disclose information without rendering a field value: a filter option, sort order, group, count, or changed result set can reveal a hidden classification or relationship. The approved matrix explicitly includes sorting, filters/facets, counts, grouping, and search/indexing as disclosure surfaces.

**Required follow-up:** derive filter options, sort keys, groups, counts, and search indexes only from policy-authorized projections. A denied value must not influence matching or result ordering. In particular, chronology and editorial ordering fields currently marked deny-by-default in the matrix must not continue to drive reader-visible ordering until explicitly authorized.

### F8 — Card, table, detail, and quick-shelf rendering use raw catalog properties

**Severity: High**

`src/ui/bookViews.js` uses accessors for some editorial/connection fields, but directly renders catalog properties for titles, series labels, world labels, length, and publication date. Its prerequisite presentation also renders target titles and jump identifiers from raw work objects. `src/ui/quickShelf.js` reads title, series, and browse order directly.

The matrix allows certain bibliographic values to be visible only after exact safe review. It denies internal identifiers and derived ordering by default. Current records do not carry the review state needed to authorize these values, and direct property access bypasses the central policy boundary regardless of whether a field is commonly considered safe.

**Required follow-up:** make card, table, detail, and quick-shelf renderers consume authorized projections, including accessible labels and navigation targets. Keep internal IDs out of reader-facing labels and ensure links are emitted only when the relationship/target disclosure is authorized.

### F9 — Existing tests encode legacy behavior and do not cover the approved matrix

**Severity: High**

The current synthetic tests are useful foundations and should be retained, but several assert behavior that conflicts with the approved policy:

- the evaluator tests explicitly permit the legacy prerequisite-or-completion threshold and global opt-in;
- surface tests expect descriptive copy, moods, and hints to appear before completion;
- connection tests expect character/connection metadata to appear after prerequisite completion rather than owning-work completion;
- relationship tests check owner-completion gating, not per-edge review and visibility;
- chronology tests expect raw chronology values to drive sorting.

The suite does not yet demonstrate the matrix's review lifecycle, all-of multi-work requirements, no-override rule, malformed/empty requirement denial, per-edge prerequisite exception, per-work character-list scope, approval invalidation, or comprehensive indirect-disclosure coverage.

**Required follow-up:** retain synthetic sentinel-only fixtures, replace legacy assertions as the corresponding implementation changes land, and add the matrix's required cases. Keep the HTML-escaping regression coverage from the completed security work; it remains a separate requirement and should not be lost during access-layer changes.

### F10 — Policy approval status metadata is stale

**Severity: Medium (documentation consistency)**

The maintainer has explicitly approved the prose policy and matrix together in the issue #48 discussion. However, the policy document still labels itself a draft and the matrix still declares `draft_for_maintainer_approval`. This is inconsistent with the recorded approval and the issue's Phase 2 closeout state.

**Required follow-up:** update the status metadata in a small documentation-only change when the maintainer is ready to record the approval state on the coordinated branch. This does not change the policy rules and is not a reason to begin catalog reclassification.

## 3. Existing foundations to preserve

The audit found several useful foundations that should not be reset:

- The normalized `works.json` source and stable work identifiers from the completed catalog migration.
- The local-first reader-progress model and its persistence behavior.
- The prerequisite graph as a readiness mechanism. Only `required_prerequisite` edges currently affect readiness; optional relationship types must not silently become readiness dependencies.
- Explicit manual completion of a locked work after user confirmation. The policy counts reader-reported out-of-order completion; this is distinct from a spoiler opt-in bypass and should remain supported.
- The shared catalog module as the natural location for the future policy-aware access interface, even though its current contract is insufficient.
- Existing synthetic test fixtures and the HTML-escaping regression coverage.
- The current client-delivered catalog architecture. The policy is an accidental-disclosure safeguard, not confidentiality; a server-delivery redesign is not implied by these findings.

## 4. Disclosure-surface assessment

| Surface | Current structural assessment |
|---|---|
| Cards, tables, detail sections | Raw catalog fields remain in rendering paths; partial accessor use is insufficient |
| Search/indexing | Uses the legacy accessor for selected fields; no review-lifecycle enforcement |
| Filters/facets | Raw world values produce filter options; mood filtering depends on legacy accessor |
| Sorting/order | Raw ordering, chronology, date, and duration fields affect result order |
| Counts/empty states | Derived from filtered result sets; require authorized inputs and regression coverage |
| Relationships/links/jump targets | Prerequisite titles/targets are not edge-reviewed; other edges use owner-level gating |
| Quick shelves | Raw titles, series, and browse ordering are consumed directly |
| Accessibility/DOM attributes | Some accessible labels use a helper, but renderers also interpolate raw identifiers and values |
| Page metadata, URLs, analytics, logs, exports, shares | No complete catalog-backed path was established in the inspected application modules; keep these explicit acceptance-test targets before any new surface is added |
| Browser-delivered assets/storage | The complete catalog remains client-delivered; no confidentiality boundary is claimed |

## 5. Recommended implementation work breakdown

These are structural follow-ups, not permission to alter or approve catalog content:

1. **Policy evaluator and access contract:** implement the approved visibility vocabulary, independent review checks, validated progress input, all-of thresholds, revocation, and strict deny behavior. Remove legacy override and OR semantics.
2. **Canonical schema and validator:** add claim/entry-level review metadata, explicit visibility requirements, edge-level review metadata, complete relationship types, and validation/invalidation rules.
3. **Authorized catalog projections:** stop exposing unrestricted raw records to UI/derived consumers; provide narrow accessors/projections for work metadata, individual relationships, and explicitly approved exceptions.
4. **Disclosure-path migration:** move card/table/detail, quick-shelf, search, filters/facets, sorting, grouping/counts, accessibility, and navigation onto authorized projections.
5. **Synthetic verification:** add matrix-driven evaluator, validator, and cross-surface tests, including negative tests for every bypass and indirect disclosure path.
6. **Policy status housekeeping:** align the prose/matrix status markers with the recorded maintainer approval.

The first five items should be split into focused phase PRs on the approved `feature/48-spoiler-policy` integration branch. Do not merge partial user-facing behavior to `main`; follow the coordinated release gate in the policy.

## 6. Handoff to issue #59

This audit establishes what the current structures can and cannot represent. It does **not** decide which existing content to retain, revise, replace, remove, or defer.

Issue #59 can now finalize the content baseline using these structural constraints:

- preserve the normalized catalog architecture, stable identifiers, and reader progress;
- keep unreviewed or unsupported entries non-authorizing by default;
- distinguish legacy descriptions from any future separately authored teaser;
- keep factual verification and spoiler review independent and scoped to individual claims/entries;
- represent relationship review and visibility per edge;
- do not treat current existence, legacy visibility behavior, or a field's apparent type as approval.

The factual source audit in #25 remains a separate workstream and should not be duplicated here.

## 7. Scope and validation record

- Read-only inspection of policy, matrix, architecture guidance, catalog/access modules, validator, relevant UI/derived modules, and existing synthetic tests.
- Structural inventory: 35 work records, 20 top-level record fields, 52 relationship edges; no per-value review wrappers or per-edge review/visibility metadata in the current source.
- No catalog field values, descriptions, character references, relationship targets, or lore claims are reproduced in this report.
- No catalog data, runtime code, tests, classifications, or reader progress were changed.
- No test/build command was run for this documentation-only audit. The PR's repository CI should run the configured test and production-build checks.
