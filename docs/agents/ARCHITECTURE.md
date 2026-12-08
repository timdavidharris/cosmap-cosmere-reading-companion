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
- Preserve spoiler gating consistently across every rendering mode and navigation path.

## Spoiler-protection boundary

The authoritative rules are in [SPOILER_POLICY.md](SPOILER_POLICY.md), with the normative machine-readable field and relationship matrix in [SPOILER_VISIBILITY_MATRIX.json](SPOILER_VISIBILITY_MATRIX.json). This architecture document intentionally does not duplicate field thresholds or exceptions; update the canonical policy and matrix together when those rules change.

The catalog access layer is the sole policy enforcement boundary. Readiness and spoiler authorization are independent. All rendering and derived-data paths must use policy-authorized values; unknown, unclassified, malformed, or unreviewed values fail closed. See the canonical policy for the approved prerequisite-title and “Why wait?” allowances, the completed-work character-list rule, and the full disclosure-surface contract.

The browser-only catalog remains client-delivered. Spoiler gating is an accidental-disclosure safeguard, not confidentiality or access control. A determined user can inspect downloaded assets or runtime data. Stronger confidentiality would require a separately scoped and approved architecture decision.
