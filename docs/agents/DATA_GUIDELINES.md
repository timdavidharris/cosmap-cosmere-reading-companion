# Cosmere data guidelines

These standards apply to work metadata, publication information, reading order, prerequisites, chronology, connections, and other catalog facts. [SPOILER_POLICY.md](SPOILER_POLICY.md) is the sole authority for the simple work-based spoiler disclosure rules. This document covers source quality and the practical research handoff only.

## Source hierarchy

1. **Official Brandon Sanderson sources** (author website, official announcements, publisher-facing information, and direct author statements) for publication facts and author-confirmed information.
2. **Coppermind** as a detailed secondary reference for Cosmere lore and cross-book context. It is spoiler-rich and should be approached accordingly.
3. **Other reputable secondary sources and community discussion** only for corroboration, context, or leads to primary material.

A source's place in this hierarchy does not make every claim authoritative for every question. Prefer the source closest to the claim being verified.

## Verification workflow

- Define the narrow claim first. Separate factual existence from editorial meaning; evidence for one does not automatically establish the other.
- Reuse existing stable identifiers, evidence records, source hierarchy, and uncertainty notes rather than creating parallel registers.
- Prefer a direct, attributable source for the claim. Search results and broad landing pages are discovery aids, not durable claim-level evidence.
- State narrowly what each source supports and what it does not establish. Preserve conflicts and uncertainty instead of resolving them by inference.
- Keep edge-specific evidence attached only to the claim it supports. Record shared context separately and do not use it to verify an individual relationship without direct support.
- Reconcile references, source types, URLs, access dates, unresolved items, and register totals before declaring a research pass complete.
- Stop when the best available sources have been checked and the remaining uncertainty is editorial rather than discoverable factual support. Record that uncertainty for maintainer disposition.

## Spoiler-aware research handoff

An authorized reviewer may inspect the minimum source material necessary to complete a legitimate factual verification task. Prefer schema, identifiers, references, and non-narrative metadata when those are sufficient; do not broaden source inspection beyond the claim under review.

Keep plot-bearing excerpts and explanations out of ordinary issues, pull-request descriptions and comments, commit messages, tests, documentation prose, and routine development conversation. A normal handoff should provide a spoiler-neutral factual conclusion, identify the evidence by reference, and state remaining uncertainty without reproducing source passages or plot rationale. Assign any potentially revealing content to its owning work under the work-based policy; use the rare explicit all-of exception only when genuinely necessary. If a safe conclusion cannot be produced, pause and ask the maintainer how to proceed.

Do not create a separate restricted evidence store or other infrastructure solely to conceal repository contents. Structured catalog and evidence data may retain the actual values and source references needed by the application and legitimate review workflow; keep narrative explanation out of ordinary prose artifacts.

## Recording changes

Where practical, record:

- the field or claim changed and a short spoiler-safe reason;
- source URL(s) and access/verification date;
- whether the claim is official, corroborated secondary information, or editorial guidance;
- uncertainty or review still needed.

Keep source notes out of reader-facing fields unless those fields are explicitly designed for citations.
