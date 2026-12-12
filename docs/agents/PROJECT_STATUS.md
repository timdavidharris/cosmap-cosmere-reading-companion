# Project status

_Last reviewed: 2026-12-12_

## Current baseline

- Repository default and sole active integration branch: `main`.
- Frozen strict-spoiler-policy reference snapshot: [`reference/frozen-strict-spoiler-policy`](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/tree/reference/frozen-strict-spoiler-policy). This branch preserves the former `feature/48-spoiler-policy` branch at its final commit for historical reference; it is read-only and is not a development or integration target.
- Application: vanilla JavaScript + Vite browser app.

## Current capabilities

The app includes a prerequisite-gated catalog, curated starting path, reading-status and progress tracking, multiple reading shelves, search/filter/sort controls, card and table views, safe locked-state presentation, optional Supabase/Google account sync, theme selection, and in-app feedback.

See [FEATURES.md](../../FEATURES.md) for the user-facing capability catalog.

## Known technical shape

- Tests use Vitest; production bundling uses Vite.
- GitHub Actions runs the test suite for main-branch pushes and PRs to main.
- Netlify runs tests and a production build before publishing `dist`.
- Supabase is optional; local browser persistence remains available without it.

## Maintenance

Keep this file short and factual. Update the review date when making a meaningful status review, and update the architecture or capability summary only when it materially changes. Use [FEATURES.md](../../FEATURES.md) for shipped capabilities and GitHub issues for planning and work status.
