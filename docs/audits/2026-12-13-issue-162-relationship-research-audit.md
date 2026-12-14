# Issue #162 relationship research audit (internal; spoiler-bearing findings permitted)

**Status:** Inventory established; relationship research has not started.  
**Date:** 2026-12-13  
**Ledger:** [issue-162-relationship-research-ledger.json](../research/issue-162-relationship-research-ledger.json)

## Scope and inventory

The ledger contains one subject for each of the 35 works in the canonical catalog at kickoff. This is a coverage denominator, not a target edge count: a work may legitimately have no supported optional relationship.

## Research method

For each work, identify candidate relationships and capture the actual factual or editorial finding, source URL, precise section/locator, access date, evidence type (official/author-confirmed, secondary, or editorial recommendation), proposed type (recommended context or related work), uncertainty, and disposition. Distinguish optional recommendations from hard prerequisites. Do not infer a canonical reading order.

Research is planned as an iterative Gemini collaboration: prepare bounded prompts, collect candidate findings, review them together, return corrections or unresolved questions for another pass, and include human review at meaningful checkpoints. Only explicitly accepted findings may enter reader-facing catalog data. The ledger is the source of truth; unresolved candidates remain out of the live catalog.

## Implementation discovery

- The catalog already stores typed relationships on each work.
- required_prerequisite, recommended_context, and related_work are already accepted relationship types by the structural validator.
- catalog.js derives readiness prerequisites exclusively from required_prerequisite; getStatus and missing-prerequisite calculations therefore already exclude optional relationships.
- Relationship visibility is currently centralized through getVisibleWorkRelationships, gated by completion of the owning work. Relationship rendering is not yet wired into the work details UI.
- actions.js normalizes completed, currently-reading, and Up Next shelves and rejects locked works from active shelves.
- The current completion checkbox flow in src/ui/controls.js refreshes the UI after completion but does not offer a next-read prompt.
- src/ui/quickShelf.js currently fills the journey panel with current shelves followed by browse-order suggestions.

## Constraints and open implementation questions

- Preserve the existing relationship schema unless inspection demonstrates a concrete missing field; avoid duplicate relationship models.
- Add provenance to relationship records only if the existing catalog conventions and research workflow support a clear, validator-enforced representation. Keep evidence details out of reader-facing fields.
- Determine whether derived_from has separate semantics and whether it belongs in this feature's reader-facing relationship sections; do not conflate it with the two requested optional types.
- Keep every optional edge non-gating and keep all relationship display/navigation behind the owning-work visibility boundary.
- Recommendation candidates must be computed from the full progress state and filtered by readiness, completion, current reading, and Up Next membership. Suggestions must not mutate state until the reader chooses an action.

## Tooling limitation

No Gemini connector or Gemini research tool is available in the current workspace. Gemini-assisted research passes are therefore pending an external handoff. This is not permission to invent candidates or treat generated text as evidence.

## Current coverage

- Inventory subjects: 35
- Research started: 0
- Explicitly accepted: 0
- Needs review: 0
- Pending: 35

Update this audit at research checkpoints and reconcile every subject against the ledger before handoff.
