# Architecture

## Runtime and build

CosMap is a browser application built with vanilla JavaScript ES modules and Vite. The page shell and most static interface structure live in `index.html`; styles are in `src/styles/main.css`. Vite builds the app into `dist`.

## Source layout

- `src/main.js`: imports styles, restores saved progress, initializes filters and rendering, binds controls, initializes authentication, and manages the collapsing header.
- `src/state.js`: shared in-memory UI and reading-progress state.
- `src/data/works.json`: canonical structured work catalog and metadata. Treat values as potentially spoiler-bearing; consult [SPOILER_POLICY.md](SPOILER_POLICY.md) before inspecting them.
- `src/lib/catalog.js`: unified catalog loading, relationship resolution, readiness, and policy-aware metadata access.
- `src/lib/catalogValidation.js`: spoiler-neutral structural validator for the canonical catalog model.
- `src/lib/progress.js`: catalog access, prerequisite-based status, missing prerequisites, and progress summaries.
- `src/lib/actions.js`: normalized progress transitions and mutually exclusive reading shelves.
- `src/lib/filters.js`, `src/lib/moods.js`: filtering, sorting, and mood grouping.
- `src/lib/storage.js`: local-first persistence and per-user cloud progress synchronization.
- `src/lib/supabase.js`, `src/lib/auth.js`: optional Supabase client configuration and Google OAuth/session handling.
- `src/ui/`: DOM rendering, controls, header/progress summary, quick shelf, navigation, and feedback form.
- `tests/`: Vitest unit tests.
- `supabase/schema.sql`: user progress table and row-level security policies.
- `.github/workflows/ci.yml`: GitHub Actions test workflow.
- `netlify.toml`: deploy build command and Node version.

## Technical boundaries

- No frontend framework is currently used; UI is rendered with DOM APIs and template strings.
- Keep business rules in pure `src/lib` modules where practical; keep DOM wiring and rendering in `src/ui`.
- The app works without Supabase configuration using browser-local progress. Cloud sync is optional and uses the publishable browser key.
- Never place a Supabase service-role/secret key in client code.
- Supabase progress is scoped to the authenticated user by row-level security.
- Book metadata is data, not a trusted source of truth. Follow [DATA_GUIDELINES.md](DATA_GUIDELINES.md) for changes.
- Preserve the policy-aware catalog access boundary across rendering modes and navigation paths.

## Spoiler-protection boundary

[SPOILER_POLICY.md](SPOILER_POLICY.md) is the sole authority for the intentionally simple work-based disclosure rules. Its companion [SPOILER_VISIBILITY_MATRIX.json](SPOILER_VISIBILITY_MATRIX.json) records the public, owning-work, and rare all-of disclosure levels; update both together when the maintainer approves a policy change.

Keep enforcement centralized in the catalog access layer. UI and derived-data modules must consume only values allowed for the reader's completed works. Do not introduce claim-level review lifecycles or per-edge authorization by default. Readiness and spoiler disclosure remain separate concerns.

The browser-only catalog remains client-delivered. Spoiler gating is an accidental-disclosure safeguard, not confidentiality or access control. A determined user can inspect downloaded assets or runtime data. Stronger confidentiality would require a separately scoped and approved architecture decision.
