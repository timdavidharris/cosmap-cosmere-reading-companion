# Development

## Prerequisites

- Node.js 20 or newer (the CI and Netlify configuration currently use Node.js 22).
- npm.
- Optional: a Supabase project for testing authenticated cloud progress.

## Local setup

```sh
npm install
cp .env.example .env.local
# Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY when using Supabase.
npm run dev
```

The app remains usable with local browser storage when Supabase environment variables are absent. Google sign-in is disabled in that configuration. `VITE_TALLY_FORM_ID` optionally overrides the feedback form ID.

## Conventions

- Use the existing vanilla JavaScript ES-module architecture; do not introduce a framework or dependency for a small isolated need.
- Keep business logic independently testable in `src/lib`.
- Keep DOM access and event wiring in `src/ui`.
- Use descriptive names and small functions; preserve existing formatting and module conventions.
- When changing existing functionality or styling, update it in its existing location rather than appending overrides or duplicating logic/selectors elsewhere. Remove superseded code and styles when appropriate.
- Escape untrusted text before inserting it into HTML templates.
- Keep local-first progress behavior, account isolation, and existing migration compatibility intact.
- Avoid unrelated refactors and user-facing feature additions in maintenance tasks.
- Never add secrets or local environment files to version control.
- Follow the issue's acceptance criteria and [SPOILER_POLICY.md](SPOILER_POLICY.md) before inspecting or changing book data.
- For substantial research, use the persistent ledger and audit workflow described in [DATA_GUIDELINES.md](DATA_GUIDELINES.md) and [GITHUB_WORKFLOW.md](GITHUB_WORKFLOW.md) when the scope, risk, or need for resumable tracking justifies them. Record material findings and provenance in the working branch when a persistent record will improve continuity or auditability; do not rely on chat history or source links alone for work that needs a durable research record.

## Supabase setup

For local cloud-auth testing, configure a Supabase project, enable Google under Authentication → Providers, set allowed redirect URLs, and apply `supabase/schema.sql`. Use only the publishable key in browser configuration. See the root README for the full setup sequence.
