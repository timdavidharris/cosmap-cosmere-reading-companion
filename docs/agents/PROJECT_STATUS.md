# Project status

_Last reviewed: 2026-12-05_

## Current baseline

- Repository default branch: `main`.
- Application: vanilla JavaScript + Vite browser app.
- Current release metadata before issue #18: `0.1.0`.
- Issue #18 establishes the agent guidance and release workflow for `0.1.1`.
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

Keep this file short. Update the review date, release metadata, architecture summary, and genuinely current priorities when they change. Do not turn this into a second changelog or copy volatile issue lists here.
