# Canonical content baseline — approved inventory and plan

**Issue:** #59 — Define and establish a clean canonical content baseline  
**Status:** Maintainer-approved; all seven decisions recorded 2026-12-09  
**Scope:** Structural inventory, approved content dispositions, minimum baseline contract, and migration/approval sequence.  
**Safety:** This document contains no catalog prose, lore claims, relationship targets, or spoiler-bearing examples.

## 1. Executive proposal

Reset the **content baseline**, not the application foundation.

Retain the normalized work catalog, stable work identifiers, typed relationship model, structural validation, central catalog-access boundary, and all existing reader progress. Treat all other current editorial and factual values as legacy candidates—not as approved content—subject to the narrow safe-as-is categories in section 2. Rebuild remaining reader-facing content from individually reviewed claims and relationship edges, with factual verification and spoiler review tracked independently.

This issue was planning-only. The dispositions below incorporate all seven maintainer decisions recorded in #59. They establish the approved baseline and implementation handoff; they do not authorize catalog edits, deletion, reclassification, or runtime changes.

## 2. Preservation boundary

The baseline plan should preserve:

- One canonical, normalized work record per stable work ID. Do not mint replacement IDs merely because a value is rewritten or removed.
- The existing local-first reading-progress model, persistence format, account isolation, and optional cloud-sync behavior.
- Every existing user's progress. A content reset must not reset, reinterpret, or silently discard completion state.
- The typed relationship architecture and the rule that only `required_prerequisite` edges affect readiness. Optional relationships must never become readiness gates by implication.
- Structural validation and the central catalog-access boundary, evolving them to enforce the approved policy rather than replacing them with ad hoc UI checks.
- The existing client-delivery threat-model decision: presentation gating is an accidental-disclosure safeguard, not a confidentiality boundary.

The following existing reader-facing categories are explicitly grandfathered as safe to retain and display as-is: **book title; planetary systems; book collection** (for example, *Arcanum Unbounded*); the information currently shown in **“Requires Groundwork From”**; and **type of work** (for example, Novel or Essay). This is a narrow exception, not blanket approval of adjacent metadata or underlying relationship semantics.

All other existing reader-facing values and relationship edges remain unapproved candidates until they meet their individual review requirements. In particular, retaining the current “Requires Groundwork From” display does not automatically approve each underlying edge as a readiness-gating prerequisite.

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

## 4. Approved content dispositions

The following dispositions incorporate the maintainer-approved decisions in section 9. “Retain” means preserve the structural role; it does not mean every value outside the explicit safe-as-is exceptions is factually verified or spoiler-approved.

| Content category | Approved disposition | Baseline treatment |
|---|---|---|
| Stable work IDs | **Retain** | Keep IDs unchanged and use them to preserve progress and relationship references. Internal IDs remain non-reader-facing. |
| Book titles | **Retain as safe baseline** | Existing book-title values are explicitly grandfathered for reader-facing display as-is. This exception does not extend to other metadata. |
| Type of work | **Retain as safe baseline** | Existing work-type values (for example, Novel or Essay) are explicitly grandfathered for reader-facing display as-is. | 
| Series, format, publication dates and precision | **Revise** | Preserve as candidates; reconcile with #25 evidence and review each claim before exposure. The separately approved type-of-work field is grandfathered. |
| Planetary systems and other world/era metadata | **Retain / defer** | Existing planetary-system values are grandfathered for display as-is. Other world/era classifications remain out of reader-facing filters, labels, and sorting until their purpose and review disposition are explicit. |
| Length and duration | **Revise** | Preserve distinctions between page counts, standard audiobook runtime, and dramatized adaptations. Review each measurement with its edition/context; do not treat legacy scalar values as approved measurements. |
| Mood tags | **Defer / replace** | Do not carry tags forward automatically. Rebuild only the individually reviewed reading-guidance entries that have a clear reader benefit. |
| Unlock hints | **Revise** | Replace blanket legacy hint behavior with exact, generic, spoiler-neutral guidance. Each exact text entry needs its own factual and spoiler review; the prerequisite-title/link exception does not authorize target metadata. |
| Character metadata | **Defer / rebuild** | No global directory or inherited approval. Any retained character entry is scoped to its owning work and must meet its own review and visibility requirement. |
| Legacy `vibe` and `crossovers` description content | **Remove from the reader-facing baseline** | Do not reuse, split, redact, lightly paraphrase, or otherwise carry forward this legacy description content. Any future description or teaser must be newly authored and independently fact-verified and spoiler-reviewed. Preserve prior wording in Git history. |
| Existing relationship edges | **Review individually** | Every edge is an unapproved candidate. Assign an individual disposition: genuine required prerequisite, optional recommendation, contextual connection that does not affect reading readiness, or unnecessary/removable. Do not grandfather `required_prerequisite` semantics. The existing “Requires Groundwork From” display remains under the narrow safe-display exception, independently of each edge’s readiness role. |
| Chronology, eras, recommendation groups, starting-path order, character references, and other connection metadata | **Defer** | Exclude existing values from the reader-facing baseline until each field has a clear product purpose and explicit review disposition. Preserve internal metadata where appropriate for application behavior; do not treat it as approved reader-facing information. |
| Book collection | **Retain as safe baseline** | Existing book-collection information is explicitly grandfathered for reader-facing display as-is. This does not authorize creating a new collections dataset or duplicate progress identities. |
| Compatibility aliases/projections | **Remove after migration** | Retire legacy aliases only after every consumer has moved to the canonical, policy-aware contract. Do not treat aliases as separate facts or approvals. |

### Relationship-specific rule

The 52 existing edges are all structurally represented as required prerequisites, but the existing shape records only a target ID and type. They are therefore **legacy candidates**, not individually verified or spoiler-approved edges. The baseline inventory must assign every edge one of the four relationship dispositions and record its eventual readiness role separately from its disclosure permission.

The existing “Requires Groundwork From” display information is grandfathered for display as-is; this does not approve the underlying edges or their readiness-gating semantics. Beyond that narrow display exception, an individually reviewed prerequisite edge may expose the prerequisite work's title and card link under the approved policy. It does not authorize that work's other metadata. All other edge types and disclosures remain denied until their own review and visibility requirements are satisfied.

## 5. Smallest useful initial content baseline

Keep the initial baseline intentionally small. A work can exist structurally without every optional metadata field being populated or reader-visible.

### Required structural identity

- Stable `id` that remains compatible with existing progress records.
- A title claim associated with the work. Existing book-title values are grandfathered for reader-facing display as-is under the explicit exception in section 2; new or materially changed title claims must satisfy the review/visibility contract below.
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

Only individually approved `required_prerequisite` edges may affect readiness. A relationship's display/disclosure disposition and its readiness role are separate decisions. The grandfathered “Requires Groundwork From” display does not approve every underlying edge as a prerequisite.

### Optional content

Bibliographic details, world/era classifications, measurements, reading guidance, character entries, and non-gating relationships are optional. Add them only when they have a clear product purpose, adequate evidence, and the complete review envelope. The unchanged values in the narrow safe-as-is categories listed in section 2 remain grandfathered; this does not extend to adjacent metadata. New or materially changed claims must meet the review contract. Descriptions and teasers are different content types; no legacy description is an implicit teaser.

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

## 9. Approved maintainer decisions

All seven decisions below were reviewed and approved by the maintainer in #59 on 2026-12-09. These decisions are authoritative over the proposal's original provisional recommendations.

1. **Preserve the application and progress foundation.** Retain the normalized catalog architecture, stable work IDs, typed relationship architecture, structural validation, central catalog-access boundary, and all existing reader progress. Reset content eligibility and approval state only; do not reset the app or progress foundation.
2. **Define the existing-content approval boundary.** Existing reader-facing values and relationship edges remain unapproved candidates until they satisfy the applicable factual-verification and spoiler-review requirements, except for these categories, which are explicitly safe to retain and display as-is: book title; planetary systems; book collection (for example, *Arcanum Unbounded*); the information currently shown in “Requires Groundwork From”; and type of work (for example, Novel or Essay). Retaining the “Requires Groundwork From” display does not automatically approve every underlying relationship as a readiness-gating prerequisite.
3. **Remove legacy descriptions.** Remove existing `vibe` and `crossovers` description content from the new reader-facing baseline. Do not reuse, split, redact, or lightly paraphrase it. Any future description or teaser must be newly authored and independently fact-verified and spoiler-reviewed. Preserve prior wording in Git history.
4. **Review relationship edges individually.** Treat every existing edge as an unapproved candidate. Assign each edge one disposition: genuine required prerequisite, optional recommendation, contextual connection that does not affect reading readiness, or unnecessary/removable. Do not grandfather existing `required_prerequisite` labels.
5. **Defer chronology and classification metadata.** Exclude existing chronology, eras, recommendation groups, starting-path order, character references, and other connection metadata from the reader-facing baseline until each has a clear product purpose and explicit review disposition. Preserve internal metadata where appropriate for application behavior.
6. **Reuse the factual evidence register.** Reuse #25's existing evidence register and keep remaining factual research in #25. Mapping evidence to the new catalog structure does not itself verify a claim under the new lifecycle.
7. **Create focused implementation follow-ups.** After this plan is finalized, create separate issues for schema/access enforcement, content migration, and synthetic verification. Keep each independently reviewable with distinct acceptance criteria and respect the coordinated #48 integration and release gates.

## 10. Implementation handoff

The next work after this documentation is accepted is to derive the three focused implementation issues from the approved baseline. Do not begin broad or destructive catalog changes from this planning record alone.

---

**Planning record:** Structural counts were collected from the canonical JSON shape only. No catalog prose, work titles, relationship targets, or lore values were inspected for this deliverable. No catalog data, runtime code, tests, classifications, or reader progress were changed.
