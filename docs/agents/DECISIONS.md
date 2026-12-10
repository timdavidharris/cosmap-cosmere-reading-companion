# Decision log

Record durable product and technical decisions here. Keep entries concise, spoiler-safe, and focused on the decision and its rationale. Add new decisions at the top.

## 2026-12-10 — Protect the web-app experience, not repository secrecy

- **Decision:** Spoiler protection is enforced in the web app's reader-facing behavior. Canonical code and structured data may contain the spoiler-bearing values, relationships, classifications, and source mappings required by the product; they do not need obfuscation or a separate restricted evidence system solely to conceal repository contents.
- **Decision:** Keep narrative spoiler explanations and source excerpts out of issues, PRs, commit messages, tests, documentation prose, and ordinary development conversation. Structured code/JSON may retain the underlying values and source references needed for implementation and evidence review.
- **Rationale:** The full catalog is delivered to the browser, so repository secrecy is not a meaningful security boundary. A straightforward data model plus comprehensive policy-aware disclosure enforcement provides the intended accidental-spoiler protection without unnecessary infrastructure.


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
