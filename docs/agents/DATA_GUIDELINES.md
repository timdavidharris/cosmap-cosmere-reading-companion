# Cosmere data guidelines

These standards apply to book metadata, publication information, reading order, prerequisites, chronology, connections, and any other catalog values.

## Source hierarchy

1. **Official Brandon Sanderson sources** (author website, official announcements, publisher-facing information, and direct author statements) for publication facts and author-confirmed information.
2. **Coppermind** as a detailed secondary reference for Cosmere lore and cross-book context, used carefully because it is spoiler-rich.
3. **Other reputable secondary sources and community discussion** only for corroboration, context, or leads to primary material.

A source's presence in this hierarchy does not make every claim authoritative for every question. Prefer the source closest to the claim being verified.

## Verification

- Cross-check consequential data claims, especially prerequisites, reading-order constraints, chronology, and cross-book references.
- Distinguish explicit author/official confirmation from secondary reporting, editorial recommendation, fan interpretation, and unresolved uncertainty.
- Use the narrowest claim supported by the evidence. Do not turn a suggested reading path into a canonical order.
- Do not invent dependencies, infer chronology from publication order, or assume a crossover requires prior reading.
- For prerequisites, identify the reader-facing need for groundwork without documenting the plot reveal behind it.
- If sources conflict or evidence is incomplete, preserve uncertainty and ask for review rather than silently choosing an answer.
- Do not broaden a correction beyond the verified issue. Larger data audits belong in separate issues.

## Recording changes

Where practical, record:
- the field(s) changed and a short reason;
- source URL(s) and access/verification date;
- whether the claim is official, corroborated secondary information, or editorial guidance;
- any uncertainty or review still needed.

Keep source notes out of public-facing fields unless those fields are explicitly designed for citations.

## Research workflow and ledger

Substantial research must be recorded in the working Git branch so it survives session changes and can be resumed without relying on conversation history. Use the reusable [research ledger template](../templates/research-ledger.json) as the starting point for structured investigations.

1. **Define the inventory first.** Enumerate every expected subject/work before researching. Create one ledger record per subject and initialize its status to `not_started`. The inventory is the denominator for coverage and prevents omissions.
2. **Research and record one subject at a time.** Record the actual findings (not merely the source), source URL, specific section/locator, access date, disposition, and uncertainty. Save the ledger as soon as a subject is completed.
3. **Use explicit statuses.** The standard statuses are:
   - `not_started`: no research attempt has been made.
   - `in_progress`: research has started but no final disposition is recorded.
   - `verified`: the finding meets the task's source and acceptance rules and is usable.
   - `no_usable_result`: research was completed, but the source contains no usable result for the requested field.
   - `not_found`: the expected source or subject could not be located; retry only when there is a reason to believe the search can improve.
   - `needs_review`: evidence is ambiguous, conflicting, incomplete, or awaiting a decision.
   - `not_applicable`: the subject is explicitly outside the research scope, with a reason recorded.
4. **Preserve provenance and uncertainty.** Each finding must be traceable to its source and date. Distinguish an accepted result from a candidate, a negative finding, and an unresolved question. Do not silently convert missing data into an empty/negative result.
5. **Checkpoint incrementally.** Save after each subject or small batch, and commit meaningful completed batches to the active research branch. Update the audit report at checkpoints. A new session must inspect the ledger before doing more research and must not repeat completed work without a documented reason.
6. **Maintain a human-readable audit.** For substantial investigations, create an accompanying Markdown audit that explains scope, source/method, status definitions, aggregate coverage, exceptions, decisions, and handoff. The audit should summarize the ledger, not become a competing source of truth.
7. **Validate completeness before handoff.** Compare ledger subjects against the initial inventory; verify every subject has an explicit disposition, accepted findings have provenance, and unresolved items are clearly identified. Report counts by status and explain any missing or excluded subjects.
8. **Separate research from implementation.** Treat the ledger as the research source of truth. Derive implementation data from accepted findings rather than reconstructing results from chat, source tabs, or audit prose. Validate the implementation against the ledger and preserve unresolved items as unresolved.

A work with `no_usable_result` is a completed research outcome, not an unfinished task. A work with `not_started` or `in_progress` is not complete. Never infer one state from an absent record.

## Spoiler-bearing research

Dedicated internal research artifacts in this repository may contain full Cosmere spoilers when within the task scope; see [SPOILER_POLICY.md](SPOILER_POLICY.md). Record the actual findings needed for future work. Keep ordinary issue/PR coordination, commit messages, synthetic tests, and reader-facing content spoiler-safe. Permission to preserve a finding in the research ledger is not permission to expose it in the application.

## Typed book measurements

Keep print page counts in `measurements.pages` and audio durations in `measurements.audio`. Every audio entry must identify its type; a dramatized adaptation is never a standard audiobook. Retain the narrow edition/recording basis, source reference, evidence ID, confidence, source type, and audit date where available. Use `contained_section` only for an attributable anthology section and make that basis explicit in display. Do not reuse legacy untyped duration values, assign collection totals to contained works, or fill unresolved measurements by inference.
