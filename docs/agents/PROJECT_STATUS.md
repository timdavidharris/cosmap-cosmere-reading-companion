# Project status

_Last reviewed: 2026-12-11_

## Current baseline

- Repository default and sole active integration branch: `main`.
- Frozen strict-spoiler-policy reference snapshot: [`reference/frozen-strict-spoiler-policy`](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/tree/reference/frozen-strict-spoiler-policy). This branch preserves the former `feature/48-spoiler-policy` branch at its final commit for historical reference; it is read-only and is not a development or integration target.
- Application: vanilla JavaScript + Vite browser app.
- Current release: `0.1.2` (maintenance and product-polish increment).
- Existing MVP functionality is cataloged as the `0.1.0` rollout baseline; this is a baseline designation, not a claim about individual historical release dates.

## Current capabilities

The app includes a prerequisite-gated catalog, curated starting path, reading-status and progress tracking, multiple reading shelves, search/filter/sort controls, card and table views, safe locked-state presentation, optional Supabase/Google account sync, theme selection, and in-app feedback.

See [FEATURES.md](../../FEATURES.md) for the user-facing capability catalog.

## Known technical shape

- Tests use Vitest; production bundling uses Vite.
- GitHub Actions runs the test suite for main-branch pushes and PRs to main.
- Netlify runs tests and a production build before publishing `dist`.
- Supabase is optional; local browser persistence remains available without it.

## Maintenance

Keep this file short. Update the review date, release metadata, architecture summary, and genuinely current priorities when they change. Use the root [ROADMAP.md](../../ROADMAP.md) for forward-looking priorities; do not turn this file into a second changelog or copy volatile issue lists here.
