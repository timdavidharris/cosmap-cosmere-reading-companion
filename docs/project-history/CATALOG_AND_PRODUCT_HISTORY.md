# Catalog, evidence, and product work history

This document summarizes the catalog and reader-facing workstreams represented in the December 11, 2026 open issue backlog. It is not an active implementation plan.

## Product-level coordination

Issue [#120](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/120) coordinated a reader-focused catalog delivered incrementally. The intended product capabilities included reading readiness and progress, practical measurement metadata, supported work classifications, optional context/related-work discovery, and carefully protected details.

Its useful product principles were:

- Deliver independently safe, complete improvements when their own criteria and relevant safety checks pass.
- Do not make the entire catalog audit or every catalog migration a prerequisite for unrelated safe improvements.
- Omit or keep unavailable unknown, disputed, or unsupported information rather than guessing.
- Keep evidence gathering, catalog implementation, reader-facing behavior, and release authorization distinct.

The old issue also contained requirements tied to the superseded claim-level/per-edge spoiler review system and a coordinated integration branch. Those requirements are not current.

Issue [#104](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/104) was the technical coordination umbrella for the canonical catalog model. Its main domains remain conceptually distinct: required-prerequisite readiness (#32), optional relationships (#33), publications and containment (#35), and provenance/corrections (#36). Closing the umbrella does not collapse those domain distinctions or certify every proposed change as implemented.

## Factual research and evidence

Issue [#25](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/25) was the broad evidence-review stream. Its focused children/issues separated the appropriate research units:

- [#107](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/107) — relationship evidence and semantic disposition.
- [#108](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/108) — representative page lengths and standard-audiobook runtimes.
- [#109](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/109) — chronology, era, world/system, and work classifications.
- [#110](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/110) — character references and cross-work factual claims.
- [#111](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/111) — editorial metadata, rationale, and taxonomy.

The research work distinguished factual support from editorial meaning. A relationship can be factually real without being a required reading prerequisite. A source can support a measurement only for a particular publication or recording. Chronology must not be used to infer a prerequisite. Editorial guidance should not be presented as canon.

The #25 discussion records partial evidence-register work, a focused research follow-up, and some maintainer dispositions. For example, it records a deferred unresolved relationship case and a separately approved readiness decision. Those decisions remain historical context and should be revalidated against current catalog state before any future edit. Do not infer or expose underlying plot details from the issue history.

### Measurement standard

The maintainer deliberately replaced the earlier exhaustive/global-maximum measurement requirement with a practical standard for #108:

- Select one reasonable, identifiable English-language print/graphic publication and one reasonable, identifiable English-language standard audiobook recording where applicable.
- One credible, attributable source per measurement is sufficient.
- Prefer official author, publisher, or provider sources when readily available; credible retailers, libraries, and bibliographic sources are acceptable otherwise.
- Preserve enough edition/recording context to identify what the measurement describes.
- Note material ambiguity or conflict, but do not exhaustively compare editions or chase minor variation.
- Keep standard audiobook runtimes distinct from dramatized audio adaptations.
- Record unavailable/not-applicable when a reasonable source cannot be found without disproportionate effort.

This is a historical, scoped decision for the #108 measurement pass, not a universal evidence rule for every catalog fact.

## Catalog model domains

### Required prerequisites and readiness — #32

The proposed migration replaced the implicit prerequisite field with explicit typed required-prerequisite relationships. Readiness should be calculated only from those relationships. Narrative role, chronology, publication order, recommendations, and optional context must not silently create prerequisites.

The design aimed to preserve stable work IDs, existing reader progress, legitimate out-of-order completion, and the locked-completion flow. It also called for validation of missing, duplicate, self-referential, and cyclic required relationships.

Readiness is not spoiler authorization. A work being ready to read does not reveal protected details about it.

### Optional relationships — #33

The proposed relationship tiers were recommended context and related work. Both are non-gating: they must not change readiness, progress actions, or completion eligibility. Recommended context is optional; related work implies no reading order. Factual/semantic evidence may be assessed edge by edge, but that is not a separate spoiler approval process.

### Publications, containment, and measurements — #35

The publication model aimed to preserve narrative work as the stable reading/progress identity while representing publications and collections separately. A work may appear in a standalone publication and in one or more collections without becoming duplicate works. Publication containment is distinct from narrative series membership and required prerequisites.

The issue also proposed typed publication-associated measurements, with print page counts, standard audiobook runtimes, and dramatized audio adaptations kept distinct. Edition-level detail was to remain proportionate to demonstrated product needs.

### Provenance and approved corrections — #36

The provenance workstream aimed to record source references, evidence type, confidence, verification date, and uncertainty, and to apply only maintainer-approved factual corrections. Provenance is internal by default and should not be exposed as ordinary reader-facing metadata.

The later policy alignment removed any dependency on claim-level spoiler-review states or visibility approval fields as part of provenance. Evidence quality and spoiler authorization remain independent.

### Publication-date corrections — #42

The focused date task proposed applying only maintainer-reviewed findings from #25. It emphasized preserving the evidence-supported precision—day, month, or year—rather than fabricating a more precise date. It also distinguished separate original publication events from later collected editions.

## Reader-facing measurement preference — #52

Issue #52 proposed a preference with three modes: Pages, Audiobook, and Both, defaulting to Both when no preference exists. It would display only supported measurements, omit unavailable values, persist the setting, and apply consistently across cards, lists, details, and summaries.

The preference was intended to consume typed data from the catalog model, not research or invent measurements. It explicitly avoided substituting a dramatized audio adaptation for a standard audiobook.

## Editorial metadata — #111

The editorial review proposal covered descriptions, reading hints, vibe descriptions, and mood/tag assignments. It sought to distinguish editorial guidance from factual assertions and required reading dependencies, document a coherent vocabulary, and flag unsupported factual claims for evidence review.

It did not authorize silent rewriting, bulk removal, or changes to catalog values. Any future editorial changes require a fresh, narrow review.

## Current-policy alignment across these workstreams

Any future catalog work must follow the current [work-based spoiler policy](../agents/SPOILER_POLICY.md), not the older issue language. Factual research, provenance, publication metadata, relationship semantics, and editorial quality may remain useful disciplines; none creates a claim-level or per-edge disclosure approval requirement.

This archive does not claim these workstreams are complete. It records their purpose and closes the old planning records as part of the clean-slate reset.
