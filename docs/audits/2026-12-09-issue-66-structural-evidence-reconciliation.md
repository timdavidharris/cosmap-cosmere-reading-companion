# Issue #66 — structural and evidence reconciliation

**Date:** 2026-12-09  
**Branch:** `feature/66-canonical-content-baseline`  
**Source:** `src/data/works.json` at Git blob `f6d6f0d6c9ab7717bbc201b8541dda19ca202075`  
**Scope:** Field names, record count, optional-field presence, relationship count, and mapping to the existing #25 evidence register.  
**Catalog changes:** None.  
**Content inspection:** No catalog prose, titles, relationship targets/types, character values, hints, or other lore-bearing values were inspected or copied.

## 1. Structural result

- Work records: **35**.
- Distinct top-level fields: **20**.
- Fields present on every record: **19**.
- Optional field: `publicationDatePrecision`, present on **5** records.
- Relationship edges: **52**.
- Source Git blob SHA matches the frozen manifest: **yes**.
- Stable ID set and order remain those recorded in the source baseline manifest.

This corrects the manifest's earlier omission of the optional `publicationDatePrecision` field. The canonical inventory is 20 distinct fields, not 19.

## 2. Evidence-register reconciliation

The existing #25 reconciliation reports:

- 35 canonical work IDs and 35 distinct evidence-matrix record IDs, with zero missing or extra IDs.
- A 670-row historical evidence matrix across 20 legacy field names.
- Eighteen historical field names remain directly represented; the two representation changes are:
  - legacy `world` → canonical `legacyWorld`; historical evidence remains scoped to the legacy value and does not automatically verify a normalized association;
  - legacy `prereqs` → canonical `relationships`; historical record-level rows are aggregate dispositions, not evidence for each individual edge.
- The 52 canonical edges require individual evidence/review linkage. The old prerequisite rows do not provide edge-level factual evidence.

The matrix is a coverage/disposition register, not proof that every populated value is verified. Structural matching, evidence mapping, factual verification, spoiler approval, and migration equivalence remain separate.

**Source artifacts (maintained by #25 / #59):**
- `docs/audits/2026-12-09-issue-25-canonical-catalog-reconciliation.md`
- `docs/audits/2026-12-07-issue-25-record-field-evidence-matrix.csv`
- `docs/audits/2026-12-09-issue-25-resumption-checkpoint.md`
- `docs/baselines/2026-12-09-canonical-content-baseline-plan.md`

These source artifacts currently live on `main`; they are referenced as evidence inputs, not copied wholesale into this branch. Remaining factual research stays owned by #25.

## 3. Field/value-category disposition ledger

Disposition terms below describe the approved #59 baseline treatment. They do not claim that individual values have been factually verified or spoiler-approved. The approved safe-as-is exceptions are narrow and must not be expanded from a field name alone.

| Canonical field | Category | Approved baseline disposition |
|---|---|---|
| `id` | Internal identity | RETAIN — preserve stable IDs exactly for progress and relationship compatibility; never render as reader-facing content. |
| `title` | Bibliographic identity | RETAIN AS SAFE BASELINE — existing title values only, unchanged; new or materially changed claims require the #65 contract. |
| `series` | Classification / relationship-like metadata | REVISE — retain only as candidate data; do not expose until individual purpose, evidence, and review are established. |
| `era` | Chronology / classification | DEFER — exclude from reader-facing labels, sorting, filters, grouping, counts, and navigation. |
| `chronoOrder` | Derived ordering | DEFER — no reader-facing chronology or derived order until semantics and review are established. |
| `hours` | Measurement | REVISE — preserve as candidate data; source, edition, and duration meaning require review. |
| `format` | Bibliographic / format metadata | REVISE — do not infer or grandfather a work-type classification from this field. |
| `length` | Measurement | REVISE — preserve as candidate data; edition and measurement semantics require review. |
| `moods` | Reading guidance | DEFER / REPLACE — do not carry forward automatically; any replacement requires individual review. |
| `unlockHints` | Reading guidance | REVISE — replace legacy behavior only with newly authored, exact, individually reviewed guidance. |
| `keyCharacters` | Character metadata | DEFER / REBUILD — no global directory or inherited approval; any entry requires its own review and visibility. |
| `vibe` | Legacy description content | REMOVE — omit from the candidate reader-facing baseline; do not split, redact, paraphrase, or repurpose. |
| `crossovers` | Legacy description content | REMOVE — omit from the candidate reader-facing baseline; do not split, redact, paraphrase, or repurpose. |
| `publicationDate` | Bibliographic metadata | REVISE — use #25 evidence and the approved release-event definition; existing values are not automatically claim-level verified. |
| `publicationDatePrecision` | Bibliographic metadata | REVISE — optional on five records; preserve explicit precision only when supported by the evidence and review contract. |
| `startingPathOrder` | Editorial / derived ordering | DEFER — do not use for reader-facing path order, sorting, grouping, or navigation. |
| `recommendationGroup` | Editorial / derived grouping | DEFER — do not expose group labels, membership, counts, or derived facets pending purpose and review. |
| `browseOrder` | Derived ordering | DEFER FROM READER-FACING USE — internal use must not create an unreviewed ordering disclosure. |
| `legacyWorld` | World / system classification | RETAIN / DEFER AT VALUE LEVEL — only existing values explicitly within the approved planetary-system category may remain as-is; other classifications remain deferred. Do not grandfather the entire field. |
| `relationships` | Relationship edges | REVIEW INDIVIDUALLY — all 52 existing edges remain candidates; no edge inherits factual approval, spoiler approval, or readiness semantics from its legacy type. |

### Approved categories not represented as active canonical fields

- **Type of work:** the #59 safe-as-is exception is not represented as a distinct top-level field in this 20-field inventory. Do not infer it from `format`, `series`, or another field, and do not create a new field as part of this reconciliation.
- **Book collection:** the #59 exception remains approved, but the current canonical catalog has zero active collection records. Do not create a collections dataset or duplicate progress identities as part of this milestone.
- **Planetary systems:** the exception applies only to values that are actually within this category. It does not blanket-approve every value carried by `legacyWorld`.

## 4. Relationship-edge disposition ledger

All **52** edges are individually represented below by neutral inventory tokens only. The tokens are audit-row identifiers, not replacement catalog IDs. Target IDs, relationship types, owning work IDs, and source values are intentionally omitted from this public artifact.

| Neutral edge reference | Current disposition |
|---|---|
| edge-001 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-002 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-003 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-004 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-005 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-006 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-007 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-008 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-009 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-010 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-011 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-012 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-013 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-014 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-015 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-016 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-017 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-018 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-019 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-020 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-021 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-022 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-023 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-024 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-025 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-026 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-027 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-028 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-029 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-030 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-031 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-032 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-033 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-034 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-035 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-036 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-037 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-038 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-039 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-040 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-041 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-042 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-043 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-044 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-045 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-046 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-047 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-048 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-049 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-050 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-051 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |
| edge-052 | Defer — individual evidence/disposition not established in the structural register; coordinate #25, #32/#33, and #65 before migration. |

The current catalog's legacy relationship type does not grandfather an edge as a genuine readiness prerequisite. The existing “Requires Groundwork From” title/card-link display retains only its narrow #59 safe-as-is exception; that display exception does not approve the underlying edge's readiness role or any additional relationship disclosure.

Per-edge factual evidence and semantic disposition must be coordinated with #25 and #32/#33. Per-edge review metadata and visibility eligibility must consume the #65 contract. No relationship data is changed in this milestone.

## 5. Completion and remaining work

**Completed for milestone 1:**
- Frozen source hash and record inventory independently rechecked.
- Corrected the optional-field omission in the source manifest.
- Reconciled the 20 canonical fields with the 20-field historical evidence register and recorded the two representation changes.
- Recorded the approved field/value-category dispositions without inspecting values.
- Recorded all 52 edges as individually deferred rather than inheriting legacy prerequisite semantics.

**Still blocked / not claimed complete:**
- Individual factual evidence for reader-facing claims remains #25's responsibility.
- Per-edge semantic dispositions require evidence and coordination with #25 and #32/#33; this structural ledger deliberately does not inspect targets or edge types.
- Claim/edge review envelopes and exposure eligibility remain blocked on #65.
- This document does not establish migration equivalence, create the candidate baseline, change active catalog data, or authorize cutover.

**Safety and validation:** Structural parsing read only record keys, stable IDs for count/set comparison, and relationship-array lengths. No values from protected content fields or relationship targets/types were emitted. No tests were run because no application or catalog data changed.
