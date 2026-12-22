# Issue #66 — field and relationship disposition ledger

**Status:** Milestone 3 disposition applied to the isolated candidate; no active catalog rewrite or runtime exposure.
**Source snapshot:** `src/data/works.json` blob `f6d6f0d6c9ab7717bbc201b8541dda19ca202075`; 35 stable work identities, 20 distinct fields, 52 relationship edges.
**Policy basis:** approved #59 baseline; #65 review/access contract; #25 remains the sole owner of factual evidence.

## Field/value-category dispositions

These decisions govern candidate eligibility. They do not claim factual verification or spoiler approval beyond the narrow #59 safe-as-is exceptions.

| Canonical field | Disposition | Candidate treatment |
|---|---|---|
| `id` | **RETAIN** | Preserve stable work identity for progress and references; never render as reader-facing content. |
| `title` | **RETAIN** | Only exact existing values covered by the approved safe-as-is baseline are carried forward. |
| `series` | **DEFER** | Classification and relationship-like meaning require individual evidence and review. |
| `era` | **DEFER** | Chronology/classification remains excluded from all reader-facing derived surfaces. |
| `chronoOrder` | **DEFER** | No reader-facing chronology or derived ordering without reviewed semantics. |
| `hours` | **REVISE** | Retain no legacy value in the eligible baseline; source, edition, and measurement meaning require review. |
| `format` | **REVISE** | Do not infer or grandfather a work-type classification from format. |
| `length` | **REVISE** | Retain no legacy value in the eligible baseline; edition and measurement semantics require review. |
| `moods` | **DEFER** | No automatic carry-forward; any replacement requires individual review. |
| `unlockHints` | **REVISE** | Legacy guidance is not carried forward; replacement requires newly authored, individually reviewed content. |
| `keyCharacters` | **DEFER** | Character entries require individual review and explicit visibility requirements. |
| `vibe` | **REMOVE** | Remove legacy description content; do not split, redact, paraphrase, or repurpose. |
| `crossovers` | **REMOVE** | Remove legacy description content; do not split, redact, paraphrase, or repurpose. |
| `publicationDate` | **REVISE** | Existing values are not automatically claim-level verified; use the #25 evidence and approved date definition. |
| `publicationDatePrecision` | **REVISE** | Optional values require supporting evidence and individual review; preserve no unreviewed values. |
| `startingPathOrder` | **DEFER** | Do not use for reader-facing path order, sorting, grouping, or navigation. |
| `recommendationGroup` | **DEFER** | Do not expose group membership, labels, counts, or derived facets. |
| `browseOrder` | **DEFER** | Do not use for reader-facing ordering or derived disclosures. |
| `legacyWorld` | **REVISE** | Only exact values approved as planetary-system metadata are carried forward; other classifications remain deferred. |
| `relationships` | **DEFER** | All 52 edges receive individual neutral inventory dispositions; no legacy type grants factual, spoiler, or readiness approval. |

The candidate retains the exact existing approved title values and planetary-system values only. Stable IDs are preserved as internal identity. The legacy `vibe` and `crossovers` values are absent and are not repurposed. All other field values are excluded from the eligible candidate until their own review and evidence requirements are met. The approved book-collection and type-of-work categories have no distinct source records/field in this catalog; neither is inferred or fabricated.

## Relationship-edge dispositions

All 52 source edges are individually accounted for using spoiler-neutral inventory references. References follow source traversal order and are audit-row identifiers only; they do not replace catalog IDs. To avoid exposing protected relationship content in this artifact, owning work IDs, targets, and legacy types are intentionally not reproduced.

| Neutral edge reference | Disposition | Reason |
|---|---|---|
| `edge-001` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-002` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-003` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-004` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-005` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-006` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-007` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-008` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-009` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-010` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-011` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-012` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-013` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-014` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-015` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-016` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-017` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-018` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-019` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-020` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-021` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-022` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-023` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-024` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-025` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-026` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-027` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-028` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-029` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-030` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-031` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-032` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-033` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-034` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-035` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-036` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-037` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-038` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-039` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-040` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-041` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-042` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-043` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-044` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-045` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-046` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-047` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-048` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-049` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-050` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-051` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |
| `edge-052` | **DEFER** | Individual evidence and semantic disposition are not established; coordinate #25, #32/#33, and #65. |

No edge is currently classified as a confirmed required prerequisite, optional recommendation, contextual connection, or removable relationship by this milestone. The existing prerequisite-title/card-link display remains the narrow #59 display-only exception already represented in the candidate; it does not determine readiness semantics. #32 owns readiness behavior, #33 owns non-gating relationship behavior, and #25 owns evidence. All relationship semantics remain deferred pending those inputs.

## Candidate enforcement

- The candidate remains `isolated_candidate_not_active` and is not wired into runtime consumers.
- All unlisted claims and relationship disclosures remain deny-by-default.
- Deferred fields cannot be used for labels, sorting, filtering, grouping, counts, or navigation.
- No active catalog values, stable IDs, or relationship references were changed.
- No real user progress was accessed or mutated.
