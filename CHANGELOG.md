# Changelog

Notable changes to The CosMap are documented here. This file follows a Keep a Changelog-style structure.

## [Unreleased]

### Added

- Added approved main-character roster metadata and completion-gated presentation in card and table views, with search visibility following the same catalog access policy.

### Changed

- Replaced the combined legacy book-length fields with separate, sourced print-page and typed audio measurements; added a locally saved Pages / Audiobook runtime / Both display preference. When a preferred metric is unavailable for a work, the other verified metric is shown instead.
- Suppressed the short book-card blurb surface as a conservative spoiler-reduction measure.

### Added

- Added a spoiler-safe structural validator for the canonical works/collections model, with synthetic fixtures.
- Added a shared, completion-independent metadata and relationship visibility policy across catalog access, search, filters, cards, tables, and navigation.
- Finalized the data-preserving catalog migration, retired the duplicate legacy catalog, and retained spoiler-neutral migration provenance.

## [0.1.2] - 2026-12-05

### Added

- Current application version and a changelog link in the account/settings menu.
- An in-app unofficial fan-project disclaimer footer.

### Changed

- Reorganized the README to introduce The CosMap and its reader-facing capabilities before contributor and technical setup information.
- Updated application package metadata to version 0.1.2.

## [0.1.1] - 2026-12-05

### Added

- Root agent guidance and focused project documentation covering product context, architecture, development, testing, GitHub workflow, project status, data verification, versioning, and decisions.
- Explicit spoiler-safety and Cosmere data-verification standards.
- Issue-first planning, main-based branching, PR review, and maintainer-controlled merge/release practices.
- A feature catalog documenting the existing MVP as the v0.1.0 rollout baseline.

### Changed

- Updated application package metadata to version 0.1.1.
- Established ongoing changelog and feature-history conventions.

## [0.1.0] - MVP rollout baseline

The existing MVP capability set is recorded as the 0.1.0 baseline. This entry does not imply that each capability was individually introduced in a historical tagged release.
