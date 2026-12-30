# Agent guidance

Start with the project context relevant to the task. CosMap is spoiler-conscious: reader-facing and ordinary coordination artifacts stay spoiler-safe, while dedicated research artifacts may contain full spoilers as authorized by the maintainer.

## Project context

Read these core guides before making changes:

- [Product context](docs/agents/PRODUCT.md)
- [Spoiler policy](docs/agents/SPOILER_POLICY.md)
- [Architecture](docs/agents/ARCHITECTURE.md)
- [Development](docs/agents/DEVELOPMENT.md)
- [Testing](docs/agents/TESTING.md)
- [GitHub workflow](docs/agents/GITHUB_WORKFLOW.md)
- [Project status](docs/agents/PROJECT_STATUS.md)

Consult specialized guidance when the task involves it:

- [Cosmere data guidelines](docs/agents/DATA_GUIDELINES.md) when researching or changing catalog data.
- [Decision log](docs/agents/DECISIONS.md) when a prior product or technical decision may apply, or when recording a durable new decision.
- [Research ledger template](docs/templates/research-ledger.json) for substantial research that needs a persistent, auditable record.

## Working requirements

1. Read the active issue, relevant history, and affected implementation before planning changes. When asked to implement an existing issue, treat its agreed scope and acceptance criteria as the handoff.
2. Create work branches from the latest `main` and open pull requests against `main`. The `main` branch is the sole active integration branch.
3. Treat `reference/*` branches as frozen, read-only historical snapshots. Never commit to them, branch new work from them, or target pull requests to them.
4. Never merge without explicit maintainer approval.
5. Apply [SPOILER_POLICY.md](docs/agents/SPOILER_POLICY.md) to research, code, tests, data, documentation, commits, pull requests, and conversation.
6. Do not guess about canon, prerequisites, chronology, or technical behavior. Verify consequential claims and record uncertainty where relevant.
7. Keep changes scoped, run appropriate tests, and report exact outcomes. Do not claim a check passed unless it was actually run.
8. Assign every pull request you open to the maintainer's GitHub account, `timdavidharris`, so it appears in the maintainer's assigned PR list. Do not assign it to the agent account.
9. Treat approved CosMap editorial decisions as authoritative product direction. Research and community perspectives inform those decisions but do not override them; distinguish editorial recommendations from factual claims and ask the maintainers when intent is unclear.
10. Do not treat existing files as append-only. When changing existing functionality or styling, update the relevant implementation in its existing location. Avoid appended overrides, duplicate selectors, or replacement logic elsewhere as shortcuts. Preserve file organization and remove obsolete implementations when appropriate.

When instructions conflict, follow the stricter applicable spoiler-safety requirement and ask the maintainer when product intent is unclear.
