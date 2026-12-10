# Issue #32 — readiness mapping checkpoint

**Milestone:** 1 — readiness relationship contract and regression baseline  
**Integration branch:** `feature/48-spoiler-policy`  
**Work branch:** `feature/32-required-prerequisites-m1`

## Contract confirmed

Readiness is a narrow projection of the shared typed relationship model:

- Only an edge whose type is exactly `required_prerequisite` participates in readiness and required-prerequisite graph validation.
- `recommended_context`, `related_work`, `derived_from`, unknown, and future relationship types are non-gating for this issue.
- When a typed `relationships` array is present, its required-edge set is authoritative. An empty set means no required dependency is modeled; it does not infer a dependency from narrative roles or legacy aliases.
- Explicit completion of a known work remains representable even when its required prerequisites are incomplete.

## #66 migration handoff

The #66 disposition ledger inventories 52 source edges and assigns every one a neutral `DEFER` disposition. It explicitly does not classify any edge as a confirmed required prerequisite, recommended context, related work, or removable relationship. The candidate remains isolated and is not an active runtime source.

Accordingly, #32 must not infer or bulk-promote those 52 edges. The existing stable work-ID set and edge references are preserved. Canonical edge migration is a later milestone gate and requires a reviewed edge-level mapping from the owning evidence/review process and maintainer approval where semantics are not established. This checkpoint records the boundary; it does not alter canonical catalog data.

## Regression coverage

`tests/issue-32-readiness-contract.test.js` uses synthetic identifiers to cover:

- required edges gating readiness while optional/narrative edge types do not;
- an explicitly empty typed edge list taking precedence over a legacy alias;
- optional edges not entering required-graph validation;
- missing, duplicate, self, and cyclic required-edge findings; and
- explicit out-of-order completion.

No protected catalog values, work-specific rationale, or real user progress are included.
