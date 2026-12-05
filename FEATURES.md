# Feature catalog

This catalog records user-facing capabilities and the release baseline at which they are recognized as part of the product. It is a capability history, not a duplicate of the detailed change log.

## v0.1.0 — MVP rollout baseline

The following capabilities are part of the existing MVP baseline. The version is a baseline designation; it does not assert that each feature was individually introduced in a historical tagged release.

| Area | Capability | Description |
| --- | --- | --- |
| Reading discovery | Book catalog | Browse the Cosmere reading collection with core book and publication metadata. |
| Reading discovery | Prerequisite-gated readiness | Distinguish ready and locked entries using recorded prerequisite relationships. |
| Reading discovery | Curated starting path | Offer a suggested entry path while preserving reader choice. |
| Reading discovery | Safe locked-state guidance | Show prerequisite-oriented guidance without exposing gated connection details. |
| Reading discovery | Search and filters | Search catalog metadata and filter by reading status, world/system, and mood. |
| Reading discovery | Sorting | Sort by reading readiness, suggested path, in-world chronology, publication date, and estimated length. |
| Reading discovery | Multiple layouts | Browse in card or table form. |
| Reading progress | Completion tracking | Mark books read and see overall progress and status counts. |
| Reading progress | Reading shelves | Track multiple current reads and an ordered Up Next queue; a book belongs to only one progress state at a time. |
| Reading progress | Quick shelf | See current reads, queued titles, and ready suggestions for quick navigation. |
| Persistence | Local-first storage | Keep progress in browser storage without requiring an account. |
| Persistence | Optional account sync | Support Google sign-in and per-user progress synchronization through Supabase when configured. |
| Preferences | Light and dark themes | Follow the initial system preference and allow a saved manual theme choice. |
| Support | In-app feedback | Open the embedded feedback form, with an external fallback link. |
| Experience | Responsive and accessible shell | Provide responsive layouts, semantic controls, progress announcements, and keyboard-operable dialogs/navigation. |

## Future additions

Add capabilities here only when they are accepted and released. Do not list proposals as shipped features. For each addition, record the release baseline and keep the description spoiler-safe.
