# Issue 65 consumer-enforcement audit

**Status:** Milestone 4 implementation slice; not final #48 release sign-off.

This audit records the consumer review for issue #65. It is intentionally spoiler-neutral. The review used source structure, API boundaries, and synthetic sentinels; it did not inspect or copy catalog prose or candidate content.

## Enforcement boundary

`src/lib/catalog.js` remains the only value-returning policy boundary. It exposes approved claim values, reviewed relationship projections, and the narrow prerequisite title/link projection. Public catalog collections expose stable identities only. `src/lib/visibility.js` supplies a boolean decision and does not export a value-returning bypass.

## Consumer inventory

| Consumer | Protected data path | Audit result |
|---|---|---|
| `src/ui/bookViews.js` | Titles, series, world, length, publication date, moods, hints, and relationship disclosures | Uses catalog accessors and prerequisite projections; no raw fallback found. |
| `src/lib/filters.js` | Search text, world/mood filters, and metadata sorting | Resolves each value through the catalog boundary before matching or ordering; stable identity order is the fallback when a value is unavailable. |
| `src/lib/moods.js` | Mood grouping | Groups only accessor-returned mood values. |
| `src/ui/controls.js` | World filter options and completion actions | World options use the accessor; mood options are fixed neutral control labels; progress changes invoke the shared refresh path. |
| `src/ui/quickShelf.js` | Suggested item title and series labels | Uses accessors; readiness selection uses the separate catalog status API. |
| `src/ui/header.js` | Progress and status counts | Uses progress-summary counts only; does not inspect protected metadata. |
| `src/ui/jump.js` | Navigation target | Uses stable work IDs and resets filters; it does not resolve or render protected values. |
| `src/ui/render.js` | Refresh orchestration | Re-runs header, quick-shelf, and catalog rendering after progress transitions. |
| `src/lib/actions.js` | Completion and shelf state | Uses stable IDs and the separate readiness API; it does not grant metadata visibility. |

The current interface has no independent suggestion index or separate detail-page module: details are rendered inside the card disclosure, and quick-shelf items are the suggestion surface. Optional relationship presentation and readiness semantics remain coordinated with #33 and #32 respectively.

## Revocation behavior

Metadata and relationship accessors evaluate the supplied completion state on each call; no consumer-side metadata cache was found. Completion/uncompletion handlers save progress and call `refreshAll()`, which re-renders the affected surfaces. The new synthetic regression suite exercises an authorized-to-denied transition across card/detail rendering, search, mood filtering/grouping, sorting, and relationship projections.

## Scope boundaries

- No raw-field fallback or consumer-side policy bypass was confirmed in the audited runtime modules, so this slice does not make speculative runtime changes.
- The readiness graph remains owned by #32; this issue does not redefine prerequisite semantics.
- Optional/non-gating relationship product behavior remains owned by #33.
- The #66 candidate remains isolated and inactive.
- #67 owns the comprehensive policy-matrix crosswalk and end-to-end sign-off. This document records only the #65 consumer audit and integration findings.
- All fixtures and diagnostics use synthetic identifiers and neutral sentinel values.
