# Decision log

Record durable product and technical decisions here. Keep entries concise, spoiler-safe, and focused on the decision and its rationale. Add new decisions at the top.

## 2026-12-22 — CosMap editorial authority and proportionate research

- **Decision:** CosMap is an opinionated, curated reading companion; it does not claim there is one universally correct way to read the Cosmere. The project maintainers, including Karissa, are the final editorial decision-makers for CosMap's recommendations, prerequisite judgments, and product point of view.
- **Decision:** Official author/publisher guidance, publication history, and fan/community perspectives inform editorial decisions but do not automatically determine them. Agents must not override an approved editorial decision merely because another source or community opinion disagrees. Surface meaningful new conflicts for maintainer consideration rather than silently reversing an approved decision.
- **Decision:** Keep factual claims distinct from editorial recommendations. Factual claims require evidence proportionate to their importance; editorial recommendations require a clear rationale and maintainer approval, not external validation or community consensus.
- **Decision:** Scale research effort to the stakes. Routine metadata generally needs one credible source; corroboration is appropriate when ambiguity, risk, or a meaningful dispute warrants it. Consequential factual claims and readiness-gating changes receive stronger evidence and review, without a blanket multiple-source quota.
- **Rationale:** CosMap should be confident and transparent about its own editorial point of view while respecting that readers may choose different paths. Research should inform decisions, not become an unnecessary barrier to routine work or a mechanism for outsourcing the product's judgment. Approved by the maintainers on 2026-12-22.

## 2026-12-12 — Simplify project maintenance

- **Decision:** Do not maintain numbered application releases, a changelog, or a separate roadmap document. Git history, pull requests, and issues provide the change record; the Roadmap GitHub issue and its linked issues provide planning context.
- **Decision:** Maintain `FEATURES.md` as a concise description of capabilities currently shipped, without release numbering or chronology.
- **Rationale:** These artifacts and workflows duplicated information already available in GitHub and added maintenance overhead without enough ongoing value. This supersedes the 2026-12-05 decision below to use numbered release baselines. Approved by the maintainer on 2026-12-12.


## 2026-12-12 — Preserve authorized spoiler-bearing research artifacts

- **Decision:** Dedicated internal research artifacts in this repository may contain full Cosmere spoilers when they are within the agreed research scope. The maintainer has explicitly authorized this repository-wide practice; agents do not need to request permission again solely because a finding is spoiler-bearing.
- **Decision:** For substantial investigations, preserve actual research findings, provenance, access dates, dispositions, and uncertainty in a persistent ledger on the working Git branch when a durable, resumable record is warranted. Maintain a companion Markdown audit when it materially improves methodology, coverage, exception tracking, or handoff clarity.
- **Decision:** Keep ordinary issue/PR coordination, commit messages, routine conversation, synthetic tests, and reader-facing application surfaces spoiler-safe. Research authorization does not bypass application disclosure policy or spoiler-gating requirements.
- **Rationale:** Research must be resumable and independently auditable when its scope warrants a durable record; source URLs alone do not preserve what was found. Separating dedicated research records from ordinary coordination artifacts retains useful findings without unnecessarily exposing them in routine development or to readers. The 2026-12-22 decision on proportionate research clarifies that ledgers and audits are tools to use when justified by scope and risk, not universal requirements. Approved by the maintainer on 2026-12-12.

## 2026-12-10 — Require Mistborn: Secret History before The Lost Metal (#25)

- **Decision:** Treat *Mistborn: Secret History* as a hard required prerequisite for *The Lost Metal*. Keep the existing prerequisite chain from *Secret History* through *The Hero of Ages*, *The Well of Ascension*, and *The Final Empire*, so completion of the original Era 1 trilogy remains required before *Secret History* becomes available.
- **Rationale:** This is an explicit maintainer-approved reading-readiness gate recorded during the #25 review. It is an editorial product decision; publication chronology alone is not being treated as proof of prerequisite necessity. The separate disputed *The Bands of Mourning* → *Secret History* case remains unresolved pending its own maintainer disposition. No spoiler-review approval is implied.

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

- **Decision:** Apply spoiler protections to ordinary research communication, data presentation, tests, documentation, GitHub artifacts, and user-facing communication. Dedicated internal research artifacts are governed by the later 2026-12-12 decision permitting full spoilers in the repository.
- **Rationale:** The app is intended to guide readers who may not have completed the collection; development must not undermine that experience. The later decision clarifies that preserving actual findings in designated research files is compatible with keeping ordinary project surfaces spoiler-safe.

## 2026-12-05 — MVP baseline and release numbering (superseded 2026-12-12)

- **Decision:** Treat the existing MVP capability set as the `0.1.0` rollout baseline and ship the agent/workflow foundation as `0.1.1`.
- **Rationale:** Preserve a clear release history without fabricating individual historical introduction dates.

## 2026-12-05 — Local-first progress with optional cloud sync

- **Decision:** Keep browser-local progress available without account configuration; use optional Supabase-backed per-user sync when configured.
- **Rationale:** Avoid making account setup a prerequisite for using the reading companion.
