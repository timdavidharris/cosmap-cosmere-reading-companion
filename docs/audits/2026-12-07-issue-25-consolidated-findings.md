# Issue #25 — Consolidated audit findings

**Status:** In progress; findings consolidated for review, not an audit sign-off.  
**As of:** 2026-12-07  
**Catalog changes:** None.  
**Spoiler boundary:** This document contains only spoiler-safe conclusions. Sensitive source details and plot rationale are not included.

## Executive assessment

The audit has accumulated extensive structural checks and a growing evidence register, but its running log has become difficult to review. Many later passes repeat checks already established. The earlier **~73% completion estimate should not be treated as a reliable measure of substantive audit completion**: it overweights repeated structural validation and does not represent the remaining claim-level evidence work.

The audit should now be managed by workstream and unresolved finding, not by adding another numbered pass for each small recheck. The detailed chronological report remains the evidence/history archive; this document is the concise review index.

## What is established

| Area | Current conclusion | What this does—and does not—establish |
|---|---|---|
| Catalog inventory | 35 records and 20 fields; IDs and record/field coverage checked | Inventory/shape is covered, not the correctness of every value |
| Prerequisite graph | 52 edges; no dangling targets, self-links, duplicate directed edges, or detected cycles | Structural integrity only; edge meaning and safe visibility still need review |
| Date syntax | All 35 values are valid ISO calendar dates | Does not verify first-public-release date or day-level precision |
| Duration arithmetic | All 35 numeric/displayed duration pairs reconcile | Does not verify edition, source, narrator, or whether the value means reading or listening time |
| Length and pagination | Maximum-edition policy now defined; source audit started | Initial publisher edition candidates found; not yet a complete 35-record maximum comparison |
| Audit evidence register | 670 record/field rows with unique keys | Coverage register, not 670 independently verified claims |
| Open Library supplement | 35 record rows; ISBN-13 tokens pass checksum validation | Does not prove a match is the correct work, edition, format, or publication event |

## Consolidated substantive findings

### F-01 — Publication date meaning is now defined; record-level evidence remains open
**Status: Research pass complete; maintainer disposition pending.**

The maintainer decision recorded in `docs/agents/DECISIONS.md` defines `publicationDate` as the earliest date a work became available to the general public. Private advance copies and backer-only access are excluded. Later edition, format, or territory dates do not replace the first public release.

All 35 records have now been re-evaluated against the approved contract in the [publication-date review](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/blob/audit/issue-25-catalog-source-validation/docs/audits/2026-12-07-issue-25-publication-date-review.md). The maintainer has resolved the Warbreaker selection (complete, widely distributed hardcover), selected the earlier July 17 candidate for Mistborn: The Final Empire, and directed that White Sand be represented as three original volumes with the omnibus excluded. The Emperor's Soul is accepted at month precision (November 2012). The Hope of Elantris now has year-level evidence for 2007: Sanderson's April 11, 2007 blog post establishes it was on sale by April 10, and his September 2008 post confirms the Amazon-exclusive period ended then. The exact first-sale date remains unknown; no dated Amazon Shorts launch record or archived ASIN page was located. Elantris is month precision (April 2005), and Allomancer Jak retains a secondary-source confidence note. No catalog values were changed.

### F-02 — Work identity and publication identity are conflated in several records
**Status: Needs model/maintainer decisions; do not silently edit catalog records.**

Some catalog entries combine or group multiple works, formats, volumes, collections, or editions. The evidence supports separating the identity of a creative work from its publication/edition events. Resolve the model boundary through the relevant data-model work before making catalog corrections.

### F-03 — Chronology is an editorial partial-order representation, not a verified complete timeline
**Status: Needs model definition and targeted evidence.**

Official author guidance provides only a partial relative order. The current numeric field assigns positions to every record, including entries for which a complete authoritative placement is not established. Preserve uncertainty; distinguish in-world chronology, publication order, and recommended reading order. Do not treat numeric positions or gaps as canonically precise.

### F-04 — Prerequisite links currently combine different relationship meanings
**Status: Semantics reviewed in aggregate; edge-level decisions remain.**

The graph is structurally sound, but the current single prerequisite field conflates sequential groundwork, recommended context, and related-work connections. Aggregate review has provisionally identified 9 required-sequence candidates, 28 recommended-context candidates, and 15 related-work candidates. These are provisional editorial dispositions, not approved graph changes. Keep sensitive per-edge rationale out of public artifacts.

### F-05 — World/system and classification vocabulary needs a defined model
**Status: Mostly secondary-supported; one classification remains unresolved.**

A secondary bibliography agrees with 34 of 35 world assignments; one broad-versus-specific classification lacks sufficient official confirmation. The model also needs to distinguish planet, system, and universe-level groupings. Series membership, standalone status, work derivation, collection containment, and planned sequels must remain distinct concepts.

### F-06 — Duration and format values lack consistent provenance and semantics
**Status: Arithmetic verified; source/meaning not verified.**

The displayed and numeric durations reconcile, but records do not consistently identify the edition, medium, narrator, source, or whether the duration represents reading or listening. Grouped/combined works need particular care. The format vocabulary also needs to distinguish a work from its available publication formats.

### F-09 — Length and pagination must represent the maximum credible edition
**Status: Policy approved; 35-record evidence audit in progress.**

The maintainer has defined the target as the maximum verified page count among credible English-language print/graphic editions and, independently, the longest verified runtime among credible, complete English-language audiobook editions. Legitimate anniversary, revised, and expanded editions are eligible. A larger listing is not accepted without verifying the edition and resolving discrepancies. Abridged audio is excluded; an anthology's total runtime must not be assigned to each contained story. Page count and audiobook runtime are independent measurements.

The policy is documented in `docs/agents/DECISIONS.md` and issue #25. Initial official publisher checks have already identified edition-specific page-count variation (including materially different pagination for some reissues) and audiobook listings that exceed the current catalog duration for several works. These are candidates only; they do not establish the final maximum until edition identity and competing sources are checked. See the [length and pagination review](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/blob/audit/issue-25-catalog-source-validation/docs/audits/2026-12-07-issue-25-length-pagination-review.md). No catalog values have been changed.

### F-07 — Spoiler-bearing and editorial fields need claim-level provenance and visibility review
**Status: Inspected under maintainer authorization; claim-level verification and safe-display disposition remain incomplete.**

Character, crossover, hint, mood, and descriptive fields are populated across the catalog. Their presence does not establish accuracy or safe visibility. Free-text claims should not be treated as verified canon; each field/value or typed relationship needs an evidence basis and an explicit spoiler-visibility policy. This document intentionally omits sensitive values and rationale.

### F-08 — Evidence tracking needs a simpler controlled vocabulary
**Status: Process improvement required.**

The 670-row register is useful for coverage, but its status vocabulary mixes verification disposition with qualifiers, and a populated source/basis cell may represent a structural check or aggregate evidence rather than a direct source for that exact claim. Future updates should distinguish:
- **Disposition:** Verified, Supported, Editorial, Needs review, Not assessed.
- **Evidence type:** official/primary, secondary, structural, or none.
- **Confidence:** a defined scale.
- **Source:** a direct URL tied to the exact claim, where applicable.
- **Review note:** short, spoiler-safe uncertainty or reason for escalation.

Do not expand the register merely to record another repeated structural scan.

## Review-ready status by workstream

| Workstream | Review status |
|---|---|
| Structural inventory and graph integrity | Complete for the current catalog snapshot; re-run only after data/schema changes |
| Publication dates | 35-record review complete; maintainer decisions recorded; all records have date values supported at their documented precision, including year-level 2007 for The Hope of Elantris; exact first-sale day remains unknown |
| Work/publication identity | Open; coordinate with data-model issue |
| Chronology and era | Open; define semantics before assigning precise values |
| Prerequisite relationships | Aggregate assessment complete; individual dispositions and typed model remain open |
| World/system classifications | Partial; one unresolved assignment and taxonomy definition remain |
| Duration and format | Arithmetic complete; source/edition verification now underway under the maximum-length policy |
| Character/crossover/hints/descriptions/moods | Coverage inspected; claim-level sourcing and field-level visibility remain open |
| Evidence register | Inventory complete; normalize statuses and direct-source attribution |

## Immediate next step — maintainer review

**Review the completed [35-record publication-date audit](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/blob/audit/issue-25-catalog-source-validation/docs/audits/2026-12-07-issue-25-publication-date-review.md).**

The review document records the maintainer's decisions and the completed evidence search. The Hope of Elantris is supported at year precision (2007), while the exact first-sale day remains unverified; this is acceptable under the project's date-precision rule. No values in `books.json` have changed. The next step is a separate, narrowly scoped implementation issue for approved catalog corrections and explicit precision handling. Do not fold data edits into the audit branch.

## Working practice from here

- Keep this document as the concise review index.
- Keep the long-form report as a chronological research/evidence archive; do not append another pass for routine rechecks.
- Record new work only when it changes a finding, closes an evidence gap, or produces a decision.
- Re-run structural checks only when the catalog, schema, or evidence artifacts change.
- Keep all GitHub artifacts and conversation summaries spoiler-safe. Internal review of spoiler data does not authorize reproducing it in chat, issues, comments, reports, commits, or PRs.
- Issue #25 remains open. No catalog values have been changed, and no implementation PR should be opened from this audit-only work.
