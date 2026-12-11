## 2026-12-11 — Work-based spoiler protection

- **Decision:** Make the individual work the default unit of spoiler protection. Broad newcomer-safe metadata is public; details belonging to a work unlock when that work is explicitly marked complete.
- **Decision:** Allow a rare explicit all-of completion requirement when information genuinely depends on multiple works. Do not create claim-level review lifecycles or per-relationship authorization as the default model.
- **Decision:** Keep factual provenance and verification separate from spoiler protection. Evidence quality does not authorize disclosure, and spoiler classification does not verify a fact.
- **Decision:** Preserve a central catalog access boundary, explicit completion, out-of-order completion, immediate revocation, fail-closed handling of unknown data, and the separation between reading readiness and spoiler disclosure.
- **Supersedes:** The detailed claim-level policy and matrix approved on 2026-12-08. Historical policy and implementation remain in Git history and issue #48 but are no longer current requirements.
- **Rationale:** CosMap is a small, local-first hobby project. Work-scoped gates provide the intended accidental-spoiler protection without maintaining a general-purpose authorization and review engine.

## 2026-12-10 — Practical representative measurements for Issue #108

- **Decision:** For Issue #108 and its page-length/audio-runtime handoffs to #35 and #36, select one reasonable, identifiable English-language print/graphic publication and one reasonable, identifiable English-language standard audiobook recording for each applicable work. One credible, attributable source per measurement is sufficient. Prefer official publisher/producer sources when readily available; reputable booksellers, retailers, libraries, and bibliographic catalogues are acceptable.
- **Decision:** Do not require a global maximum across editions, independent corroboration, exhaustive edition comparison, or resolution of minor pagination/runtime differences. Record material edition/recording conflicts and source qualifications. A complete, attributable anthology section may supply a section-level measurement when clearly labeled; never assign a collection's full measurement to each contained work.
- **Decision:** Where a reasonable measurement cannot be found without disproportionate effort, or a format does not apply, record unavailable/not applicable with a concise reason. Keep standard audiobook runtimes distinct from dramatized adaptations.
- **Boundaries:** This scoped convention applies only to the practical page-length and standard-audiobook measurements in #108 and their #35/#36 handoffs. It does not change publication-date rules, other #25 factual-verification standards, #65's independent factual/spoiler review lifecycle, provenance requirements, or maintainer approval. Research findings are not authorization to change catalog values.
- **Rationale:** The goal is useful, reasonably sourced reading metadata without turning the measurement pass into an exhaustive bibliographic project. One attributable representative measurement is adequate for the stated product need; material uncertainty remains visible.

# Decision log

Record durable product and technical decisions here. Keep entries concise, spoiler-safe, and focused on the decision and its rationale. Add new decisions at the top.

## 2026-12-10 — Require Mistborn: Secret History before The Lost Metal (#25)

- **Decision:** Treat *Mistborn: Secret History* as a hard required prerequisite for *The Lost Metal*. Keep the existing prerequisite chain from *Secret History* through *The Hero of Ages*, *The Well of Ascension*, and *The Final Empire*, so completion of the original Era 1 trilogy remains required before *Secret History* becomes available.
- **Rationale:** This is an explicit maintainer-approved reading-readiness gate recorded during the #25 review. It is an editorial product decision; publication chronology alone is not being treated as proof of prerequisite necessity. The separate disputed *The Bands of Mourning* → *Secret History* case remains unresolved pending its own maintainer disposition. No spoiler-review approval is implied.

## 2026-12-10 — Protect the web-app experience, not repository secrecy

- **Decision:** Spoiler protection is enforced in the web app's reader-facing behavior. Canonical code and structured data may contain the spoiler-bearing values, relationships, classifications, and source mappings required by the product; they do not need obfuscation or a separate restricted evidence system solely to conceal repository contents.
- **Decision:** Keep narrative spoiler explanations and source excerpts out of issues, PRs, commit messages, tests, documentation prose, and ordinary development conversation. Structured code/JSON may retain the underlying values and source references needed for implementation and evidence review.
- **Rationale:** The full catalog is delivered to the browser, so repository secrecy is not a meaningful security boundary. A straightforward data model plus comprehensive policy-aware disclosure enforcement provides the intended accidental-spoiler protection without unnecessary infrastructure.

## 2026-12-09 — Catalog audit measurement conventions (#25)

- **Publication date:** Define a work's `publicationDate` as the earliest date it became available to the general public. Exclude private advance copies, backer-only access, and other non-public early access. Do not replace the initial public-release date with a later edition, format, or territory date. If the earliest public date or its precision cannot be established, retain an explicit unresolved status rather than guessing.
- **Print length:** Select the maximum verified page count among credible, complete English-language print or graphic editions of the work. Include legitimate anniversary, revised, expanded, and other complete editions; do not select an unverified outlier. Keep page count independent of audio duration, and preserve edition identifiers and competing evidence where available.
- **Standard audiobook runtime:** Select the longest verified runtime among credible, complete English-language standard audiobook editions. Exclude abridged recordings and do not assign an anthology's full runtime to an individual contained work. Include the associated postscript when the recording provides one; exclude separately listed front matter, system introductions, and unrelated tracks. Preserve story-only and postscript durations separately in the evidence record while comparing the combined runtime with the catalog measurement.
- **Dramatized audio adaptations:** Keep complete dramatized audio-adaptation runtimes distinct from standard audiobook runtimes in both evidence and catalog semantics. Do not represent a dramatized adaptation as a standard audiobook or write it into an untyped duration field. Treat a candidate adaptation runtime as unresolved until the edition/production identity and complete-work duration are adequately supported.

**Rationale:** Apply consistent, auditable measurement rules without conflating work-level public release, print editions, standard audiobooks, and dramatized adaptations. These conventions guide #25's research only; they do not approve existing catalog values or authorize catalog changes. Any proposed correction remains subject to separate review and approval.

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
