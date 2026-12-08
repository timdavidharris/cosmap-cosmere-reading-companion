# Testing

## Commands

```sh
npm test
npm run build
```

- `npm test` runs the Vitest suite once (`vitest run`).
- `npm run build` runs the Vite production build.
- `npm run dev` starts the local development server.

CI runs `npm test` and the production build on pushes to `main` and `feature/48-spoiler-policy`, pull requests targeting either branch, and manual dispatch. The integration-branch trigger keeps the coordinated phase PR workflow covered by the same checks. Netlify runs tests before the production build.

## Expectations

- Run the full test suite after changes, not only the tests nearest the edited code.
- Run the production build for changes that affect runtime modules, configuration, imports, or release metadata.
- Add or update unit tests for business rules, progress transitions, sorting/filtering, storage behavior, and URL/configuration helpers as appropriate.
- For UI changes, manually verify the relevant flows in both light and dark themes and at narrow/mobile and desktop widths.
- For persistence/auth changes, verify local-only operation, sign-in/sign-out behavior when configured, per-account isolation, and error/fallback behavior.
- For book-data or spoiler-gating changes, follow [SPOILER_POLICY.md](SPOILER_POLICY.md) and its [visibility matrix](SPOILER_VISIBILITY_MATRIX.json). Use synthetic fictional sentinels only; test both locked and authorized presentation, revocation, search/filter/aggregation, accessibility, DOM, and navigation paths without placing protected details in test output.
- Do not claim a check passed unless it was actually run. Record unavailable checks and reasons in the PR.
