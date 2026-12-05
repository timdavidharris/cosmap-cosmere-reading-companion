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

## Implementation

1. Start from the latest `main` and create a dedicated, focused branch from it. Do not branch from another feature branch.
2. Use the issue number in the branch name and commit/PR context (for example, `feature/123-short-description` or `docs/123-short-description`).
3. Keep commits scoped and spoiler-safe. Do not mix unrelated work.
4. Run the relevant tests and build; report exact outcomes.
5. Open a pull request targeting `main`, link the issue, summarize changes, and include test results. Do not include spoilers or sensitive source explanations.

## Review and merge

- Request or perform review as appropriate and address feedback on the branch.
- **Never merge a pull request without explicit maintainer approval.** A request to implement an issue or open a PR is not permission to merge.
- Do not create a release tag or GitHub Release until the PR is merged and the maintainer approves the release.

## After merge

Update `package.json`, `package-lock.json`, `CHANGELOG.md`, and `FEATURES.md` as appropriate under [VERSIONING.md](VERSIONING.md). Keep the `Unreleased` section ready for subsequent work.
