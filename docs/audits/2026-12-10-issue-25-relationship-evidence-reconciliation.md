# Issue #25 — Relationship evidence reconciliation checkpoint

**Status:** Evidence reconciliation is not yet complete.  
**Scope:** Reconcile the historical relationship audit with the neutral edge inventory from #66.  
**Catalog changes:** None.  
**Disclosure:** No work IDs, relationship targets/types, plot rationale, or source excerpts are recorded here.

## Why this checkpoint is needed

The historical #25 audit report records an aggregate editorial grouping of 52 relationships (9 required-prerequisite candidates, 28 recommended-context candidates, and 15 related-work candidates). That summary does not provide a durable edge-by-edge mapping from each conclusion to its supporting source, factual-review status, confidence, or spoiler-review/visibility decision.

The later #66 disposition ledger provides a complete neutral inventory of 52 edges (`edge-001` through `edge-052`), but intentionally assigns every edge **DEFER**. Those entries are candidate-eligibility dispositions, not semantic classifications or factual verification.

Accordingly, the historical 9/28/15 grouping is retained as an audit lead only. It must not be used as an approved migration map, and the aggregate counts must not be assigned to individual neutral edge references by inference.

## Current evidence status

| Dimension | Current status | Interpretation |
|---|---|---|
| Structural inventory | Complete | #66 accounts for all 52 edges with neutral references. |
| Factual verification | Not established per edge | No retained claim-level source mapping supports promotion of an individual edge to `verified`. |
| Semantic classification | Unresolved per edge | No edge is approved as required prerequisite, recommended context, related work, or removable. |
| Spoiler review | Not established per edge | Factual support does not authorize reader exposure; #65 review and visibility requirements remain independent. |
| Canonical migration | Not authorized | No catalog relationship type, target, or value may change from this checkpoint. |

This checkpoint does not assert that earlier private research was necessarily incorrect. It records that the evidence trail retained in the repository is insufficient to reproduce and review those per-edge conclusions under the current #65 contract.

## Required per-edge evidence record

For each neutral reference from #66, the #25 evidence workflow must retain in a structured repository data file (for example, JSON) or another appropriate code/data artifact:

- the neutral edge reference;
- a source URL or stable source reference and access/verification date;
- the narrow structured conclusion the source supports; narrative plot explanations and verbatim source excerpts are not needed in the evidence record;
- source class (official, corroborated secondary, or editorial guidance);
- factual status: `draft`, `needs_verification`, `verified`, or `disputed`;
- confidence and unresolved uncertainty;
- the supported semantic conclusion, or an explicit unresolved result;
- separate spoiler-review status and the approved visibility threshold under #65.

A broad author reading-order statement can establish general product guidance, but it does not automatically prove the necessity or optionality of every individual relationship. Do not infer an edge's meaning from its legacy type, graph position, series label, or the aggregate 9/28/15 counts.

## Downstream handoff

- #32 may consume only individually supported and approved required-prerequisite conclusions.
- #33 may consume only individually supported non-gating relationship conclusions.
- #66 may update candidate eligibility only after receiving the reviewed evidence outputs.
- #65 remains authoritative for factual-review/spoiler-review separation, visibility, and disclosure enforcement.
- #48 remains the integration and release gate.

If an edge cannot be safely verified or classified, preserve it as unresolved and request maintainer/editorial review. No catalog correction, edge promotion, or reader-facing exposure is authorized by this checkpoint.

## Next action

Continue the edge-by-edge evidence reconciliation using a straightforward structured code/data file. The mapping may retain the actual source references and relationship data needed for implementation; it does not need a restricted repository location or an obfuscation layer. Keep narrative spoiler explanations and source excerpts out of issues, PRs, commit messages, documentation prose, and ordinary development conversation. No separate evidence-management infrastructure is required.
