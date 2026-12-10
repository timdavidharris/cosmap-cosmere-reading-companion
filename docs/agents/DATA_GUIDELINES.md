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

## Spoiler-safe research procedure

1. First determine whether the task can be completed by inspecting schema, identifiers, counts, prerequisite references, or rendering logic without reading lore text.
2. If content research is unavoidable, use a spoiler-aware researcher/reviewer and inspect only the minimum source material required.
3. Do not paste source excerpts or plot explanations into the issue, PR, commit, tests, documentation, or ordinary development conversation.
4. Report only the safe conclusion necessary to implement the change. If a safe summary cannot be produced, pause and ask the maintainer how to proceed.
