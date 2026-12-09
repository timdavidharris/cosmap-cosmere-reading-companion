# Issue #25 — Resumption checkpoint

**Date:** 2026-12-09  
**Status:** Active; factual/evidence reconciliation resumed.  
**Catalog changes:** None.  
**Scope:** Research, evidence reconciliation, and spoiler-safe dispositions only.

## Resolved dependencies

- The approved spoiler policy and visibility matrix, plus the read-only structural catalog/access-path audit, are integrated on `feature/48-spoiler-policy` (PRs #54, #58, #60, and #61).
- The canonical content-baseline decisions are finalized in #59 and recorded through PR #64.
- The independent factual-verification and spoiler-review lifecycle is specified in #57 and merged through PR #58.
- #65 owns implementation of the claim-level review/visibility contract; #66 owns the candidate content baseline and individual content/edge dispositions; #67 owns synthetic cross-surface verification.

## Existing evidence retained

The prior audit archive is carried forward without rewriting its historical findings:

- The interim source-audit report.
- Consolidated findings.
- Publication-date review.
- Length/pagination review.
- The 670-row record/field evidence matrix.
- The 35-record Open Library cross-check.

The evidence matrix is a coverage/disposition register, not proof that all populated values are verified. Historical structural checks remain complete and will not be repeated absent a concrete discrepancy.

## Work resumed

1. Reconcile the existing evidence against the canonical catalog and stable work identifiers on current `main`; distinguish evidence carried forward from evidence that must be rechecked because the catalog/model changed.
2. Coordinate the minimum claim-level evidence/provenance fields with #65 so the audit register can map cleanly to the implemented review envelope without duplicating its schema/access implementation.
3. Continue unresolved factual checks under `docs/agents/DATA_GUIDELINES.md`, prioritizing public-release event evidence, edition-specific pagination and audio duration, and unresolved work/publication identity.
4. Reconcile supported chronology, classification, and relationship claims while keeping editorial recommendations separate from canon and required prerequisites.
5. Apply the approved spoiler policy to claim-level dispositions. Do not include sensitive values, source excerpts, or plot rationale in this report or public GitHub discussion.
6. Produce a spoiler-neutral correction/review ledger for maintainer approval. Do not change catalog values or silently promote a claim to eligible status.

## Explicit non-goals

- Repeating the completed structural inventory or claiming migration equivalence as factual verification.
- Implementing the review envelope or access evaluator (#65).
- Rebuilding or reclassifying the candidate content baseline (#66).
- Implementing end-to-end synthetic verification (#67).
- Applying catalog corrections or making reader-facing reclassifications.

## Branch provenance

The historical audit branch had materially diverged from current `main` (328 commits ahead and 147 behind at the resumption check). To avoid importing stale branch history or unrelated changes, this resumption branch was created directly from current `main` and carries forward only the six existing audit artifacts plus this checkpoint. No application, catalog, test, package, or release files are changed.
