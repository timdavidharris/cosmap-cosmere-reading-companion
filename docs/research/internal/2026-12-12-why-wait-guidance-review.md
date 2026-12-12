# Internal research audit: Why wait? guidance review

> **Internal research artifact.** This file records the disposition of legacy reader-facing guidance. Keep any future spoiler-bearing source analysis in this restricted research location; do not copy it into issues, pull requests, commits, tests, or reader-facing content.

## Scope and method

- Reviewed the existing `unlockHints` field for every work in the canonical catalog.
- Baseline: `src/data/works.json` at commit `43aac58582fe688f41e605c3c737b78850f29fc5` (2026-12-12).
- Source locator: each work record's `unlockHints` array in that file.
- Review date: 2026-12-12.
- Review standard: `docs/agents/SPOILER_POLICY.md`, `docs/agents/PRODUCT.md`, and the product principle “Explain prerequisites, not surprises.”
- The review focused on whether each reader-facing explanation could be represented by a broad approved rationale. Plot-sensitive detail was not carried forward into the application catalog.
- Original strings remain recoverable from the baseline Git commit; they are intentionally not duplicated here.

## Canonical disposition

The catalog contained 35 works and 92 individually authored hint entries. The reviewed assignments have been normalized to five approved option IDs. This preserves broad explanatory intent while removing bespoke phrasing and avoiding disclosure of specific story information.

Approved option IDs:

- `setting-magic`
- `series-continuity`
- `cosmere-concepts`
- `cosmere-context`
- `timeline-context`

## Work-by-work disposition

| Work ID | Approved option IDs | Disposition |
|---|---|---|
| `warbreaker` | `setting-magic`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `way-of-kings` | `setting-magic`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `words-of-radiance` | `series-continuity`, `cosmere-context`, `cosmere-concepts` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `final-empire` | `setting-magic`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `well-of-ascension` | `series-continuity`, `cosmere-concepts`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `hero-of-ages` | `series-continuity`, `timeline-context`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `secret-history` | `series-continuity`, `cosmere-concepts`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `eleventh-metal` | `series-continuity`, `timeline-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `scadrial-essay` | `cosmere-concepts`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `taldain-essay` | `setting-magic`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `white-sand` | `setting-magic`, `timeline-context`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `elantris` | `setting-magic`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `hope-of-elantris` | `series-continuity` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `selish-essay` | `cosmere-concepts`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `emperors-soul` | `setting-magic`, `cosmere-concepts`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `threnodite-essay` | `setting-magic`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `shadows-for-silence` | `setting-magic`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `rosharan-essay` | `cosmere-concepts`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `elsecaller-lopen` | `series-continuity`, `cosmere-concepts` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `edgedancer` | `series-continuity`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `oathbringer` | `series-continuity`, `cosmere-concepts`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `dawnshard` | `series-continuity`, `cosmere-concepts`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `rhythm-of-war` | `series-continuity`, `cosmere-concepts`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `wind-and-truth` | `series-continuity`, `timeline-context`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `alloy-of-law` | `timeline-context`, `cosmere-concepts` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `allomancer-jak` | `setting-magic` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `shadows-of-self` | `series-continuity`, `cosmere-concepts` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `bands-of-mourning` | `series-continuity`, `timeline-context`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `lost-metal` | `series-continuity`, `cosmere-context`, `cosmere-concepts` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `tress` | `setting-magic`, `cosmere-context`, `timeline-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `yumi` | `setting-magic`, `cosmere-context`, `cosmere-concepts` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `fires-of-december` | `timeline-context`, `cosmere-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `sunlit-man` | `setting-magic`, `cosmere-context`, `timeline-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `drominad-essay` | `setting-magic`, `cosmere-context`, `timeline-context` | Reviewed; legacy copy replaced with applicable shared rationale(s). |
| `isles-of-emberdark` | `cosmere-context`, `timeline-context`, `series-continuity` | Reviewed; legacy copy replaced with applicable shared rationale(s). |

## Coverage and limitations

- Inventory: 35 of 35 works reviewed.
- Legacy entries: 92.
- Approved vocabulary: 5 options.
- New assignments: 85.
- No prerequisite edge, chronology value, reading recommendation, or other catalog field was changed.
- This is an editorial spoiler-safety review of the existing guidance field, not a new factual verification of prerequisite relationships.
- If a future work does not fit the approved vocabulary, do not invent a new string or force a misleading option; request maintainer review.

## Provenance

- Baseline source: https://github.com/timdavidharris/cosmap-cosmere-reading-companion/blob/43aac58582fe688f41e605c3c737b78850f29fc5/src/data/works.json
- Policy sources: `docs/agents/SPOILER_POLICY.md`, `docs/agents/PRODUCT.md`, `docs/agents/DATA_GUIDELINES.md`.
- Access/review date: 2026-12-12.
- Disposition: legacy prose removed from active catalog; exact historical wording remains in Git history.
