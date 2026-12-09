# Issue #25 — Canonical catalog evidence reconciliation

**Date:** 2026-12-09  
**Source catalog:** `src/data/works.json` on current `main`  
**Evidence source:** `docs/audits/2026-12-07-issue-25-record-field-evidence-matrix.csv`  
**Scope:** Structural mapping of the historical evidence register to the canonical catalog; no lore values inspected or emitted.  
**Catalog changes:** None.

## Result

The historical evidence register's stable record identifiers reconcile exactly with the canonical catalog:

- Canonical catalog: **35** work records.
- Evidence matrix: **35** distinct record IDs.
- Missing or extra record IDs: **0**.
- Historical evidence matrix: **670** rows across **20** legacy field names.
- Canonical catalog: **20** distinct fields across the 35 records.
- Relationship collection: **52** edges across the 35 work records.

This confirms identifier continuity and establishes a mapping starting point. It does **not** establish migration equivalence, factual correctness, or claim-level evidence coverage.

## Field mapping differences

Eighteen of the 20 historical matrix field names still occur in the canonical catalog. Two fields have changed representation:

| Historical evidence field | Canonical field | Reconciliation |
|---|---|---|
| `world` | `legacyWorld` | The old field-level evidence row must be treated as evidence about the retained legacy value, not as verification of a newly normalized world association. |
| `prereqs` | `relationships` | The old row is only an aggregate field-level disposition. It does not establish evidence or review status for each of the 52 current relationship edges. |

The canonical catalog still contains 20 fields because these two replacements preserve the field count. `publicationDatePrecision` remains optional (present on five records).

## Evidence coverage implications

1. **Stable IDs are preserved.** The 35 matrix record IDs match the 35 canonical work IDs exactly.
2. **The matrix is a legacy field-coverage register.** Its 670 rows describe the prior record/field inventory; they must not be presented as 670 independently verified claims in the normalized model.
3. **Relationship coverage needs edge-level reconciliation.** The 35 legacy `prereqs` rows cannot stand in for 52 independently reviewable relationship claims. The audit must link evidence to the applicable edge/claim once the shared #65 contract is available.
4. **Legacy world evidence must retain its scope.** A source that supported a legacy string does not automatically verify a canonical world association or a different granularity.
5. **Migration equivalence and factual verification remain separate.** Matching IDs and a field mapping do not promote any claim to verified or spoiler-approved.

## Ownership and next steps

- **#25:** Continue source verification and spoiler-safe evidence/disposition work. Reconcile claims against the canonical catalog without changing catalog values.
- **#65:** Define and implement the independent factual-review, spoiler-review, visibility, and invalidation contract. #25 should consume its claim/edge linkage shape rather than invent a competing review schema.
- **#36:** Own detailed source/provenance representation and apply only maintainer-approved factual corrections; do not duplicate #65's review lifecycle.
- **#66:** Own individual content and relationship retain/revise/defer/remove dispositions in the candidate baseline. #25 supplies evidence, not baseline migration decisions.
- **#32/#33:** Retain their distinct ownership of required-prerequisite readiness and non-gating relationship behavior.
- **#67:** Verify the implemented contract across synthetic surfaces.

The next substantive audit work should prioritize the unresolved edition/measurement evidence and claim-level source gaps, then provide #66/#36 with spoiler-neutral dispositions and evidence links. Do not repeat the completed structural inventory, infer a required prerequisite from a relationship label, or change catalog values as part of this audit.

## Validation boundary

This pass inspected only catalog record count, stable IDs, field names, optional-field presence, and relationship-edge count. It did not inspect or compare titles, descriptions, character references, crossover text, hint text, relationship targets/types, or other lore-bearing values. No tests were run because no code or catalog data changed.
