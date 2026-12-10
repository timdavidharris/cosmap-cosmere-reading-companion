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

## Independent review records

Record factual verification and spoiler review as two separate dimensions for each individual claim or metadata entry. Do not place a single record-level “verified” or “safe” flag on a work and treat it as approval for all of its values.

### Factual verification

Use only `draft`, `needs_verification`, `verified`, or `disputed`. Record the evidence supporting the narrow claim, source type (official, corroborated secondary, or editorial guidance), the review date, and any uncertainty. A claim with conflicting or insufficient evidence remains unverified or disputed.

### Spoiler review

Use only `not_reviewed`, `needs_review`, `approved`, or `rejected`. Review the exact content and context, then record the explicit visibility threshold from [SPOILER_POLICY.md](SPOILER_POLICY.md). “Safe” without a threshold is not an approval.

### Lifecycle and change handling

- New entries start as factual `draft` and spoiler `not_reviewed`; existing entries awaiting work use `needs_verification` and/or `needs_review` as appropriate.
- Reader exposure requires factual `verified`, spoiler `approved`, and a valid explicit visibility requirement whose progress conditions are met.
- Changing a claim or its meaning invalidates both reviews. Changing supporting evidence invalidates factual verification. Changing wording, context, audience, reveal point, or visibility invalidates spoiler review. If uncertain, invalidate both.
- Missing, unknown, malformed, disputed, rejected, stale, or incomplete states remain hidden. Never carry approval forward implicitly from a containing work, neighboring entry, or previous content version.
- Keep source evidence and internal review metadata out of reader-facing fields. Verification and spoiler approval are independent; neither implies the other.
- Structured catalog/code/JSON files may contain the spoiler-bearing values and source mappings required by the application and evidence workflow. Do not obfuscate those values or create a separate restricted evidence system solely to conceal repository contents; the application’s policy-aware access boundary is what protects readers.

Use neutral or synthetic placeholders in examples and review notes. Keep narrative spoiler explanations and source excerpts out of issues, PR descriptions/comments, commit messages, tests, documentation prose, and ordinary development conversation. Structured data may retain the actual values and source references needed for implementation and review; do not copy plot explanations into prose artifacts.

## Recording changes

Where practical, record:
- the field(s) changed and a short spoiler-safe reason;
- source URL(s) and access/verification date;
- whether the claim is official, corroborated secondary information, or editorial guidance;
- any uncertainty or review still needed.

Keep source notes out of public-facing fields unless those fields are explicitly designed for citations.

## Efficient source-to-claim research workflow

For audits involving relationships, prerequisites, chronology, or cross-work connections, use this sequence before changing catalog data:

1. **Define the claim precisely.** Record the exact source work, target work, relationship direction/type, and what must be established. Separate factual existence (for example, a character or setting connection) from editorial meaning (for example, whether one work is useful or required groundwork). Evidence for the former does not automatically prove the latter.
2. **Inspect the existing register first.** Reuse its stable edge IDs, evidence IDs, source hierarchy, uncertainty notes, and prior dispositions. Check the current catalog and the exact branch/commit being audited; do not rely on stale issue counts or prior summaries.
3. **Follow the strongest lead to a claim-level source.** Prefer an official page or a direct author Q&A permalink over a search-results page, tag index, broad category page, or general series landing page. Search pages are discovery tools, not durable evidence citations. Record the exact page/event and the date accessed.
4. **Write the support statement narrowly.** Each source record's support field should say what that source establishes and, where useful, what it does not establish. Do not use a source about a character identity, shared setting, or publication sequence as proof of a prerequisite direction unless it explicitly supports that separate claim.
5. **Keep edge evidence distinct from shared context.** Attach a source to an edge only when it supports that edge's specific claim. General author advice, broad worldbuilding context, and intentionally unidentified recommendations belong in shared context and must not be used to verify a particular edge. A source may support multiple edges, but each edge-to-source mapping must be explicit and justified.
6. **Track gaps and conflicts explicitly.** For each unresolved edge, record the search avenues checked and the stopping point in spoiler-safe terms. A bounded search with no attributable result is a valid finding; do not fill the gap with a nearby source or inference. Preserve contradictory official guidance as disputed and request maintainer review rather than silently reversing a relationship.
7. **Reconcile before declaring completion.** Check that every edge-specific evidence reference resolves to a source record, source types agree, URLs and access dates are present, source records are actually referenced (or intentionally classified as shared context), and the register's edge/status totals match the catalog. Distinguish the number of source records from the number of edge-to-source mappings: neither count alone measures evidence coverage.
8. **Validate separately from research.** Run focused integrity checks and the relevant automated tests/build. Report exactly what ran and what did not. A manually checked register is not a substitute for CI, and a test that validates metadata shape does not establish that a source substantively supports a claim.

For a multi-edge pass, maintain a compact research ledger with: edge ID; narrow claim; sources checked; what each source supports; outcome (supported, conflicting, insufficient, or no result); remaining uncertainty; and next action. Keep it spoiler-safe: do not copy plot explanations or source excerpts into the ledger, tests, PR prose, or agent documentation.

**Stop condition:** stop researching an edge when the best available sources have been checked and the remaining uncertainty is about editorial interpretation, not discoverable factual support. Preserve that uncertainty for maintainer disposition instead of repeatedly searching or widening the claim.

## Spoiler-safe research procedure

1. First determine whether the task can be completed by inspecting schema, identifiers, counts, prerequisite references, or rendering logic without reading lore text.
2. If content research is unavoidable, use a spoiler-aware researcher/reviewer and inspect only the minimum source material required.
3. Do not paste source excerpts or plot explanations into the issue, PR, commit, tests, documentation, or ordinary development conversation.
4. Report only the safe conclusion necessary to implement the change. If a safe summary cannot be produced, pause and ask the maintainer how to proceed.
