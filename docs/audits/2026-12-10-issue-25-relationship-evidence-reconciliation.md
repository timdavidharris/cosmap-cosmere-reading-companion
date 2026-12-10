# Issue #25 — Relationship evidence reconciliation checkpoint

**Status:** Evidence reconciliation is not yet complete.  
**Scope:** Reconcile the historical relationship audit with the neutral edge inventory from #66.  
**Catalog changes:** None.  
**Disclosure:** No work IDs, relationship targets/types, plot rationale, or source excerpts are recorded here.

## Why this checkpoint is needed

The historical #25 audit report records an aggregate editorial grouping of 52 relationships (9 required-prerequisite candidates, 28 recommended-context candidates, and 15 related-work candidates). That summary does not provide a durable edge-by-edge mapping from each conclusion to its supporting source, factual-review status, confidence, or spoiler-review/visibility decision.

The later #66 disposition ledger provides a complete neutral inventory of 52 edges (`edge-001` through `edge-052`), but intentionally assigns every edge **DEFER**. Those entries are candidate-eligibility dispositions, not semantic classifications or factual verification.

Accordingly, the historical 9/28/15 grouping is retained as an audit lead only. It must not be used as an approved migration map, and the aggregate counts must not be assigned to individual neutral edge references by inference.

## Structured register created — 2026-12-09

The first edge-level register is now stored at [`2026-12-09-issue-25-relationship-evidence.json`](2026-12-09-issue-25-relationship-evidence.json). It snapshots all 52 current catalog edges in the same traversal order as the #66 neutral references and records the source/target/type needed to reconcile each edge. Each entry starts factual verification at `needs_verification`, with no edge-specific evidence, semantic disposition `unresolved`, and spoiler review `not_reviewed` with no visibility threshold. The two official author-guidance references are retained as shared context only; they are deliberately not attached as evidence for individual edges.

The register's snapshot is tied to the current `src/data/works.json` blob. A focused Vitest suite verifies that the register covers every catalog edge exactly once, preserves traversal order, and does not silently assign the historical aggregate counts or treat general guidance as edge-specific evidence.

This is an auditable starting point, not a semantic classification or approval. No catalog data or reader-facing behavior changed.

## Batch 1 — official series-sequence evidence (2026-12-10)

The structured register now contains 46 edges with attributable source records, using official and corroborated secondary sources. Factual status is 43 `verified`, seven `needs_verification`, and two `disputed`; six of the seven unverified edges have no edge-specific source, while one has a relevant source but insufficient claim-level support. Forty-two edges have **proposed** semantic dispositions for maintainer review (fifteen recommended-context, two required-prerequisite, and twenty-five related-work candidates). Ten remain semantically unresolved, with four explicitly flagged for maintainer review.

These are audit proposals, not approved catalog classifications. The source records retain URLs, access dates, source types, and narrow spoiler-safe conclusions. The corresponding factual evidence references follow the #65 `id`/`sourceType` contract. The forty-two proposed dispositions are not approved for runtime use; no spoiler review or visibility approval has been performed. All 52 edges remain spoiler-unreviewed.

The focused test suite now checks source-reference resolution, official-source attribution, the initial proposal set, unresolved composite-record handling, and the continued independence of spoiler review. The canonical catalog and reader-facing behavior remain unchanged.

## Batch 2 — additional series and companion-work evidence (2026-12-10)

Three more edges received source-level review. Two have official evidence supporting proposed semantic dispositions: one recommended-context candidate based on author-confirmed series sequence, and one required-prerequisite candidate based on explicit author guidance that prior series reading is needed for the companion work. A third source confirms prequel status but does not establish that the associated later novel is required or recommended beforehand, so that edge remains unresolved and needs further review.

No disposition in this batch is approved for catalog/runtime use. Factual verification and semantic proposal status remain independent from spoiler review; all 52 edges are still spoiler-unreviewed. The catalog and reader-facing behavior remain unchanged.

## Batch 3 — Stormlight sequence evidence (2026-12-10)

Five additional edges now have official author-page evidence confirming the series sequence or the placement of an intermediate novella. Each supports a **proposed recommended-context** disposition rather than a hard prerequisite. The source page establishes order and sequel/placement facts; it does not establish that readers cannot understand a later work without the earlier one.

These five proposals are recorded independently from factual verification and spoiler review. None is approved for catalog/runtime use, and no spoiler visibility decision has been made. The canonical catalog remains unchanged.

## Batch 4 — later-series and companion-work evidence (2026-12-10)

Six more edges received official source review. Five have verified sequence or follow-on evidence and are recorded as proposed recommended-context dispositions. One has conflicting directional evidence: the official author source indicates that the purported prerequisite is not in the required earlier position. That edge is marked factually **disputed**, its semantic disposition remains unresolved, and it requires maintainer review rather than an automatic reversal.

This batch reinforces the distinction between series sequence, optional reading context, and a strict prerequisite. The five proposed dispositions are not approved for catalog/runtime use. The disputed edge remains unresolved; no catalog changes or spoiler approvals were made.

## Batch 5 — final Mistborn-era sequence evidence (2026-12-10)

One additional edge now has official evidence confirming the author-described continuation between successive installments. It is recorded as a proposed recommended-context disposition, not a strict prerequisite. The official page also discusses broader cross-series elements, but those references do not independently substantiate the remaining candidate edges; those remain unresolved rather than being inferred from general franchise connections.

No catalog values or reader-facing behavior changed. The new proposal remains unapproved, and spoiler review remains outstanding for every edge.

## Batch 6 — unordered companion-work relationships (2026-12-10)

Two edges now have official author evidence establishing that the associated works belong to the same named story grouping but may be read in any order. Both are proposed as **related-work** dispositions rather than prerequisites or ordered context. The source distinguishes chronological placement from reading requirements, so chronology alone is not used to impose a reading gate.

These two proposals are unapproved audit outputs. Factual verification does not confer spoiler approval; both edges remain spoiler-unreviewed, as do all other edges. No catalog change was made.

## Batch 7 — standalone cross-series context and direction conflict (2026-12-10)

Two additional edges received official-source review. One is supported only as a **related-work** association through shared-world context; the source does not establish a reading prerequisite. The other is factually **disputed** because the author's explicit intended sequence conflicts with the direction encoded by the current edge. That disputed item remains semantically unresolved and requires maintainer review; no automatic reversal or catalog edit is made.

Two adjacent candidates in this cluster remain unresolved because the inspected official material does not establish the specific edge-level prerequisite claim. The audit does not infer prerequisites from broad series adjacency or shared-universe status.

## Batch 8 — companion fiction and system-essay context (2026-12-10)

Four additional edges were reconciled. The short prequel is treated as a related work, not a required prerequisite. Three planetary-system essays are treated as related contextual resources for works set in their corresponding systems. These conclusions use official collection guidance plus corroborating secondary references for the setting mappings; the latter are marked as secondary evidence and confidence is moderate.

All four dispositions are proposals only. The essays and companion story are not prerequisites for readiness, and no reader-facing behavior or canonical catalog values changed. Spoiler review remains untouched.

## Batch 9 — cross-series character and setting associations (2026-12-10)

Four further edges now have corroborated source support for direct cross-series associations: two link Stormlight works to the standalone novel that provides background for recurring continuity, one links a later Stormlight volume to a Mistborn companion story through an explicitly confirmed character identity, and one links a Sel-origin entity in Stormlight to the Sel setting of an earlier novel. These are all proposed **related-work** dispositions, not prerequisites.

The relevant author Q&A transcripts and setting references are marked as corroborated secondary sources. Their use establishes the relationship only; it does not authorize a reader-facing spoiler disclosure. All four proposals remain unapproved, and the catalog is unchanged.

## Batch 10 — later-era crossover evidence and one unresolved reading recommendation (2026-12-10)

Three further edges now have attributable evidence. Two are proposed related-work associations: one through shared setting context, and one through a character appearing in both the earlier Stormlight volume and the later standalone novel. A third has verified direct character continuity, but its semantic disposition remains unresolved: the author recommends one unspecified collection story before the later novel and deliberately does not identify it, so the evidence cannot safely map that requirement to this particular edge.

The unresolved edge is marked for maintainer review rather than inferred from a search-result tag or general context. The two related-work proposals are not prerequisites. All three remain spoiler-unreviewed, and the catalog is unchanged.

## Batch 11 — standalone crossovers and recurring-character context (2026-12-10)

Seven more edges now have source-backed related-work proposals. These cover shared Elantrian context, a recurring kandra across Mistborn-era and standalone works, a recurring Cryptic across three Stormlight volumes and a standalone work, and a shared Threnody setting reference. The evidence is drawn from corroborated secondary reference pages that cite the underlying works; none of these associations establishes a required reading order.

The seven semantic dispositions are proposals only. Their spoiler visibility remains unreviewed, and the canonical catalog remains unchanged.

## Batch 12 — Isles cross-series and planetary-system context (2026-12-10)

Two additional edges now have corroborated secondary evidence. One is a related-work association through a recurring character shared with a later Stormlight volume. The other links the novel's setting to its corresponding planetary-system essay in Arcanum Unbounded. Both are contextual associations, not prerequisites.

The remaining candidate links involving this late-timeline work are not inferred from broad franchise chronology or the mere presence of off-world characters; they remain unresolved pending more specific evidence.

## Batch 13 — faction, setting, and shared-concept context (2026-12-10)

Three more edges now have corroborated secondary support for related-work proposals. One links two works through the Ghostbloods' cross-series continuity; one links a standalone novel and a novella through the Dawnshard concept, while explicitly avoiding an inference that they concern the same bearer; and one links a later work's Scadrian presence to an earlier Scadrial-set novel. These are contextual associations, not prerequisites.

The evidence is intentionally scoped narrowly: shared factions, settings, or concepts do not imply that one work must be read before another. All three dispositions remain proposals and spoiler-unreviewed.

## Current evidence status

| Dimension | Current status | Interpretation |
|---|---|---|
| Structural inventory | Complete | #66 accounts for all 52 edges with neutral references. |
| Factual verification | Partial | Forty-six edges have attributable source references: forty-three narrow claims are verified, seven remain in need of verification, and two are disputed. Six of the seven unverified edges have no edge-specific source; one has a relevant source attached but insufficient to verify the claimed relationship. |
| Semantic classification | Partial proposals only | Forty-two evidence-backed dispositions are proposed for maintainer review (fifteen recommended-context, two required-prerequisite, and twenty-five related-work candidates); none is approved for catalog/runtime use. Ten edges remain semantically unresolved. Four are explicitly flagged for maintainer review: two disputed direction claims, one composite-record mismatch, and one verified relationship whose exact semantic category remains ambiguous. |
| Spoiler review | Not started | All 52 edges remain `not_reviewed`; no visibility requirement is approved. |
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

Continue edge-by-edge source reconciliation in the structured register. For each edge, add an attributable source and narrow supported conclusion before changing its factual status or semantic disposition; review spoiler status and visibility independently. Keep unresolved cases unresolved. The mapping may retain actual source references and relationship data; no restricted repository location, obfuscation layer, or separate evidence-management infrastructure is required. Keep narrative spoiler explanations and source excerpts out of issues, PRs, commit messages, documentation prose, and ordinary development conversation.
