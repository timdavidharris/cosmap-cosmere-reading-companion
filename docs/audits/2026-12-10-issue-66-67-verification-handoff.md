# Issue #66 → #67 synthetic verification handoff

**Prepared on:** 2026-12-10  
**Integration branch:** `feature/48-spoiler-policy`  
**Candidate:** `src/data/candidates/issue-66-candidate.json`  
**Upstream issue:** #66  
**Verification owner:** #67

## Purpose and boundary

This document hands the isolated #66 candidate to #67 as an input for final synthetic cross-surface verification. It is not a final verification result, a content approval, a production-readiness statement, or authorization to activate the candidate.

The candidate remains `isolated_candidate_not_active`. It is separate from the canonical runtime source, `src/data/works.json`. The app entry point initializes the existing catalog/access layer; this handoff does not wire the candidate into runtime behavior.

## Candidate contract for verification

The candidate contains 35 stable work identities and preserves their order. Each work contains only:

- its stable internal `id`;
- the exact title claim carried under the approved #59 safe-as-is exception;
- an optional exact planetary-system claim where present in the approved baseline;
- the existing prerequisite title/card-link display exception, explicitly marked display-only;
- deny-by-default eligibility flags with readiness semantics deferred.

The candidate-level inventory also records 20 field-category dispositions and 52 neutral relationship-edge dispositions (`edge-001` through `edge-052`). Every edge disposition is `defer`; none is approved as a required prerequisite, optional recommendation, or contextual disclosure. Do not infer relationship semantics from the legacy catalog or from the existence of an inventory row.

The approved collection and work-type categories have no distinct source records/field in this catalog; no values were inferred or fabricated. Legacy `vibe` and `crossovers` description content is removed from the candidate and must not be reused.

## Existing #66 regression evidence

- `tests/issue-66-candidate.test.js`: checks the 20 field dispositions, all 52 neutral edge references, stable work identity parity, isolated/default-deny state, exact approved claim carry-forward, and absence of removed/deferred values from candidate claims.
- `tests/issue-66-compatibility.test.js`: checks 35 unique stable IDs, candidate ID/order parity, the complete 52-edge neutral disposition inventory, one-to-one synthetic progress-ID resolution, and local progress-array round-tripping.
- `docs/audits/2026-12-10-issue-66-disposition-ledger.md`: field and edge disposition rationale.
- `docs/audits/2026-12-10-issue-66-migration-compatibility.md`: stable identity and progress compatibility report.

These checks are migration-specific evidence only. They do not replace #67's end-to-end policy matrix crosswalk or surface coverage.

## Required #67 verification

Use synthetic work IDs, claim values, relationship targets/types, progress sets, and neutral sentinel strings only. Do not copy actual catalog prose, lore, source excerpts, or protected relationship targets into fixtures, test names, logs, or screenshots.

1. **Candidate isolation and eligibility**
   - Confirm the candidate remains non-runtime data and cannot be imported by app entry points or derived-data consumers.
   - Confirm candidate claims expose only the exact approved baseline exceptions.
   - Confirm unlisted, removed, revised, and deferred fields remain absent/denied; candidate status and deny defaults cannot be overridden by readiness.
   - Confirm all 52 neutral edge dispositions remain deferred and do not create visible relationship labels, links, counts, filters, or readiness dependencies.

2. **Central access and review lifecycle**
   - Crosswalk synthetic factual and spoiler-review status combinations, malformed/missing contracts, stale snapshots, invalid visibility types, and invalid completion inputs against the #65 schema/access contract.
   - Verify only explicit validated completion satisfies visibility requirements; readiness, shelves, ordering, or prerequisite satisfaction alone do not.
   - Verify unmarking completion immediately revokes newly unauthorized values and derived signals.

3. **Relationship and prerequisite separation**
   - Test edge disclosure independently from target-work metadata and readiness.
   - Cover the narrow prerequisite title/card-link display exception without exposing other target metadata or promoting a deferred edge to readiness semantics.
   - Cover non-gating relationship behavior without duplicating the runtime ownership of #32/#33.

4. **Every disclosure surface**
   - Cards and table rows.
   - Search text/results, filters, sorting, grouping, and counts.
   - Quick shelves, navigation, jump targets, and empty states.
   - Accessible names/labels and rendered DOM metadata.
   - Direct raw-field and legacy bypass regression paths identified by #48.

5. **Baseline and compatibility**
   - Verify exact safe-as-is title and planetary-system exceptions without broadening approval to adjacent fields.
   - Keep collection/work-type absence explicit; do not synthesize values.
   - Retain #66's stable-ID/progress compatibility regression coverage.

## Completion criteria

#67 owns the final synthetic cross-surface sign-off and should record the matrix-to-test crosswalk, any uncovered surface or confirmed gap, and full `npm test` / `npm run build` outcomes. A passing #66 suite alone is not sufficient to close #67 or satisfy #48's final release gate.

No real reader progress, account, remote service, or production data is needed or authorized for this handoff.
