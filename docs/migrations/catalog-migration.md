# Catalog migration provenance and equivalence

## Frozen source

- Repository: `timdavidharris/cosmap-cosmere-reading-companion`
- Source branch: `main`
- Baseline commit: `b059b7b5799b25f1e18f22a806d425434ed3b549`
- Source file: `src/data/books.json`
- Git blob SHA: `f257c94fa4e370ecbb1740da015fa4a152d9822c`
- Structural inventory: 35 records, 20 legacy fields, 52 prerequisite edges

The migration was structural only. Equivalence, target validation, and application compatibility were reviewed and accepted before the migration PR was merged to `main`. The legacy source has since been retired; `works.json` is the sole canonical catalog.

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

The migration-time commands and reversible transform were intentionally retired after acceptance. The target-model structural validator remains active, and `npm test` continues to run its synthetic structural and spoiler-neutral diagnostic coverage.

The comparison checks the full record payload after reversing the documented mapping, including array order and optional-field presence. It also explicitly compares prerequisite target IDs and order. Findings contain only codes, record IDs, and field paths; they never include field values.

A passing equivalence check proves structural preservation only. It does not verify canon, bibliographic accuracy, or editorial correctness. Issue #25 can proceed against the accepted canonical structure; factual verification remains separate from migration equivalence.

## Rollback

The accepted migration is preserved in Git history, including the frozen baseline commit and source blob SHA recorded above. The cleanup removes the duplicate from the active tree, not from history. Restoring the pre-migration state remains possible through Git history; stable work IDs mean saved progress does not require conversion. No local-storage key, Supabase table, column, or row format changed during migration or cleanup.
