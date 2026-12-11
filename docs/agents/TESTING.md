# Testing

## Commands

```sh
npm test
npm run build
```

- `npm test` runs the catalog validator and Vitest suite once.
- `npm run build` runs the Vite production build.
- `npm run dev` starts the local development server.

CI runs `npm test` and the production build on pushes to `main` and `feature/48-spoiler-policy`, pull requests targeting either branch, and manual dispatch. The integration-branch trigger keeps coordinated phase PRs covered by the same checks. Netlify runs tests before the production build.

## Expectations

- Run the full test suite after changes, not only the tests nearest the edited code.
- Run the production build for changes that affect runtime modules, configuration, imports, or release metadata.
- Add or update unit tests for business rules, progress transitions, sorting/filtering, storage behavior, and URL/configuration helpers as appropriate.
- For UI changes, manually verify the relevant flows in both light and dark themes and at narrow/mobile and desktop widths.
- For persistence/auth changes, verify local-only operation, sign-in/sign-out behavior when configured, per-account isolation, and error/fallback behavior.
- Apply the simple work-based disclosure rules in [SPOILER_POLICY.md](SPOILER_POLICY.md) and its [visibility matrix](SPOILER_VISIBILITY_MATRIX.json): newcomer-safe public content, protected details tied to their owning work, and rare explicit all-of cross-work requirements. Do not add claim-level review lifecycle or per-edge authorization tests unless a separately approved requirement calls for them.
- Keep regression coverage proportional to the behavior changed: run full CI, and add targeted synthetic-only regression tests for confirmed leaks and changes affecting policy, authorization, rendering, search/filtering, navigation, accessibility, or another disclosure path. An inert bibliographic/schema field with no changed disclosure behavior does not by itself require a new cross-surface regression suite.
- When spoiler-related regression tests are needed, use fictional synthetic sentinels only and assert that unauthorized values do not escape through the affected surfaces. Do not put protected source details in fixtures, test names, output, or diagnostics.
- Inspect existing technical outputs (such as DOM attributes, browser metadata, storage, logs, diagnostics, and errors) when relevant to the changed behavior. Apply the policy to future capabilities such as export, sharing, or external integrations when those capabilities are introduced; do not create implementation or test obligations for capabilities that do not exist.
- Do not claim a check passed unless it was actually run. Record unavailable checks and reasons in the PR.
