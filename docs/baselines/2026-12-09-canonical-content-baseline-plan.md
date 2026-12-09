# Canonical content baseline — inventory and proposal

**Issue:** #59 — Define and establish a clean canonical content baseline  
**Status:** Planning proposal for maintainer review  
**Scope:** Structural inventory, proposed content dispositions, minimum baseline contract, and migration/approval sequence.  
**Safety:** This document contains no catalog prose, record titles, lore claims, relationship targets, or spoiler-bearing examples.

## 1. Executive proposal

Reset the **content baseline**, not the application foundation.

Retain the normalized work catalog, stable work identifiers, typed relationship model, structural validation, central catalog-access boundary, and all existing reader progress. Treat current editorial and factual values as legacy candidates—not as approved content. Rebuild reader-facing content from individually reviewed claims and relationship edges, with factual verification and spoiler review tracked independently.

This issue remains planning-only. The dispositions below are proposed categories for maintainer review; they do not authorize data edits, deletion, reclassification, or runtime changes.

## 2. Preservation boundary

The baseline plan should preserve:

- One canonical, normalized work record per stable work ID. Do not mint replacement IDs merely because a value is rewritten or removed.
- The existing local-first reading-progress model, persistence format, account isolation, and optional cloud-sync behavior.
- Every existing user's progress. A content reset must not reset, reinterpret, or silently discard completion state.
- The typed relationship architecture and the rule that only `required_prerequisite` edges affect readiness. Optional relationships must never become readiness gates by implication.
- Structural validation and the central catalog-access boundary, evolving them to enforce the approved policy rather than replacing them with ad hoc UI checks.
- The existing client-delivery threat-model decision: presentation gating is an accidental-disclosure safeguard, not a confidentiality boundary.

A content migration must prove that every pre-existing progress ID still resolves to exactly one intended work. Any unknown, duplicate, or retired ID requires an explicit compatibility disposition; it must not be silently dropped or reassigned.

## 3. Current structural inventory

The current `main` catalog snapshot (`src/data/works.json`) contains:

| Inventory item | Current structure |
|---|---:|
| Work records | 35 |
| Distinct top-level fields | 20 |
| Relationship edges | 52 |
| Relationship types currently present | 1 (`required_prerequisite`) |
| Relationship properties currently present | 2 (`targetId`, `type`) |
| Records with an empty relationship array | 10 |
| Records with publication-date precision populated | 5 |
| Active collection records | 0 |

No current work value has an individual factual-verification status, spoiler-review status, and explicit visibility requirement. No relationship edge has its own review or visibility metadata.

The current fields fall into these structural groups:

- **Identity:** `id`, `title`.
- **Bibliographic/classification:** `series`, `format`, `publicationDate`, `publicationDatePrecision`, `legacyWorld`, `era`.
- **Measurements:** `length`, `hours`.
- **Editorial/reading guidance:** `vibe`, `moods`, `unlockHints`.
- **Character/relationship claims:** `keyCharacters`, `crossovers`, `relationships`.
- **Derived/editorial ordering:** `chronoOrder`, `recommendationGroup`, `startingPathOrder`, `browseOrder`.

The matrix also describes structured measurement entries and optional collections, but the current canonical catalog does not populate a structured measurement collection or an active collections dataset. The runtime additionally creates compatibility projections such as `world` and legacy prerequisite aliases; these are not independent canonical content.

## 4. Proposed content dispositions

The following is a conservative starting proposal. “Retain” means preserve the structural role; it does not mean the current value is factually verified or spoiler-approved.

| Content category | Proposed disposition | Baseline treatment |
|---|---|---|
| Stable work IDs | **Retain** | Keep IDs unchanged and use them to preserve progress and relationship references. Internal IDs remain non-reader-facing. |
| Work titles | **Revise** | Keep as required identity content, but each exact title/context must pass factual verification and spoiler review before exposure. |
| Series, format, publication dates and precision | **Revise** | Preserve current values as candidates; reconcile with existing source evidence and review each claim before exposure. Do not duplicate the publication-date audit. |
| World and era classifications | **Defer** | Keep out of reader-facing filters, labels, and sorting until their meanings and individual values have explicit dispositions and review. |
| Length and duration | **Revise** | Preserve distinctions between page counts, standard audiobook runtime, and dramatized adaptations. Review each measurement with its edition/context; do not treat legacy scalar values as approved measurements. |
| Legacy `vibe`/description copy | **Remove from the reader-facing baseline** | Do not display, split, redact, paraphrase, or reuse legacy description text as a teaser. Any future teaser must be newly authored and reviewed as its own exact content entry. |
| Mood tags | **Defer / replace** | Do not carry tags forward automatically. Rebuild only the individually reviewed reading-guidance entries that have a clear reader benefit. |
| Unlock hints | **Revise** | Replace blanket legacy hint behavior with exact, generic, spoiler-neutral guidance. Each exact text entry needs its own factual and spoiler review; the prerequisite-title/link exception does not authorize target metadata. |
| Character metadata | **Defer / rebuild** | No global directory or inherited approval. Any retained character entry is scoped to its owning work and must meet its own review and visibility requirement. |
| Free-text crossover claims | **Defer / replace with reviewed edges** | Do not carry forward as unrestricted prose. Represent supported connections as typed, individually reviewed relationship edges. |
| Existing prerequisite edges | **Revise** | Preserve the graph structure as a migration input, not as proof of correctness or disclosure approval. Assign a factual and spoiler disposition to each edge. Only approved `required_prerequisite` edges may gate readiness; the narrow title/link exception is edge-specific and reveals no target metadata. |
| Chronology, browse order, recommendation groups, starting-path order | **Defer / replace** | Raw values must not drive reader-visible order, filters, groups, or counts by default. Any curated path or ordering shown to readers is separately authored/reviewed reading guidance, not an automatic projection of legacy numeric fields. |
| Collections | **Defer** | No active collection dataset exists. Add one only when supported source records and a concrete product need justify it; collection identity must not create duplicate progress identities. |
| Compatibility aliases/projections | **Remove after migration** | Retire legacy aliases only after every consumer has moved to the canonical, policy-aware contract. Do not treat aliases as separate facts or approvals. |

### Relationship-specific rule

The 52 existing edges are all structurally represented as required prerequisites, but the existing shape records only a target ID and type. They are therefore **legacy candidates**, not individually verified or spoiler-approved edges. The baseline inventory must assign every edge one of the five dispositions and record its eventual readiness role separately from its disclosure permission.

The approved prerequisite exception is deliberately narrow: an individually reviewed prerequisite edge may expose the prerequisite work's title and card link. It does not authorize that work's other metadata. All other edge types and disclosures remain denied until their own review and visibility requirements are satisfied.

## 5. Smallest useful initial content baseline

Keep the initial baseline intentionally small. A work can exist structurally without every optional metadata field being populated or reader-visible.

### Required structural identity

- Stable `id` that remains compatible with existing progress records.
- A title claim associated with the work. The title is not reader-visible merely because it is required structurally; it must pass the review/visibility contract below.
- A `relationships` collection, which may be empty. Every populated edge has a valid target and an explicitly supported type.

### Required review envelope for each reader-facing claim or entry

Use the independent lifecycle defined by #57:

- **Factual verification:** `draft`, `needs_verification`, `verified`, or `disputed`.
- **Spoiler review:** `not_reviewed`, `needs_review`, `approved`, or `rejected`.
- **Explicit visibility requirement:** one valid approved threshold, with any required work IDs represented explicitly.
- **Claim-level provenance:** source/evidence references, verification/access date, evidence status or uncertainty, and enough linkage to identify the exact claim that was reviewed.

An entry is eligible for exposure only when its factual status is `verified`, its spoiler status is `approved`, it has a valid explicit visibility requirement, and the reader's validated progress satisfies that requirement. New or changed content defaults to `draft` and `not_reviewed`; missing, stale, malformed, disputed, rejected, or incomplete state denies exposure. Approval in one review dimension never implies approval in the other.

### Required review envelope for each relationship edge

Each edge needs:

- `targetId` and an enumerated relationship `type`;
- its own factual-verification and spoiler-review states;
- an explicit visibility requirement;
- claim-level provenance and invalidation when the target, meaning, evidence, wording/context, or visibility requirement changes.

Only `required_prerequisite` edges affect readiness. A relationship's visibility approval and its readiness role are separate decisions.

### Optional content

Bibliographic details, world/era classifications, measurements, reading guidance, character entries, and non-gating relationships are optional. Add them only when they have a clear product purpose, adequate evidence, and the complete review envelope. Descriptions and teasers are different content types; no legacy description is an implicit teaser.

This proposal intentionally does not prescribe a new database, per-work files, or generic join/provenance platform. Keep the existing human-readable catalog and embedded typed-edge approach unless implementation design identifies a concrete requirement that the current model cannot satisfy.

## 6. Reset and rebuild sequence

1. **Freeze the reference snapshot.** Record the canonical catalog commit and stable ID set used for the inventory. Do not edit the live catalog during planning.
2. **Reconcile existing evidence.** Reuse the structural work and evidence register already produced under #25. Map evidence to the migrated `works.json` field/claim model; do not repeat source research or treat migration equivalence as verification.
3. **Complete the disposition inventory.** Give every current field/value category and every relationship edge a retain, revise, replace, remove, or defer outcome. Record unresolved items as deferred, not implicitly retained.
4. **Define the baseline schema contract.** Agree on the minimum identity, claim, provenance, review, visibility, and relationship requirements. Keep unreviewed entries non-authorizing.
5. **Build a separate candidate baseline.** When implementation is separately authorized, prepare the rebuilt catalog away from the active baseline. Do not perform a bulk in-place rewrite as part of this planning issue.
6. **Migrate by stable ID.** Produce an explicit old-to-new ID mapping. Validate uniqueness, relationship references, and preservation of all progress IDs before cutover.
7. **Verify progress compatibility.** Test local and account-backed progress serialization/restore against the same stable work IDs. Tests must prove no existing progress is lost, duplicated, or reassigned; do not access or mutate real user data.
8. **Run policy and disclosure verification.** Use synthetic sentinel-only fixtures to test both review dimensions, visibility thresholds, revocation, prerequisite exceptions, and indirect surfaces such as search, filters, sorting, grouping, counts, navigation, and accessibility.
9. **Coordinate implementation and release.** Split runtime/schema/migration work into focused follow-up issues after this plan is approved. Do not ship partial user-facing behavior outside the coordinated #48 release gate.

## 7. Measurable acceptance criteria

The baseline plan and subsequent implementation handoff should satisfy:

- **Inventory completeness:** 100% of current records, populated fields, and relationship edges have a recorded disposition or an explicit reason for deferral.
- **No implicit approval:** 100% of new/changed reader-facing entries and relationship edges begin in the default unverified/unreviewed state; zero missing or malformed review envelopes authorize disclosure.
- **Independent review:** 100% of exposed claims have both factual status `verified` and spoiler status `approved`, plus a valid explicit visibility rule.
- **Relationship completeness:** 100% of populated edges have an enumerated type, valid target, individual review state, and explicit visibility requirement. Unknown types deny.
- **Readiness integrity:** only approved `required_prerequisite` edges affect readiness; non-gating relationships never block progress.
- **Progress preservation:** 100% of pre-reset progress IDs resolve to exactly one intended work after migration; zero progress records are silently dropped, duplicated, or reassigned.
- **Disclosure integrity:** denied values do not influence rendered output, search results, filter choices, sorting, grouping, counts, links, accessible labels, or other derived surfaces.
- **Evidence reuse:** #25's existing research/evidence is reconciled rather than duplicated; any remaining factual audit is tracked in #25.
- **Reviewability:** implementation is divided into focused follow-up issues with synthetic tests and explicit acceptance criteria.

The first three inventory and schema-planning criteria belong to #59. Runtime enforcement, migration execution, and cross-surface test results belong to the follow-up implementation issues.

## 8. Dependencies, coordination, and risks

- **#48 — policy and structural audit:** The approved policy/matrix and read-only audit are integrated on `feature/48-spoiler-policy` through PRs #60 and #61. That branch is not the same as `main`; at the time of this inventory it is 28 commits ahead and 3 behind `main`. Do not merge the branch wholesale or assume its artifacts are already present on `main`. Reconcile the coordinated policy package and audit with current `main` before implementation work is based on them.
- **Approval-marker housekeeping:** The matrix currently still declares `draft_for_maintainer_approval`, although the maintainer's joint approval is recorded in #48. Align the document status marker with that recorded decision in a separate documentation-only change before relying on the matrix as the implementation contract. This is metadata consistency, not a policy-rule change.
- **#57 — review lifecycle:** Closed; its independent factual/spoiler statuses, defaults, invalidation, and fail-closed requirements are the review contract for this baseline.
- **#25 — factual audit:** Remains a separate paused workstream. Reuse its existing evidence and resume remaining claim-level research only under its own gates; do not copy its source audit into #59.
- **#45/#51 — normalized catalog migration and legacy cleanup:** Completed on `main`; retain their stable-ID and migration-equivalence foundation. Do not reopen migration work without a concrete gap.
- **#41 — reference/agent guidance:** Independent open documentation work; keep it aligned with the single approved #48 policy source.

The policy/matrix and audit package also retains coordinated implementation/release gates. Planning this baseline does not waive remaining #48 synthetic-verification, implementation-sequencing, or release-confidence requirements.

## 9. Decisions requested from the maintainer

Please review and approve or amend these planning decisions before implementation follow-ups are created:

1. Preserve catalog architecture, stable IDs, and all reader progress; reset only content eligibility and the reader-facing content baseline.
2. Treat all existing reader-facing values and relationship edges as unapproved candidates until their individual review requirements are met.
3. Keep legacy description copy out of the new baseline; any future teaser must be newly authored and independently reviewed.
4. Keep existing relationships as candidates for per-edge disposition; do not assume all current edges remain required prerequisites.
5. Defer chronology/order, classification, character, and connection metadata until each has an explicit product purpose and review disposition.
6. Reuse #25's existing evidence register and keep remaining factual research in #25.
7. After approval, create focused follow-up issues for schema/access enforcement, content migration, and synthetic verification rather than combining them into one broad implementation PR.

---

**Planning record:** Structural counts were collected from the canonical JSON shape only. No catalog prose, work titles, relationship targets, or lore values were inspected for this deliverable. No catalog data, runtime code, tests, classifications, or reader progress were changed.
