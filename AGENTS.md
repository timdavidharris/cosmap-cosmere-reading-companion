# Agent guidance

Start with the project context below before changing code or data. Follow the spoiler policy: reader-facing and ordinary coordination artifacts stay spoiler-safe, while dedicated research artifacts may contain full spoilers as authorized by the maintainer.

## Required reading

- [Product context](docs/agents/PRODUCT.md)
- [Spoiler policy](docs/agents/SPOILER_POLICY.md)
- [Architecture](docs/agents/ARCHITECTURE.md)
- [Development](docs/agents/DEVELOPMENT.md)
- [Testing](docs/agents/TESTING.md)
- [GitHub workflow](docs/agents/GITHUB_WORKFLOW.md)
- [Project status](docs/agents/PROJECT_STATUS.md)
- [Cosmere data guidelines](docs/agents/DATA_GUIDELINES.md)
- [Versioning and releases](docs/agents/VERSIONING.md)
- [Decision log](docs/agents/DECISIONS.md)
- [Research ledger template](docs/templates/research-ledger.json)

## Non-negotiables

1. Read the active issue, relevant repository history/issues, and affected implementation before planning changes.
2. Use the issue-first planning and handoff process in [GITHUB_WORKFLOW.md](docs/agents/GITHUB_WORKFLOW.md).
3. Cut every active work branch from the latest `main`; open every pull request against `main`. `main` is the sole active integration branch.
4. Treat `reference/*` branches as frozen, read-only historical snapshots. Never commit to them, create work branches from them, or target pull requests to them. Reuse their contents only by selectively extracting or reimplementing work on a branch based on `main`.
5. Never merge without explicit maintainer approval.
6. Keep pending release notes under `## [Unreleased]` throughout planning, implementation, and PR review. Never assign a release date based on an anticipated merge or deployment.
7. Only move release notes to a versioned changelog heading and add the actual production deployment date after a successful production deployment has been confirmed. If deployment is delayed or fails, leave the notes under `[Unreleased]` and do not mark the release as dated/released.
8. Apply [SPOILER_POLICY.md](docs/agents/SPOILER_POLICY.md) to research, code, tests, data, docs, commits, PRs, and conversation.
9. Do not guess about canon, prerequisites, chronology, or technical behavior. Verify consequential claims and record uncertainty.
10. Keep changes scoped, test them, and update release records when appropriate.
11. Assign every pull request you open to the maintainer's GitHub account, `timdavidharris`, so it appears in the maintainer's assigned PR list. Do not assign it to the agent account.

When instructions conflict, follow the stricter applicable spoiler-safety requirement and ask the maintainer when product intent is unclear.
