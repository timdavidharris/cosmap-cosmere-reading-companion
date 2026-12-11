# Agent guidance

Start with the project context below before changing code or data. Keep work focused on the active GitHub issue and follow the canonical spoiler policy.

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

## Non-negotiables

1. Read the active issue, relevant repository history/issues, and affected implementation before planning changes.
2. Use the issue-first planning and handoff process in [GITHUB_WORKFLOW.md](docs/agents/GITHUB_WORKFLOW.md).
3. Follow the standard branch-from-`main` workflow unless the active issue explicitly authorizes a coordinated integration-branch exception; follow that issue's named base and PR target.
4. Never merge without explicit maintainer approval.
5. Keep pending release notes under `## [Unreleased]` throughout planning, implementation, and PR review. Never assign a release date based on an anticipated merge or deployment.
6. Only move release notes to a versioned changelog heading and add the actual production deployment date after a successful production deployment has been confirmed. If deployment is delayed or fails, leave the notes under `[Unreleased]` and do not mark the release as dated/released.
7. Do not guess about canon, prerequisites, chronology, or technical behavior. Verify consequential claims and record uncertainty.
8. Keep changes scoped, test them, and update release records when appropriate.
9. Assign every pull request you open to the maintainer's GitHub account, `timdavidharris`, so it appears in the maintainer's assigned PR list. Do not assign it to the agent account.

The canonical spoiler policy governs work-based disclosure and reader-facing surfaces. Follow [SPOILER_POLICY.md](docs/agents/SPOILER_POLICY.md). Keep the model simple: public-safe content, owning-work completion, and only rare explicit all-of cross-work exceptions. Do not recreate claim-level review lifecycles or per-edge authorization without explicit maintainer approval.

When instructions conflict, follow the stricter spoiler-safety requirement and ask the maintainer when product intent is unclear.
