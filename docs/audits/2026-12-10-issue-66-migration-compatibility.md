# Issue #66 migration and progress compatibility report

**Status:** Milestone 4 validation recorded  
**Integration branch:** `feature/48-spoiler-policy`  
**Candidate:** `src/data/candidates/issue-66-candidate.json`

## Scope

This is a compatibility validation of the isolated policy-aware candidate. It is not a second structural migration, a change to the active catalog, a progress-format migration, or authorization to cut over reader-facing data.

The historical structural migration was accepted separately and is recorded in [catalog migration provenance](../migrations/catalog-migration.md). Its frozen source is commit `b059b7b5799b25f1e18f22a806d425434ed3b549`, source blob `f257c94fa4e370ecbb1740da015fa4a152d9822c`.

## Identity and relationship checks

- The frozen source inventory contains 35 work records and 52 relationship edges.
- The active canonical catalog contains 35 unique work IDs and 52 relationship edges.
- The candidate contains the same 35 unique work IDs in the same order as the active catalog.
- The active catalog's work IDs and relationship target references were compared with the frozen source structurally; the complete ordered work-ID set and all 52 source/target references match.
- The candidate records all 52 relationship dispositions under the existing neutral references `edge-001` through `edge-052`. The candidate does not promote deferred relationship semantics into readiness behavior.
- No IDs or relationship references were renamed, split, merged, dropped, or reassigned.

The report intentionally omits work titles, relationship targets/types, and all lore-bearing values. The candidate's neutral edge references preserve the audit inventory without copying protected relationship content into this report.

## Progress compatibility

Progress remains keyed by the existing stable work ID. No transformation is required:

| Surface | Existing representation | Compatibility result |
|---|---|---|
| Local browser storage | `completed`, `readingIds`, `upNextIds` arrays of work IDs | Unchanged |
| Legacy local scalar shelves | `readingId`, `upNextId` | Existing normalization to one-item arrays remains covered |
| Supabase `user_progress` | `completed`, `reading_ids`, `up_next_ids` arrays of work IDs | Unchanged |
| Candidate identity | Same stable work IDs as active catalog | Identity mapping; no conversion |

The storage key, table shape, and progress field names are unchanged. Existing progress normalization continues to discard unknown IDs and enforce shelf exclusivity/readiness for active UI state; it does not rewrite stable IDs. Explicit out-of-order completions remain representable as before.

## Synthetic verification

Added `tests/issue-66-compatibility.test.js` to assert:

1. 35 unique active work IDs and exact candidate ID/order parity.
2. All 52 active relationship references are accounted for by the candidate's complete, unique neutral disposition inventory.
3. Each synthetic pre-migration progress ID resolves to exactly one candidate work.
4. Synthetic progress arrays round-trip through the existing local-storage loader without ID changes.

The test uses only synthetic progress state. No real local storage, account, Supabase row, or user progress was accessed or mutated.

## Boundaries and result

- No active catalog or runtime behavior changed.
- No progress schema or migration was introduced.
- The existing candidate remains isolated and is not a runtime data source.
- Structural identity and progress compatibility checks are covered by the new regression test; the historical source-to-active structural comparison is documented above.
- This milestone does not decide deferred relationship semantics, factual accuracy, reader-facing eligibility, or release readiness. Those remain with the owning issues and the #48 release gates.
