# GitHub workflow

GitHub issues are the durable planning and implementation handoff. Keep planning separate from implementation wherever practical.

## Planning pass

For every development request:

1. Identify the goal and clarify scope; inspect relevant open and closed issues to avoid duplicate or conflicting work.
2. Inspect the current implementation and documentation affected by the request.
3. Define the problem, proposed approach, acceptance criteria, risks, and test plan.
4. Present the plan to the maintainer for agreement.
5. Create or update the GitHub issue with the agreed scope and acceptance criteria. Keep issue content spoiler-safe; link to dedicated research artifacts when findings need to be preserved.

Do not begin implementation of a new feature/fix until the plan is agreed and an issue exists. When the maintainer explicitly asks to implement an existing issue, that issue is the handoff and planning agreement.

## Research workflow

For any substantial research task (for example, catalog coverage, character metadata, chronology, prerequisites, publication history, or a broad technical audit):

1. Create a focused branch from the latest `main`, following the branch strategy below.
2. Before researching, create a ledger from [the reusable template](../templates/research-ledger.json). Populate the complete expected inventory with stable subject IDs and `not_started` statuses.
3. Keep actual findings, source locators, access dates, dispositions, and uncertainty in the ledger. Do not use conversation history or a list of source URLs as the sole record.
4. Save and commit completed records incrementally, ideally after each subject or small batch. Update a companion Markdown audit with coverage counts, methodology, exceptions, and decisions. Commit messages must remain spoiler-safe.
5. Before resuming in a new session, inspect the current branch and ledger. Continue only with unfinished or explicitly reopened records; do not repeat completed research without a documented reason.
6. Before handoff, reconcile every ledger record against the original inventory, report counts by status, explain exceptions, and ensure every accepted finding has provenance.
7. Keep research and implementation independently reviewable. Generate implementation data from accepted ledger findings and compare the result against the ledger.

Use the statuses and field conventions in [DATA_GUIDELINES.md](DATA_GUIDELINES.md). Dedicated research files may contain spoilers as authorized by [SPOILER_POLICY.md](SPOILER_POLICY.md); issues, PRs, branch names, commit messages, and routine coordination must remain spoiler-safe.

## Issue hierarchy and native sub-issues

- When related work would benefit from a parent/child hierarchy, propose the exact parent and child issues to the maintainer before changing relationships.
- Keep hierarchy maintenance focused on active/open work. Do not spend time retroactively linking closed issues unless the maintainer explicitly requests it.
- Distinguish native GitHub sub-issue relationships from ordinary issue references, mentions, or links in an issue description; references do not create a parent/child relationship.
- If the available GitHub integration cannot create native sub-issue relationships, give the maintainer the exact parent and child issue numbers and ask them to create the links in GitHub.
- After the maintainer reports creating the links, verify the actual parent/child relationship metadata in GitHub before confirming completion. Never infer that a native relationship exists from issue text alone.

## Roadmap maintenance

- Use the root [ROADMAP.md](../../ROADMAP.md) as a concise, forward-looking summary of agreed priorities and clearly exploratory possibilities.
- Update it when the maintainer agrees to a material change in priority or sequencing; do not churn it for every issue-status change.
- Link to GitHub issues rather than copying their scope or acceptance criteria. Issues remain authoritative for status and implementation handoff.
- Keep the document boundaries distinct: `ROADMAP.md` is forward-looking, `FEATURES.md` catalogs accepted and released capabilities, and `CHANGELOG.md` records release changes.
- Do not add delivery dates, release promises, or unapproved proposals to the roadmap. Keep all content spoiler-safe.

## Branch strategy

- `main` is the sole active integration branch and source of truth for current development.
- Create every active work branch from the latest `main`. Use focused, short-lived branches and include the issue number in the branch name (for example, `feature/123-short-description` or `docs/123-short-description`).
- Open every pull request against `main`. Do not use a long-lived feature or integration branch as a PR target.
- `reference/*` branches are frozen, read-only snapshots retained for historical context and selective reuse. Never commit to a reference branch, branch new work from one, or target a PR to one.
- When useful work exists only on a reference branch, inspect its history and implementation, then selectively extract or reimplement the needed change on a fresh branch based on `main`. Do not merge a frozen reference branch wholesale.
- Do not preserve work solely because it already exists. Prefer a clean reimplementation when extracting it would carry unnecessary coupling or complexity.
- Keep commits scoped and spoiler-safe. Do not mix unrelated work.
- Keep pending release notes under `## [Unreleased]` throughout planning, implementation, and PR review. Do not assign a release date based on an anticipated merge or deployment.
- Run the relevant tests and build; report exact outcomes.
- Link the active issue in the PR, summarize changes, and include test results. Do not include spoilers or sensitive source explanations.

## Incremental feature delivery

- Treat spoiler safety as a standing acceptance requirement for every feature, not as a blanket requirement to complete every catalog audit or migration before any release.
- Each feature/PR must identify affected fields, relationships, derived outputs, and disclosure surfaces; satisfy the canonical policy; and include the relevant synthetic regression coverage.
- Independently safe work may ship when its own scope, dependencies, evidence/provenance, and relevant safety checks are complete. Partial catalog coverage is acceptable; unresolved information stays omitted/hidden.
- Apply stronger gates proportionate to the boundary changed: individual review for sensitive claims, edge-level review for real relationships, broad cross-surface regressions for shared access-boundary changes, and migration/cutover validation plus explicit approval for bulk candidate activation.
- Research once and record a practical disposition. Do not require repeated audits or exhaustive corroboration unless a material conflict or defect warrants it.
- Promote focused, reviewed changes rather than waiting for a broad feature to be complete.
- A policy requirement is never relaxed to accelerate delivery.

## Pull request assignment

- Assign every pull request opened by the agent to the maintainer's GitHub account, `timdavidharris`, in addition to any other explicitly requested assignees. This makes agent-authored PRs visible in the maintainer's assigned PR list, including in the GitHub mobile app.
- Do not assign agent-authored PRs to the agent account as a substitute for assigning the maintainer.

## Review and merge

- Request or perform review as appropriate and address feedback on the branch.
- **Never merge a pull request without explicit maintainer approval.** A request to implement an issue or open a PR is not permission to merge.
- Do not create a release tag or GitHub Release until the PR is merged, a successful production deployment is confirmed, and the maintainer approves the release.
- A merge or expected deployment is not sufficient evidence that production deployment succeeded.

## After merge and deployment

- Confirm that the production deployment completed successfully before treating the change as released.
- Only after successful production deployment is verified, move the release notes from `[Unreleased]` to the versioned heading in `CHANGELOG.md` and add the actual production deployment date.
- If deployment is delayed, fails, or cannot be verified, leave the notes under `[Unreleased]` without a release date. Do not infer the date from merge, tag, or approval timestamps.
- After deployment verification and maintainer release approval, create the matching GitHub Release/tag with the finalized changelog notes.
- Update `package.json`, `package-lock.json`, and `FEATURES.md` as appropriate under [VERSIONING.md](VERSIONING.md). Keep the `Unreleased` section ready for subsequent work.
