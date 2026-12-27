# Architecture

## Runtime and build

CosMap is a browser application built with vanilla JavaScript ES modules and Vite. The page shell and most static interface structure live in `index.html`; styles are in `src/styles/main.css`. Vite builds the app into `dist`.

## Source layout

- `src/main.js`: imports styles, restores saved progress, initializes filters and rendering, binds controls, initializes authentication, and manages the collapsing header.
- `src/state.js`: shared in-memory UI and reading-progress state.
- `src/data/works.json`: canonical structured work catalog and metadata. Treat values as potentially spoiler-bearing; consult [SPOILER_POLICY.md](SPOILER_POLICY.md) before inspecting them.
- `src/lib/catalog.js`: unified catalog loading, relationship resolution, readiness, and policy-aware metadata access.
- `src/lib/catalogValidation.js`: spoiler-neutral structural validator for the canonical catalog model.
- `src/lib/progress.js`: compatibility exports for catalog access, prerequisite-based status, missing prerequisites, and main/Extras progress summaries.
- `src/lib/actions.js`: normalized progress transitions and mutually exclusive reading shelves.
- `src/lib/filters.js`, `src/lib/browseCategories.js`, `src/lib/browseCategoryTaxonomy.js`: filtering, sorting, and canonical browse-category access.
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

## Progress classification

Catalog records explicitly declare `progressCategory` as `main` or `extra`. Literary form remains in `workType`. Main progress summaries, browse results, and recommendations exclude Extras; a separate Extras summary and library section retain completion tracking. Completion IDs remain in the same persisted collection for compatibility, and prerequisite relationships continue to determine readiness independent of progress category.

Collection records in `collections.json` describe publication or narrative containment without creating progress items. Their `workIds` point to the catalog works that display the collection metadata. An optional `membershipLabel` overrides the default “Collections” heading for those member works, allowing one-way labels such as “Incorporates” without adding a separate catalog work or reading relationship.

## Reading relationship contract

Work relationships are typed catalog edges. Keep their semantics distinct:

- `required_prerequisite` is the only relationship type used by readiness, missing-prerequisite, completion eligibility, and active-shelf eligibility.
- `recommended_context` is optional context. It may be useful to a reader but never blocks access or progress.
- `related_work` is informational and carries no implied reading order or access/progress effect.
- `Short Story` and `Essay` works must never be targets of `required_prerequisite` relationships; keep short-form reading optional rather than blocking access or progress to another work.

The catalog validator recognizes relationship types and checks graph integrity, but prerequisite graph checks must include only `required_prerequisite` edges. Relationship disclosure is separately controlled by `getVisibleWorkRelationships`, which hides all relationship types until the owning work is completed. Do not bypass this shared visibility boundary when exposing relationship labels or targets.

The reverse `Required for` read model is a deliberately narrow exception: it reverse-looks up only `required_prerequisite` edges and exposes dependent work titles regardless of the source work's completion state. It does not calculate or display dependent readiness; the relationship communicates that the source work is one required prerequisite, even when other prerequisites also apply. It must not make other relationship types or protected metadata visible. Keep this exception separate from `getVisibleWorkRelationships`.

## Spoiler-protection boundary

The catalog access layer owns a single field- and relationship-level visibility policy. Metadata thresholds are evaluated from completed work IDs, independently of the target work's ready/locked status. Unknown fields and missing or malformed policy definitions fail closed. Rendering, search indexing, browse-category filtering, relationship labels, and jump targets must obtain later-threshold values through this boundary; they must not read protected catalog fields directly.

Browse categories (`browseCategories`) are spoiler-safe discovery metadata and are always visible on every work, regardless of reading progress, prerequisites, or completion status. They are not completion-gated and may be used by rendering, search, and category filtering for all works. This explicit exception does not change the visibility requirements for other metadata or relationships.

Spoiler gating in this browser-only architecture is an accidental-disclosure safeguard, not a confidentiality or access-control boundary. The complete catalog is shipped to the client, so a determined user can inspect downloaded assets or runtime data regardless of presentation rules. Search and rendering must still avoid surfacing protected fields through normal app interactions. Stronger protection would require separating gated metadata from the public client payload (for example, server-mediated data delivery); that architecture change is deferred until a separately scoped decision justifies its operational and product trade-offs.


The “Why wait?” section uses the controlled vocabulary in `src/lib/whyWaitGuidance.js`. Catalog records store only option IDs in `unlockHints`; catalog validation rejects missing, malformed, unknown, or duplicate assignments, and the catalog/UI resolve IDs to approved labels before rendering.
