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
- Maintain `FEATURES.md` as a human-readable catalog of capabilities and their baseline introduction version. It is not a chronological list of every code change.
- Do not invent release dates, tags, or historical feature introduction dates.
- Treat `0.1.0` as the MVP rollout baseline for the functionality present at that baseline, not as evidence that each feature was individually shipped in a tagged release.

## Release workflow

1. Agree on scope and acceptance criteria in a GitHub issue.
2. Implement on a branch from the latest `main`; open a PR targeting `main`.
3. Before merge, ensure package metadata, changelog, feature catalog, tests, and build accurately reflect the intended release.
4. Obtain explicit maintainer approval before merging. Do not tag or publish a GitHub Release before merge and approval.
5. After merge and maintainer release approval, create the GitHub Release/tag using the matching version and changelog notes.
6. Keep `Unreleased` available for subsequent work.

For this release, `0.1.1` is the agent and project workflow foundation; the existing MVP capability set is recorded under the `0.1.0` rollout baseline.
