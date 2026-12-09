# Decision log

Record durable product and technical decisions here. Keep entries concise, spoiler-safe, and focused on the decision and its rationale. Add new decisions at the top.

## 2026-12-09 — Canonical content baseline decisions (#59)

- **Decision 1 — Preserve the application and progress foundation:** Retain the normalized catalog architecture, stable work IDs, typed relationship architecture, structural validation, central catalog-access boundary, and all existing reader progress. Reset content eligibility and approval state only; do not reset the app or progress foundation.
- **Decision 2 — Existing-content approval boundary:** Existing reader-facing values and relationship edges remain unapproved candidates until they meet the applicable factual-verification and spoiler-review requirements, except for these categories, which are safe to retain and display as-is: book title; planetary systems; book collection (for example, *Arcanum Unbounded*); the information currently shown in “Requires Groundwork From”; and type of work (for example, Novel or Essay). Retaining that display does not automatically approve each underlying relationship as a readiness-gating prerequisite.
- **Decision 3 — Legacy descriptions:** Remove existing `vibe` and `crossovers` description content from the new reader-facing baseline. Do not reuse, split, redact, or lightly paraphrase it. Any future description or teaser must be newly authored and independently fact-verified and spoiler-reviewed. Preserve prior wording in Git history.
- **Decision 4 — Relationship edges:** Treat every existing edge as an unapproved candidate and review it individually as a genuine required prerequisite, optional recommendation, contextual connection that does not affect reading readiness, or unnecessary/removable. Do not grandfather existing `required_prerequisite` labels.
- **Decision 5 — Chronology and classification metadata:** Exclude existing chronology, eras, recommendation groups, starting-path order, character references, and other connection metadata from the reader-facing baseline until each has a clear product purpose and explicit review disposition. Preserve internal metadata where appropriate for application behavior.
- **Decision 6 — Factual evidence:** Reuse #25's existing evidence register and keep remaining factual research in #25. Mapping evidence to the new catalog structure does not itself verify a claim under the new lifecycle.
- **Decision 7 — Implementation follow-ups:** After the baseline plan is finalized, create separate, independently reviewable issues for schema/access enforcement, content migration, and synthetic verification, each with distinct acceptance criteria and coordinated with the #48 integration and release gates.

**Rationale:** Establish an intentionally conservative reader-facing baseline without discarding the application/progress foundation, duplicating factual research, or combining distinct implementation risks. The maintainer approved all seven decisions in #59 on 2026-12-09.

## 2026-12-08 — Accept canonical catalog and retire migration baseline

- **Decision:** Accept `src/data/works.json` as the sole canonical catalog source after migration equivalence, target validation, and application compatibility were reviewed and accepted in PR #47.
- **Decision:** Retire `src/data/books.json`, the reversible migration transform/comparator, migration-only commands, and legacy-shape validation from the active repository. Keep the target structural validator and spoiler-neutral tests.
- **Rationale:** The frozen baseline and migration implementation remain available in Git history and the provenance record; retaining a second active copy and its maintenance machinery no longer provides value.


## 2026-12-07 — Right-sized catalog model and migration contract

- **Decision:** Keep the catalog in human-readable `works.json`, optional `collections.json`, and one `src/lib/catalog.js` access boundary; do not introduce a database, per-entity files, or generic join/provenance infrastructure for the current catalog.
- **Decision:** A work remains the stable, progress-tracked identity. Collections represent packaging/containment only and do not create duplicate progress identities; create a collections file only when the source contains supported collection records.
- **Decision:** Represent relationships as typed embedded edges. Only `required_prerequisite` edges affect readiness; other relationship types remain non-blocking.
- **Decision:** Preserve unresolved legacy semantics rather than guessing: copy the legacy classification into `legacyWorld`, retain unclassified duration fields as-is, preserve optional-field absence, and defer factual corrections to the source audit.
- **Decision:** Treat migration equivalence as proof of structural preservation only, not factual verification. Keep the frozen legacy source and stable work IDs so rollback and saved-progress compatibility remain straightforward.
- **Rationale:** These choices implement the maintainer-approved, right-sized design in #30/#31/#45 while avoiding premature normalization or silent editorial changes.

## 2026-12-05 — Issue-first planning and implementation handoff

- **Decision:** Use GitHub issues as the durable handoff between planning and implementation; keep planning and implementation sessions focused and separate where practical.
- **Rationale:** Agreed project workflow recorded in issue #18.

## 2026-12-05 — Branch and merge policy

- **Decision:** Create every feature/fix branch from the latest `main`, target PRs to `main`, and require explicit maintainer approval before merge.
- **Rationale:** Keep integration predictable and retain maintainer control of releases.

## 2026-12-05 — Spoiler-safe development

- **Decision:** Apply spoiler avoidance to source research, data, tests, documentation, GitHub artifacts, and user-facing communication.
- **Rationale:** The app is intended to guide readers who may not have completed the collection; development must not undermine that experience.

## 2026-12-05 — MVP baseline and release numbering

- **Decision:** Treat the existing MVP capability set as the `0.1.0` rollout baseline and ship the agent/workflow foundation as `0.1.1`.
- **Rationale:** Preserve a clear release history without fabricating individual historical introduction dates.

## 2026-12-05 — Local-first progress with optional cloud sync

- **Decision:** Keep browser-local progress available without account configuration; use optional Supabase-backed per-user sync when configured.
- **Rationale:** Avoid making account setup a prerequisite for using the reading companion.
