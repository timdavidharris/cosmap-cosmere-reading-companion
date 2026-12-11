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


## Typed book measurements

Keep print page counts in `measurements.pages` and audio durations in `measurements.audio`. Every audio entry must identify its type; a dramatized adaptation is never a standard audiobook. Retain the narrow edition/recording basis, source reference, evidence ID, confidence, source type, and audit date where available. Use `contained_section` only for an attributable anthology section and make that basis explicit in display. Do not reuse legacy untyped duration values, assign collection totals to contained works, or fill unresolved measurements by inference.
