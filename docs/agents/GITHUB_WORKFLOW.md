# GitHub workflow

GitHub issues are the durable planning and implementation handoff. Keep planning separate from implementation wherever practical.

## Planning

For new development work:

1. Clarify the goal and inspect relevant open and closed issues to avoid duplicate or conflicting work.
2. Inspect the implementation and documentation affected by the request.
3. Define the approach, acceptance criteria, risks, and test plan.
4. Get maintainer agreement and create or update the issue before implementation.

When the maintainer explicitly asks to implement an existing issue, that issue is the planning agreement and handoff. Keep issue and pull-request content spoiler-safe.

## Substantial research

Use this workflow only for substantial research (for example, broad catalog coverage, character metadata, chronology, prerequisites, publication history, or a technical audit):

1. Create a focused branch from the latest `main`.
2. Create a ledger from [the research template](../templates/research-ledger.json) when the work has a defined inventory that needs resumable tracking.
3. Record actual findings, source locators, access dates, dispositions, and uncertainty; source URLs alone are not sufficient.
4. Save completed records incrementally. For broad investigations, maintain a short companion audit describing scope, method, coverage, exceptions, and handoff.
5. Before resuming, inspect existing records and continue unfinished work rather than repeating completed research.
6. Before handoff, reconcile coverage and ensure accepted findings have provenance.

Scale research overhead to the scope and risk. Routine metadata checks and small factual questions generally need only a credible source and a concise note when the result matters; they do not need a ledger, inventory, audit, or multiple sources by default. More consequential factual claims and readiness-gating changes deserve stronger evidence and review. Seek corroboration when it meaningfully increases confidence, not to satisfy a universal source-count rule.

For editorial questions, distinguish CosMap's recommendation from factual claims about canon or author intent. The maintainers' approved editorial decisions are authoritative for the product. Official sources and community perspectives can inform those decisions and should be surfaced when materially relevant, but they do not automatically override the maintainers' judgment. Do not keep researching merely to find consensus after the maintainers have made a clear editorial decision. Ask for maintainer direction if a new material concern arises; do not silently reverse an approved decision.

Use [DATA_GUIDELINES.md](DATA_GUIDELINES.md) for data-research standards. Dedicated research files may contain spoilers as authorized by [SPOILER_POLICY.md](SPOILER_POLICY.md); ordinary coordination, branch names, commits, and pull requests remain spoiler-safe. Routine implementation and small factual checks do not require a research ledger.

## Issue hierarchy

- When related work would benefit from a parent/child hierarchy, propose the exact parent and child issues to the maintainer before changing relationships.
- Keep hierarchy maintenance focused on active/open work. Do not retroactively link closed issues unless requested.
- Distinguish native GitHub sub-issue relationships from ordinary references or links; references do not create a parent/child relationship.
- If the integration cannot create native sub-issue relationships, give the maintainer the exact issue numbers and ask them to create the links.
- Verify the actual relationship metadata before confirming completion.

## Branch strategy

- `main` is the sole active integration branch and source of truth for current development.
- Create every work branch from the latest `main`. Use focused, short-lived branches and include the issue number in the name (for example, `feature/123-short-description` or `docs/123-short-description`).
- Open every pull request against `main`.
- `reference/*` branches are frozen, read-only snapshots. Never commit to them, branch new work from them, or target pull requests to them. Selectively extract useful work onto a fresh branch from `main` when needed.
- Keep commits scoped and spoiler-safe. Do not mix unrelated work.

## Implementation and review

- Treat spoiler safety as a standing acceptance requirement for every feature. Identify affected fields, relationships, derived outputs, and disclosure surfaces where relevant, and include appropriate regression coverage.
- Apply verification proportionate to the risk: sensitive claims need individual review; relationship changes need edge-level review; shared access-boundary changes need broad cross-surface regression tests; bulk data changes need migration/cutover validation and explicit approval.
- Run relevant tests and builds and report exact outcomes.
- Link the active issue in the pull request, summarize the changes, and include test results. Do not include spoilers or sensitive source explanations.
- Assign every pull request opened by the agent to the maintainer's GitHub account, `timdavidharris`. Do not assign it to the agent account as a substitute.
- Request or perform review as appropriate and address feedback on the branch.
- **Never merge a pull request without explicit maintainer approval.** A request to implement an issue or open a pull request is not permission to merge.
