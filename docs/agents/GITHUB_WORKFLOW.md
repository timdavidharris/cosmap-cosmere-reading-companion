# GitHub workflow

GitHub issues are the durable planning and implementation handoff. Keep planning separate from implementation wherever practical.

## Planning pass

For every development request:

1. Identify the goal and clarify scope; inspect relevant open and closed issues to avoid duplicate or conflicting work.
2. Inspect the current implementation and documentation affected by the request.
3. Define the problem, proposed approach, acceptance criteria, risks, and test plan.
4. Present the plan to the maintainer for agreement.
5. Create or update the GitHub issue with the agreed scope and acceptance criteria. Keep all issue content spoiler-safe.

Do not begin implementation of a new feature/fix until the plan is agreed and an issue exists. When the maintainer explicitly asks to implement an existing issue, that issue is the handoff and planning agreement.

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

## Coordinated feature-branch workflow

For a maintainer-approved effort that explicitly calls for a coordinated, multi-phase release, the issue may define an integration-branch exception to the standard branch-from-`main` workflow above. This exception must be explicit in the issue and approved by the maintainer.

- Create one issue-scoped integration branch from the latest `main` (for example, `feature/48-spoiler-policy`).
- Implement each named phase in its own focused work branch, branched from the integration branch, and open a PR targeting the integration branch. Do not target `main` with phase PRs.
- Keep phase PRs independently reviewable, tested, and scoped. Integrate each phase only after its review and required checks pass; preserve a coherent, usable integration branch.
- Do not start a later phase before its stated prerequisites and approval gates are satisfied.
- Do not treat phase completion or integration-branch checks as authorization to release or merge to `main`.
- After all phases are integrated, run the complete cross-phase validation and satisfy the issue's final acceptance/release gate. Then open one final PR from the integration branch into `main`.
- The final PR still requires explicit maintainer approval before merge. Do not merge the integration branch automatically.

This is a deliberate coordination strategy for the named effort, not a replacement for the normal focused-branch workflow on unrelated issues.

## Implementation

1. Start from the latest `main` and create a dedicated, focused branch from it. Do not branch from another feature branch.
2. Use the issue number in the branch name and commit/PR context (for example, `feature/123-short-description` or `docs/123-short-description`).
3. Keep commits scoped and spoiler-safe. Do not mix unrelated work.
4. Keep pending release notes under `## [Unreleased]` throughout planning, implementation, and PR review. Do not assign a release date based on an anticipated merge or deployment.
5. Run the relevant tests and build; report exact outcomes.
6. Open a pull request targeting `main`, link the issue, summarize changes, and include test results. Do not include spoilers or sensitive source explanations.

## Pull request assignment

- Assign every pull request opened by the agent to the maintainer's GitHub account, `timdavidharris`, in addition to any other explicitly requested assignees. This makes agent-authored PRs visible in the maintainer's assigned pull request list, including in the GitHub mobile app.
- Do not assign agent-authored PRs to the agent account as a substitute for assigning the maintainer.
- Apply this to all PRs, including phase PRs targeting an integration branch and final PRs targeting `main`.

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
