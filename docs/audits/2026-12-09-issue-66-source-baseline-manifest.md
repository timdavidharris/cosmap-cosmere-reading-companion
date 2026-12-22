# Issue #66 — source baseline manifest

**Status:** Frozen structural starting point; candidate migration not yet started.
**Work branch:** `feature/66-canonical-content-baseline`
**Integration base:** `feature/48-spoiler-policy`
**Captured:** 2026-12-09

## Frozen source

- Canonical source: `src/data/works.json`
- Source Git blob SHA: `f6d6f0d6c9ab7717bbc201b8541dda19ca202075`
- Record count: 35
- Stable work-ID count: 35
- Distinct top-level field set (20): `id`, `title`, `series`, `era`, `chronoOrder`, `hours`, `format`, `length`, `moods`, `unlockHints`, `keyCharacters`, `vibe`, `crossovers`, `publicationDate`, `publicationDatePrecision`, `startingPathOrder`, `recommendationGroup`, `browseOrder`, `legacyWorld`, `relationships`. Nineteen fields occur on every record; `publicationDatePrecision` is optional and occurs on five records.
- Stable IDs, in source order:

```text
warbreaker
way-of-kings
words-of-radiance
final-empire
well-of-ascension
hero-of-ages
secret-history
eleventh-metal
scadrial-essay
taldain-essay
white-sand
elantris
hope-of-elantris
selish-essay
emperors-soul
threnodite-essay
shadows-for-silence
rosharan-essay
elsecaller-lopen
edgedancer
oathbringer
dawnshard
rhythm-of-war
wind-and-truth
alloy-of-law
allomancer-jak
shadows-of-self
bands-of-mourning
lost-metal
tress
yumi
fires-of-december
sunlit-man
drominad-essay
isles-of-emberdark
```

The source blob identifier and this ordered ID set are the migration comparison baseline. Do not edit the active catalog in place. Preserve the original source in Git history.

## Structural reconciliation already available

Issue #25's 2026-12-09 reconciliation records:
- all 35 stable work IDs match the canonical catalog (zero missing or extra IDs);
- the current catalog has 52 relationship edges across 35 works;
- the legacy `world` and `prereqs` fields are represented as `legacyWorld` and `relationships` in the canonical model;
- the old per-record prerequisite rows do not provide edge-level factual evidence coverage.

This is structural reconciliation only, not factual verification or migration equivalence. Reuse the evidence register and reports maintained by #25; do not repeat source research here.

## Migration gates

1. **Blocked on #65:** consume the merged, approved claim-level review and visibility contract before any candidate entry or edge can be considered eligible for exposure.
2. Complete a field/value-category and edge-level disposition ledger: retain, revise, replace, remove, or defer, with a spoiler-safe reason. Do not inspect lore-bearing values merely to inventory structure.
3. Build a separate candidate baseline; never overwrite `src/data/works.json` as the first migration step.
4. Remove legacy `vibe` and `crossovers` description content from the candidate. Do not split, redact, paraphrase, or repurpose it.
5. Record individual relationship dispositions. Only individually approved required prerequisites may affect readiness; coordinate runtime semantics with #32 and #33.
6. Keep chronology, eras, recommendation groups, starting-path order, character references, and other connection metadata deferred unless their purpose and review disposition are established.
7. Validate one-to-one progress-ID compatibility and structural/migration equivalence using synthetic fixtures. Never access or mutate real user data.
8. Add migration-specific regression tests; run `npm test` and `npm run build`.

## Deferred until #65

The candidate must not define its own parallel review envelope, visibility evaluator, or approval semantics. If #65 changes the agreed schema/access contract, update this migration plan to consume that exact contract rather than duplicating it.
