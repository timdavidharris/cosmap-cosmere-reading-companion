# Cosmere data guidelines

These standards apply to book metadata, publication information, reading order, prerequisites, chronology, connections, and any other catalog values.

## Source hierarchy

1. **Official Brandon Sanderson sources** (author website, official announcements, publisher-facing information, and direct author statements) for publication facts and author-confirmed information.
2. **Coppermind** as a detailed secondary reference for Cosmere lore and cross-book context, used carefully because it is spoiler-rich.
3. **Other reputable secondary sources and community discussion** only for corroboration, context, or leads to primary material.

A source's presence in this hierarchy does not make every claim authoritative for every question. Prefer the source closest to the claim being verified.

## Verification and editorial judgment

- Distinguish factual claims about the Cosmere from editorial recommendations about how readers may experience it. Do not present a subjective reading recommendation as objective canon or fact.
- Apply verification proportionate to the claim's importance and risk; do not impose a blanket requirement to find multiple sources for every data point.
- For routine, low-risk metadata (such as a title, format, or straightforward publication detail), one credible source is generally sufficient. Prefer an official source when readily available; seek another source when the first is ambiguous, incomplete, or questionable.
- For editorial judgments (such as recommended context, optional connections, or a suggested reading path), identify the rationale and whether the recommendation is a CosMap editorial decision. External validation or community consensus is not required for an editorial judgment.
- For consequential factual claims and readiness-gating decisions (especially hard prerequisites, chronology, and cross-book dependencies), use stronger evidence and investigate meaningful ambiguity or conflicts. Seek independent corroboration when it is reasonably available and useful, but do not pursue a second source merely to satisfy a quota when a suitable primary source is the only meaningful authority.
- The maintainers' approved editorial decisions are authoritative for CosMap. Official statements and community perspectives can inform or challenge a decision, but do not silently supersede it. Surface material conflicts for maintainer consideration rather than independently reversing an approved decision.
- Use the narrowest claim supported by the evidence. Do not turn a suggested reading path into a canonical order.
- Do not invent dependencies, infer chronology from publication order, or assume a crossover requires prior reading.
- For prerequisites, identify the reader-facing need for groundwork without documenting the plot reveal behind it.
- If factual evidence is incomplete or conflicting, preserve uncertainty and ask for review rather than silently choosing an answer.
- Do not broaden a correction beyond the verified issue. Larger data audits belong in separate issues.

## Recording changes

Where practical, record:
- the field(s) changed and a short reason;
- source URL(s) and access/verification date;
- whether the claim is official, corroborated secondary information, or editorial guidance;
- any uncertainty or review still needed.

Keep source notes out of public-facing fields unless those fields are explicitly designed for citations.

## Research workflow and ledger

For substantial research with a defined inventory or a meaningful need to resume work across sessions, record findings in the working Git branch rather than relying on conversation history. Use the reusable [research ledger template](../templates/research-ledger.json) when a structured ledger will materially improve coverage or auditability. Small factual checks and routine implementation do not require a ledger.

1. **Scale the process to the task.** A routine fact check should remain routine. Use a ledger, broad inventory, audit, or multi-source investigation only when the scope, risk, or need for resumable tracking justifies that overhead.
2. **When using a ledger, define the inventory first.** Enumerate expected subjects before researching. Create one record per subject and initialize its status to `not_started`. The inventory is the denominator for coverage and prevents omissions.
3. **Research and record one subject at a time.** Record the actual findings (not merely the source), source URL, specific section/locator, access date, disposition, and uncertainty. Save the ledger as soon as a subject is completed.
4. **Use explicit statuses.** The standard statuses are:
   - `not_started`: no research attempt has been made.
   - `in_progress`: research has started but no final disposition is recorded.
   - `verified`: the finding meets the task's source and acceptance rules and is usable.
   - `no_usable_result`: research was completed, but the source contains no usable result for the requested field.
   - `not_found`: the expected source or subject could not be located; retry only when there is a reason to believe the search can improve.
   - `needs_review`: evidence is ambiguous, conflicting, incomplete, or awaiting a decision.
   - `not_applicable`: the subject is explicitly outside the research scope, with a reason recorded.
5. **Preserve provenance and uncertainty.** Each finding must be traceable to its source and date. Distinguish an accepted result from a candidate, a negative finding, and an unresolved question. Do not silently convert missing data into an empty/negative result.
6. **Checkpoint incrementally.** For ledger-based work, save after each subject or small batch and commit meaningful completed batches. Update any companion audit at checkpoints. A new session should inspect the ledger before continuing and avoid repeating completed work without a documented reason.
7. **Use an audit when it adds value.** For broad investigations, create a concise Markdown audit explaining scope, method, coverage, exceptions, decisions, and handoff. It should summarize the ledger, not become a competing source of truth.
8. **Validate completeness before handoff.** Compare ledger subjects against the initial inventory; verify every subject has an explicit disposition, accepted findings have provenance, and unresolved items are clearly identified. Report counts by status and explain any missing or excluded subjects.
9. **Separate research from implementation.** When a ledger exists, treat it as the research source of truth. Derive implementation data from accepted findings and validate the result against the ledger. Preserve unresolved items as unresolved.

A work with `no_usable_result` is a completed research outcome, not an unfinished task. A work with `not_started` or `in_progress` is not complete. Never infer one state from an absent record.

## Spoiler-bearing research

Dedicated internal research artifacts in this repository may contain full Cosmere spoilers when within the task scope; see [SPOILER_POLICY.md](SPOILER_POLICY.md). Record the actual findings needed for future work. Keep ordinary issue/PR coordination, commit messages, synthetic tests, and reader-facing content spoiler-safe. Permission to preserve a finding in the research ledger is not permission to expose it in the application.

## Typed book measurements

Keep print page counts in `measurements.pages` and audio durations in `measurements.audio`. Every audio entry must identify its type; a dramatized adaptation is never a standard audiobook. Retain the narrow edition/recording basis, source reference, evidence ID, confidence, source type, and audit date where available. Use `contained_section` only for an attributable anthology section and retain it as provenance in the catalog. When such a verified section measurement is shown, display its numeric length normally without an `anthology selection` or similar suffix; do not assign the anthology's total page count or runtime to an individual work. Do not reuse legacy untyped duration values, assign collection totals to contained works, or fill unresolved measurements by inference.

## Approved “Why wait?” guidance

- The catalog's `unlockHints` field stores option IDs, not free-form reader-facing prose.
- The complete approved vocabulary and its reader-facing labels live in `src/lib/whyWaitGuidance.js`; validation and rendering must use that shared source.
- Assign each work only options that accurately apply. Every work must have at least one option, and duplicate assignments are not allowed.
- Keep labels broad and safe before the reader completes the work. Explain the value of groundwork without naming plot outcomes, protected identities, specific connections, or future-story payoffs.
- Do not add work-specific variants to preserve nuance. If a legacy explanation cannot be represented safely and accurately by an existing option, omit that detail and flag the coverage question for maintainer review.

## Canonical progress classification

Every catalog work must also declare `progressCategory`, independently of its literary form:

- `main`: included in the primary reading journey, progress gauge, and main completion milestones.
- `extra`: tracked in the separate Extras & System Essays library and Extras completion achievement.

The current product rule assigns every `Essay` and `Short Story` to `extra`; `Novel`, `Epic Novel`, `Novella`, and `Graphic Novel` are `main`. Store the value explicitly on every record and validate it. Do not infer progress category from measurements, series membership, or browse categories. Existing prerequisite edges retain their established readiness behavior regardless of progress category.

## Canonical work types

Every catalog work must have an explicit `workType` selected from this controlled vocabulary:

- `Novel`
- `Epic Novel`
- `Novella`
- `Short Story`
- `Essay`
- `Graphic Novel`

Use the work's established literary/publication form, preserving an existing explicit classification where one exists. Do not derive work type from page counts, audio duration, series membership, or browse categories. Keep this classification separate from browse/discovery tags and physical/audio measurements. Add new vocabulary values only with an explicit product decision and corresponding validator/test updates.
