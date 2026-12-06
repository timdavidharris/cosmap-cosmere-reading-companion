# Versioning and releases

CosMap uses Semantic Versioning in the 0.x development stage, with the package version as the current application release identifier.

## Version policy

Use `MAJOR.MINOR.PATCH`:

- **PATCH** (`0.1.x`): backward-compatible fixes, documentation/process improvements, and small corrections that do not add a meaningful user capability.
- **MINOR** (`0.x.0`): a coherent new capability or substantial product increment while the project remains pre-1.0.
- **MAJOR**: reserve for the first stable 1.0 release and, thereafter, incompatible changes under normal SemVer rules.

Because the project is pre-1.0, minor releases may contain changes that would require more caution after 1.0. Choose the smallest version increment that accurately communicates the scope.

## Release records

- Keep `package.json` and the root `package-lock.json` root package metadata in sync.
- Maintain `CHANGELOG.md` using Keep a Changelog-style `Unreleased`, `Added`, `Changed`, `Fixed`, and `Removed` sections as needed.
- Keep all pending changes under `## [Unreleased]` during planning, implementation, and PR review. Do not move notes to a versioned heading or assign a date based on an expected merge or deployment.
- Only after a successful production deployment is confirmed, move the release notes from `[Unreleased]` to the versioned heading and add the actual production deployment date.
- If production deployment is delayed, fails, or cannot be verified, leave the release notes under `[Unreleased]`; do not date or otherwise mark that release as deployed.
- Maintain `FEATURES.md` as a human-readable catalog of capabilities and their baseline introduction version. It is not a chronological list of every code change.
- Do not invent release dates, tags, or historical feature introduction dates.
- Treat `0.1.0` as the MVP rollout baseline for the functionality present at that baseline, not as evidence that each feature was individually shipped in a tagged release.

## Release workflow

1. Agree on scope and acceptance criteria in a GitHub issue.
2. Implement on a branch from the latest `main`; open a PR targeting `main`. Keep release notes in `[Unreleased]` throughout planning, implementation, and PR review.
3. Before merge, ensure package metadata, changelog, feature catalog, tests, and build accurately reflect the intended release. Do not add a release date at this stage.
4. Obtain explicit maintainer approval before merging. Do not merge without that approval.
5. After merge, confirm that the production deployment completed successfully. A merge, an anticipated deployment, or a release approval alone is not proof of a successful deployment.
6. Once production deployment is verified and the maintainer has approved the release, move the pending notes to the versioned changelog heading and add the actual deployment date. If deployment has failed or is delayed, keep the notes under `[Unreleased]`.
7. Create the matching GitHub Release/tag using the approved version and finalized changelog notes. Do not tag or publish a GitHub Release before merge, successful production deployment, and maintainer release approval.
8. Keep `[Unreleased]` available for subsequent work.

For this release, `0.1.1` is the agent and project workflow foundation; the existing MVP capability set is recorded under the `0.1.0` rollout baseline.
