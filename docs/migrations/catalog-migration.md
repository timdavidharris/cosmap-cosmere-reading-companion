# Catalog migration provenance and equivalence

## Frozen source

- Repository: `timdavidharris/cosmap-cosmere-reading-companion`
- Source branch: `main`
- Baseline commit: `b059b7b5799b25f1e18f22a806d425434ed3b549`
- Source file: `src/data/books.json`
- Git blob SHA: `f257c94fa4e370ecbb1740da015fa4a152d9822c`
- Structural inventory: 35 records, 20 legacy fields, 52 prerequisite edges

The migration is structural only. The legacy source remains in the repository until equivalence and application compatibility are reviewed and accepted.

## Reversible field mapping

| Legacy field | Target field | Rule |
|---|---|---|
| `world` | `legacyWorld` | Copy the exact string without classifying it as a world, system, or broader setting |
| `prereqs` | `relationships` | Convert each ID, in its existing array order, to `{ targetId, type: "required_prerequisite" }` |
| All other 18 fields | Same-named work field | Copy values and array order without rewriting or reclassification |

The 18 same-named fields are `id`, `title`, `series`, `era`, `chronoOrder`, `hours`, `format`, `length`, `moods`, `unlockHints`, `keyCharacters`, `vibe`, `crossovers`, `publicationDate`, `publicationDatePrecision`, `startingPathOrder`, `recommendationGroup`, and `browseOrder`.

Optional-field absence is preserved. In particular, a missing legacy `publicationDatePrecision` remains absent; the existing renderer's established fallback remains responsible for display behavior. Legacy `hours` and `length` remain unclassified and are not reinterpreted as a particular measurement type.

No `collections.json` is created: the frozen source contains no collection representation to migrate. No records are added, dropped, split, or merged. Existing work IDs remain unchanged.

## Reproducible checks

- `npm run migrate:catalog` regenerates `src/data/works.json` from the frozen legacy source after checking its Git blob SHA.
- `npm run verify:catalog-migration` checks the frozen source SHA, validates the target model, and compares the migrated representation back to the legacy records.
- `npm test` includes synthetic round-trip, array-order, prerequisite-edge, validator, and spoiler-neutral diagnostic tests.

The comparison checks the full record payload after reversing the documented mapping, including array order and optional-field presence. It also explicitly compares prerequisite target IDs and order. Findings contain only codes, record IDs, and field paths; they never include field values.

A passing equivalence check proves structural preservation only. It does not verify canon, bibliographic accuracy, or editorial correctness. Issue #25 remains paused until migration equivalence and application compatibility have been reviewed and accepted.

## Rollback

The legacy `src/data/books.json` remains unchanged and is retained throughout this migration. Before the new access layer is accepted, rollback is a branch revert with no persisted-progress conversion required. After consumer cutover, reverting the migration/access-layer commits restores the legacy import path; progress records remain compatible because work IDs are unchanged. No local-storage key, Supabase table, column, or row format is changed by this catalog migration.
