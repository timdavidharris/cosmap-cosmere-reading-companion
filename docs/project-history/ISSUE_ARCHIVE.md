# Open issue archive

**Cutoff:** 2026-12-11  
**Scope:** Every issue that was open in `timdavidharris/cosmap-cosmere-reading-companion` at the archive cutoff (20 issues).

All entries are preserved as historical context. The linked GitHub issue contains the complete original body and discussion.

## Register

| Issue | Historical title | Archive disposition |
|---|---|---|
| [#48](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/48) | Maintain CosMap's canonical spoiler policy and scoped release gates | Policy documentation and direction superseded the original strict model. Work-based policy is current; runtime simplification was split into #124/#126. Retired with history preserved. |
| [#126](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/126) | Simplify runtime disclosure to the work-based access contract | Proposed next implementation step after the work-based policy. Not implemented by this issue at archive time; future implementation requires a newly scoped issue against current `main`. |
| [#124](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/124) | Audit runtime and catalog implementation against work-based spoiler policy | Read-only impact audit was reported in [PR #125](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/pull/125). No runtime, schema, catalog, or progress changes were part of the audit. |
| [#120](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/120) | Deliver the reader-focused Cosmere catalog incrementally | Product-level coordination umbrella; its workstreams and incremental-release principles are summarized in [catalog history](CATALOG_AND_PRODUCT_HISTORY.md). Not an active parent after reset. |
| [#111](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/111) | Review editorial catalog metadata and its reader-facing rationale | Proposed editorial quality/taxonomy review. No bulk copy or catalog changes authorized; unresolved ideas retained as reference. |
| [#110](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/110) | Verify character references and cross-work connection claims | Factual evidence review was proposed; any claim-level spoiler-review lifecycle in the older body was superseded. No catalog disclosure or edit authorized. |
| [#107](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/107) | Complete edge-by-edge evidence and disposition audit for catalog relationships | Edge-level factual/semantic evidence may be useful; per-edge spoiler authorization was explicitly removed from scope. No catalog relationship changes authorized by the audit. |
| [#104](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/104) | Coordinate implementation of the canonical catalog model | Technical coordination umbrella for readiness, optional relationships, publication/containment, and provenance. Retired as a parent; child scopes are historical only. |
| [#36](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/36) | Add provenance records and apply approved source-audit corrections | Provenance and approved factual correction workstream. Factual evidence remains distinct from spoiler authorization; no unapproved corrections are implied. |
| [#35](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/35) | Model publications and work containment for acquisition guidance | Publication/containment and typed measurement model workstream. Preserve separation between narrative work identity, publication containment, series, and prerequisites. |
| [#33](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/33) | Add recommended-context and related-work relationships | Optional, non-gating relationship semantics. These relationships must not affect readiness or progress eligibility. |
| [#32](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/32) | Migrate readiness to explicit required-prerequisite relationships | Required-prerequisite graph/readiness migration. Readiness is not spoiler authorization; preserve explicit completion and progress compatibility. |
| [#25](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/25) | Coordinate practical evidence review for the Cosmere catalog | Broad factual evidence/research stream, with existing reports and partial review decisions. Research findings do not themselves authorize catalog edits or disclosure. |
| [#52](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/52) | Add a user preference for displaying pages, audiobook runtime, or both | Reader-facing Pages / Audiobook / Both preference. Proposed only; consumes typed measurement data and must tolerate missing values. |
| [#108](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/108) | Establish reasonably supported page lengths and audiobook runtimes | Practical measurement evidence pass. Maintainer-approved threshold: one credible attributable source per representative measurement is sufficient; do not demand global maxima or exhaustive edition comparison. |
| [#109](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/109) | Verify catalog chronology, era, world, and work classifications | Factual and definitional classification review; do not infer prerequisites from chronology or publication order. |
| [#42](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/42) | Apply audited publication-date corrections with explicit precision | Focused application of approved date findings, preserving day/month/year precision and avoiding fabricated precision. |
| [#41](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/41) | Update agent reference tools and clarify spoiler-data review policy | Reference-project documentation and agent-guidance reconciliation. Some guidance is already reflected in current data guidelines; remaining ideas are not active work. |
| [#39](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/39) | Use npm ci for deterministic GitHub Actions installs | Independent CI maintenance proposal; no completion is claimed by this archive. |
| [#37](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/37) | Harden local progress persistence and account lifecycle coverage | Independent local-first persistence/account lifecycle hardening proposal; no schema redesign or implementation is implied. |

## Work already completed or recorded elsewhere

This backlog included issues that were still open even though some deliverables had already been produced or merged. The important linked artifacts include:

- [PR #123](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/pull/123) — work-based spoiler-policy documentation revision.
- [PR #125](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/pull/125) — read-only runtime/catalog implementation impact audit.
- [PR #127](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/pull/127) — main-first workflow documentation proposal associated with retiring the former integration branch.
- [PR #97](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/pull/97) and [PR #98](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/pull/98) — evidence-register validation and focused research follow-up recorded in #25.
- [PR #96](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/pull/96) — prior relationship evidence work referenced in #25.
- [PR #61](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/pull/61) — earlier read-only structural catalog/access-path audit.
- [PR #64](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/pull/64) — canonical content-baseline decisions from the earlier phase of #48.

The exact state of any PR or branch should be checked in GitHub before relying on it for future implementation. The links are historical provenance, not an instruction to merge or revive those changes.

## Important scope corrections preserved

Several open issue bodies contained requirements that were later superseded. The current decisions are:

1. The work-based spoiler policy supersedes claim-level factual/spoiler review lifecycles, per-edge disclosure authorization, and the detailed multi-threshold matrix.
2. Factual evidence and provenance remain valuable, but they do not grant permission to disclose information.
3. Reading readiness and spoiler authorization are separate concepts.
4. Required prerequisites are distinct from optional recommended-context and related-work relationships.
5. Publication containment, narrative series membership, and reading prerequisites are distinct relationships.
6. The practical measurement standard for #108 is representative and source-supported, not a global maximum or exhaustive edition audit.
7. Incremental release remains a useful product principle, but this archive does not carry forward the former coordinated feature-branch release train.

## Reset rule

All 20 issues are closed as an administrative backlog retirement, not marked as completed deliverables. If any archived idea is selected later, create a new issue with a fresh scope, current dependencies, current policy alignment, and a main-based implementation branch. Do not reopen or reuse the archived acceptance criteria wholesale.
