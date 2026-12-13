# Right-Sized JSON Catalog Model and Data-Preserving Migration Plan

**Issue:** #30  
**Status:** Accepted design; implementation and migration equivalence completed  
**Baseline branch:** `main`  
**Baseline commit:** `379ec9914e818d82b79607ad8f4622e9601c71de`  
**Baseline catalog blob SHA:** `f257c94fa4e370ecbb1740da015fa4a152d9822c`  
**Baseline source:** `src/data/books.json` (35 records; 20 top-level fields)  
**Scope:** Historical design record. The canonical model is implemented; migration provenance and acceptance are recorded in [the migration closeout](../migrations/catalog-migration.md). No catalog prose or protected lore is reproduced.

## 1. Design decision

CosMap needs clearer data semantics, not an enterprise-scale relational database.

The target should **normalize concepts and application behavior without over-normalizing physical JSON storage**. Keep the catalog easy for a maintainer to read and edit. Avoid a file-per-entity or join-table architecture unless a demonstrated feature need justifies it.

Proposed shape:

1. `src/data/works.json` — one self-contained record per reader-facing work, including its typed relationships and work-specific metadata.
2. `src/data/collections.json` — optional records for anthologies, omnibuses, and other publications that contain multiple independently tracked works. Create/use this file only for real collection data.
3. `src/lib/catalog.js` — the single application access boundary for indexing, resolving references, validating structure, calculating readiness, and enforcing metadata visibility.

This is a small, human-readable JSON model. It does not introduce a database, generic data platform, 21-file relational schema, or mandatory separate tables for worlds, systems, editions, claims, and sources.

A concept can be modeled distinctly without requiring a separate file. For example, standard audiobook runtime and dramatized adaptation runtime are different typed measurements embedded within a work record.

## 2. Goals and non-goals

### Goals

- Preserve all current work IDs, values, and existing relationships during structural migration.
- Keep work identity separate from collections/publication packaging.
- Distinguish required prerequisites from optional context and informational relationships.
- Keep publication dates, chronology, recommendation paths, and browse order semantically distinct.
- Represent page counts, standard audiobook runtimes, and dramatized adaptation runtimes with explicit types.
- Prevent spoiler-sensitive metadata from leaking through any reader-facing view.
- Make the catalog straightforward to inspect and edit by hand.
- Centralize joins, readiness, validation, and spoiler policy in `catalog.js`.
- Retain lightweight evidence notes for important audited facts without introducing claim/source database infrastructure.

### Non-goals

- A fully normalized relational schema or database.
- Separate universe/system/world entity hierarchies before a feature needs them.
- Claim-level provenance records, confidence scoring infrastructure, or a source bibliography database.
- Edition and audio-production registries for every work before edition-specific needs are demonstrated.
- Rewriting, correcting, enriching, or editorially reinterpreting catalog values during the structural migration.

## 3. Baseline inventory

The inventory below was taken from `src/data/books.json` at the baseline commit above. It is structural only.

| Measure | Baseline |
|---|---:|
| Work records | 35 |
| Distinct top-level fields | 20 |
| Records with stable IDs | 35 |
| Duplicate IDs | 0 |
| Prerequisite edges | 52 |
| Missing prerequisite targets | 0 |
| Self-referencing prerequisite edges | 0 |
| Duplicate prerequisite edges | 0 |
| `keyCharacters` array items | 154 |
| `moods` array items | 83 |
| `unlockHints` array items | 92 |
| Explicit `publicationDatePrecision` values | 5 records |
| Missing `publicationDatePrecision` values | 30 records |
| Numeric `startingPathOrder` values | 7 records |
| Null `startingPathOrder` values | 28 records |

All 35 records contain 19 common fields. `publicationDatePrecision` is the only optional current field. These counts do not establish factual correctness.

Current field inventory: `browseOrder`, `chronoOrder`, `era`, `format`, `hours`, `id`, `length`, `moods`, `prereqs`, `publicationDate`, `publicationDatePrecision`, `recommendationGroup`, `series`, `startingPathOrder`, `title`, `unlockHints`, `vibe`, `world`.

## 4. Work record design

A work is the stable, independently tracked reader-facing item. Keep its existing `id` exactly unchanged; local storage and Supabase progress continue to refer to this ID.

A synthetic, spoiler-neutral illustration:

```json
{
  "id": "work-example-001",
  "title": "Synthetic Work",
  "worlds": ["Example World"],
  "relationships": [
    {
      "targetId": "work-example-002",
      "type": "required_prerequisite"
    },
    {
      "targetId": "work-example-003",
      "type": "recommended_context"
    },
    {
      "targetId": "work-example-004",
      "type": "related_work"
    }
  ],
  "measurements": {
    "pages": [
      {
        "value": 384,
        "edition": "Synthetic print edition",
        "source": "Synthetic publisher listing",
        "verificationStatus": "cross_validated"
      }
    ],
    "audio": [
      {
        "type": "standard_audiobook",
        "hours": 12.5,
        "source": "Synthetic audiobook listing",
        "verificationStatus": "cross_validated"
      },
      {
        "type": "dramatized_adaptation",
        "hours": 14.2,
        "source": "Synthetic production listing",
        "verificationStatus": "verified"
      }
    ]
  }
}
```

This example is illustrative only and is not a proposed change to any real catalog value. Existing fields should remain self-contained in the work record unless there is a clear reason to move them into `collections.json`.

### 4.1 Stable identity

- Existing work IDs are copied byte-for-byte and never regenerated.
- A work ID is never reused for a different work.
- A collection is not a work and must not create a duplicate reader-progress entry for a story already represented as a work.
- Adding or editing collection, measurement, or metadata information must not change saved progress identity.

### 4.2 Worlds and settings

Use a simple `worlds: []` string array on a work. It supports current browsing/filtering needs and permits multiple world associations.

The legacy `world` value may refer to a world, system, or broader setting. Preserve it exactly during migration. Map it to a `worlds` array only where the intended classification is clear and approved; otherwise retain it in an explicitly named legacy/unclassified field until resolved. Do not build universe/system/world tables now.

### 4.3 Typed relationships

Embed relationships on the source work:

```json
{
  "targetId": "work-example-002",
  "type": "required_prerequisite"
}
```

Allowed initial types:

| Type | Meaning | Blocks readiness? |
|---|---|---|
| `required_prerequisite` | Required groundwork for this work | Yes |
| `recommended_context` | Optional preparation that may improve context | No |
| `related_work` | Informational association; no implied reading order | No |
| `derived_from` | Explicit derivation/expansion relationship where supported | No |

Only `required_prerequisite` contributes to readiness. The other relationship types must never be treated as prerequisites.

Relationships are directed. A symmetric related-work association should be represented consistently in both directions, or by a documented canonical-pair convention; choose one approach in the validator and use it consistently. Reject self-references, missing targets, and duplicate same-type edges. Required-prerequisite relationships must be acyclic.

Do not automatically parse legacy crossover prose into relationships. Any such decomposition requires a separately reviewed mapping and must preserve the original legacy value during migration.

### 4.4 Collections and work containment

Use `collections.json` only for publications that contain multiple independently tracked works (for example, anthology/omnibus packaging). A synthetic record:

```json
{
  "id": "collection-example-001",
  "title": "Synthetic Collection",
  "workIds": ["work-example-001", "work-example-005"]
}
```

The collection has its own stable ID and contains references to work IDs. A work may appear in multiple collections. A collection does not itself become a reading-progress item unless a future product decision explicitly introduces a distinct reader-facing work for that purpose.

Keep collection metadata minimal. Do not create separate publication, publication-content, and edition tables unless acquisition, edition comparison, or another actual feature requires them. Edition-specific measurement notes can be recorded inline with the measurement.

### 4.5 Measurements

Measurements live with the work, with explicit types and units/basis. At minimum, the model must distinguish:

- Print page count (optionally with a short edition descriptor).
- Standard audiobook runtime.
- Dramatized audio-adaptation runtime.

Use arrays where a work may have multiple editions or audio productions. Do not combine standard audiobook and dramatized runtimes. Preserve production identity/edition notes when they explain which value is being reported. A missing value means unknown, not zero.

Keep `source` and `verificationStatus` lightweight and optional. Suitable status values should be limited and documented (for example, `unverified`, `verified`, `cross_validated`, `disputed`). This is editorial context, not a claim-management system. A source may be a concise citation/title or URL where appropriate. Git history and PR review remain the audit trail for changes.

The current `hours` and `length` fields must not be assigned a new measurement meaning merely from their names or formatting. Preserve them until their basis is reconciled with the #25 evidence. If a legacy value cannot yet be classified, retain it explicitly as legacy/unclassified rather than relabeling it as audiobook runtime or reading time.

### 4.6 Publication dates and ordering concepts

Keep these concepts separate:

- `publicationDate`: release/publication date of the work as currently represented.
- `publicationDatePrecision`: `year`, `month`, or `day`.
- `chronoOrder`: in-world chronology placement; ties are allowed and must remain ties.
- `browseOrder`: default UI ordering.
- `recommendationGroup` and `startingPathOrder`: editorial reading path/group and optional position.
- `series`: series membership/label, not automatically a series installment number.

Do not derive publication order from chronology or recommendation order. A null starting-path position remains null; do not coerce it to zero.

The current application treats missing `publicationDatePrecision` as day-level display precision. For behavior-preserving migration, an absent legacy precision may be represented as explicit `day` with a migration note that this is a legacy renderer default, not new source verification. Explicit month precision remains month. Year-only precision is supported for future audit decisions; do not fabricate a month or day.

### 4.7 Narrative roles and tags

Keep narrative roles and discovery tags as simple arrays/objects on the work until their scale or reuse makes a separate vocabulary file useful. A work may have multiple narrative roles or tags.

The existing `moods` values combine semantic dimensions. Preserve exact labels and assignments. Do not silently rename, deduplicate, or invent categories. If category is unknown, mark the classification as legacy/unclassified in the work record or leave the original representation intact pending review.

Series membership should likewise remain a simple label or small structured object on the work until a concrete need for a separate series registry appears.

## 5. Spoiler visibility

Spoiler visibility is a real product requirement and should be centralized even though the data remains embedded.

Attach visibility metadata only to fields/values that need gating. For example:

```json
{
  "keyCharacters": {
    "value": [],
    "visibility": {
      "type": "after_completion",
      "workId": "work-example-001"
    }
  }
}
```

This is a synthetic shape. The final visibility vocabulary must support at least:

- Always-safe metadata.
- Metadata unlocked after required groundwork.
- Metadata unlocked after completion of a specified work.

Use conservative defaults: absent or invalid visibility metadata must not expose potentially spoiler-sensitive content. Visibility and readiness are independent. The same `catalog.js` policy evaluator must be used by cards, table view, search, filters, navigation, quick shelf, accessibility text, and empty states.

The catalog is still bundled client-side; visibility rules reduce accidental spoilers but are not a confidentiality boundary.

## 6. Unified catalog access boundary

UI and domain modules should not import JSON files directly. Add `src/lib/catalog.js` as the single access layer.

Responsibilities:

- Load/index works and collections once.
- Resolve relationship targets and collection contents.
- Validate IDs, references, duplicate edges, supported relationship/measurement types, and required-prerequisite cycles.
- Calculate readiness using only `required_prerequisite`.
- Evaluate metadata visibility consistently.
- Expose work-oriented read models for existing UI components.
- Keep the JSON layout and reference resolution private to the catalog layer.

Illustrative API names:

```js
getCatalog()
getWork(workId)
getWorkRelationships(workId, { type })
getCollectionsForWork(workId)
getWorkMeasurements(workId, { type })
getWorkStatus(workId, completedWorkIds)
getVisibleMetadata(workId, completedWorkIds)
```

Names are illustrative; preserve existing helper contracts where practical. Initially, `catalog.js` may provide a compatibility projection shaped for existing UI consumers. That projection must not become a second editable source of truth.

`src/lib/progress.js`, filters, and UI components should consume the access layer rather than import or join raw JSON files independently. Progress continues storing the existing work IDs.

## 7. Complete legacy field migration map

Every one of the 20 current `books.json` fields is accounted for below. Preserve exact values and array order unless an explicitly documented, reversible mapping is approved.

| Current field | Right-sized destination | Migration rule |
|---|---|---|
| `id` | `works.id` | Copy exactly; this is the saved-progress identity. |
| `title` | `works.title` | Copy exact string. |
| `world` | `works.worlds` or `works.legacyWorld` | Use an array only when classification is clear; otherwise preserve exact legacy label unclassified. |
| `series` | `works.series` | Preserve exact label; do not infer installment number. |
| `era` | `works.era` | Preserve exact label; do not conflate with chronology order. |
| `format` | `works.format` | Preserve exact value; do not assume whether it describes work, publication, or edition until clarified. |
| `publicationDate` | `works.publicationDate` | Preserve exact date string; parse only with a reversible mapping. |
| `publicationDatePrecision` | `works.publicationDatePrecision` | Preserve explicit values. Missing values may become `day` only to preserve current renderer behavior, marked as legacy default. |
| `prereqs` | `works.relationships[]` | Convert every existing ID to `required_prerequisite`; preserve all 52 edges exactly. |
| `crossovers` | `works.crossovers` and/or reviewed typed relationships | Preserve exact legacy string; do not automatically parse prose into relationship edges. |
| `keyCharacters` | `works.keyCharacters` with conservative visibility metadata as approved | Preserve exact strings and order. Do not canonicalize entities or expose protected text. |
| `unlockHints` | `works.unlockHints` with visibility metadata | Preserve exact strings and order. Do not attach to a specific relationship unless unambiguous and reviewed. |
| `vibe` | `works.vibe` with visibility policy if needed | Preserve exact value; default conservatively until reviewed. |
| `moods` | `works.moods` or `works.tags` | Preserve all exact labels/assignments. Do not invent categories or silently rename. |
| `browseOrder` | `works.browseOrder` | Preserve numeric value; never derive from chronology. |
| `chronoOrder` | `works.chronoOrder` | Preserve numeric value and ties exactly. |
| `recommendationGroup` | `works.recommendationGroup` | Preserve exact group; not a prerequisite relationship. |
| `startingPathOrder` | `works.startingPathOrder` | Preserve numeric value or null exactly. |
| `hours` | `works.measurements` or explicit legacy field | Preserve exact numeric value until basis is verified; do not assume audiobook runtime. |
| `length` | `works.measurements` or explicit legacy field | Preserve exact string and its pairing with `hours`; do not infer its semantic type. |

### Unresolved mappings requiring maintainer review

1. Whether each legacy `world` label represents a world, system, or broader setting.
2. Whether `format` is work-level, publication-level, or edition-level.
3. The controlled meaning of `era`.
4. Which legacy `crossovers` can safely become typed relationships.
5. Which fields and individual values require spoiler visibility, and the exact unlock conditions.
6. How legacy `hours`/`length` values map to page counts, reading estimates, standard audio, or dramatized audio. Reconcile with #25 evidence before reclassifying.
7. Whether `moods` should remain as-is or be renamed to a broader tags field; no semantic changes during migration.
8. Whether series ordering has evidence independent of recommendation/browse ordering.

Ambiguity must be preserved, not guessed away.

## 8. Data-preservation contract

The structural migration must satisfy all of these requirements:

1. Exactly the same 35 baseline work IDs remain represented; no silent additions, drops, splits, or merges.
2. Every legacy field value is represented in the new structure or in an explicit reversible legacy-preservation field.
3. Array item count and order are preserved.
4. All 52 existing prerequisite edges are preserved exactly as `required_prerequisite` relationships.
5. No factual corrections from #25 are applied during the structural migration.
6. No editorial rewriting, canonicalization, deduplication, enrichment, or deletion occurs.
7. Unknown/ambiguous values remain explicitly unclassified.
8. Saved progress continues to reference the same work IDs in local storage and Supabase; no progress migration or Supabase schema change is needed solely for this catalog restructuring.
9. Comparison output is spoiler-neutral: record IDs, field paths, counts, and mismatch types only. Never print expected/actual catalog prose or protected values.
10. A passing equivalence check proves structural preservation only, not factual accuracy.

## 9. Migration and validation plan

### Phase A — Freeze the source

- Migrate from the latest approved `main` commit.
- Record the baseline commit SHA and `books.json` blob SHA.
- Keep the source snapshot immutable during transformation.

### Phase B — Deterministic transform

- Transform the frozen work array into `works.json` and, only where supported, `collections.json`.
- Preserve existing IDs, values, and array order.
- Use deterministic collection IDs from an approved mapping; do not derive identity from mutable titles or protected prose.
- Emit a field-level mapping ledger and fail rather than guess on ambiguous mappings.

### Phase C — Equivalence check

Add a reproducible command/test that verifies:

- Work ID set and count.
- Every legacy field/value via the documented inverse mapping.
- Array membership and order.
- Every prerequisite source/target pair.
- All relationship target IDs and collection work IDs resolve.
- Required-prerequisite graph validity (no self-reference, duplicate edge, missing target, or cycle).

Diagnostics report only work ID, field path, and mismatch category. The command must be deterministic and return a nonzero exit code for any mismatch. Record baseline and output hashes.

### Phase D — Application compatibility

- Add `catalog.js` and migrate imports incrementally.
- Preserve existing progress helper behavior and work IDs.
- Verify local-only operation and current Supabase progress shape.
- Verify readiness behavior using only required prerequisites.
- Test visibility consistently across every reader-facing surface.
- Run `npm test` and `npm run build`.

### Phase E — Cutover and rollback

- Keep the legacy source available in Git history and in the migration PR until equivalence is accepted.
- Prefer one coherent cutover PR with the new data and adapter together.
- Do not maintain two editable sources of truth.
- Document rollback to the pre-migration commit/PR. Stable work IDs mean rollback must not require rewriting saved progress.
- Do not delete the old source until equivalence, application behavior, and maintainer review are complete.

## 10. Sequencing and downstream issues

1. Approve this right-sized model (#30).
2. Update #31 to implement focused structural/reference validation for embedded relationships, measurements, collections, and visibility metadata—not a generic relational schema engine.
3. Implement the data-preserving transform, `works.json`, optional `collections.json`, and `catalog.js` in a focused migration PR/issue.
4. Verify equivalence and application behavior.
5. Resume #25 against the migrated structure, reuse existing evidence where valid, and apply only separately approved factual corrections.

The typed relationship and spoiler-visibility work remains valuable. Its implementation should be proportionate to the current app and dataset. Do not create separate tables/files for every concept unless a real feature or scale requirement justifies doing so.

## 11. Maintainer decisions requested

1. Approve the two-data-file-plus-one-access-layer direction (`works.json`, optional `collections.json`, `catalog.js`).
2. Approve embedded typed relationships and the four initial relationship types; only `required_prerequisite` blocks readiness.
3. Approve simple world arrays, with ambiguous legacy labels preserved until classified.
4. Approve embedded typed measurements that distinguish page counts, standard audiobook runtimes, and dramatized adaptation runtimes.
5. Approve lightweight inline source/verification notes instead of claim-level provenance infrastructure.
6. Approve conservative, centralized spoiler visibility policies on the metadata that needs gating.
7. Confirm the treatment of missing legacy date precision as explicit day precision solely for renderer compatibility, with that provenance noted.
8. Confirm the unresolved field mappings above before the migration implementation begins.

## 12. Status

- [x] Required agent guidance and relevant audit/issue context reviewed.
- [x] Frozen `main` baseline and spoiler-neutral structural inventory recorded.
- [x] Current catalog consumers and saved-progress ID boundary inspected.
- [x] All 20 legacy fields mapped or explicitly marked unresolved.
- [x] Initial normalized multi-file design reviewed and reconsidered against catalog scale.
- [x] Revised right-sized design documented in this proposal.
- [x] Focused validator work (#31).
- [x] Data-preserving migration and equivalence verification.
- [x] Resume #25 against the accepted canonical structure (factual review remains a separate workstream).

This document records the design decisions that preceded implementation. The canonical catalog and access layer are implemented; the legacy baseline and migration-only tooling have been retired after acceptance. Factual verification and spoiler classification remain separate downstream work.


## 8. Typed measurement activation — 2026-12-11

The active canonical `works.json` catalog now represents print pagination and audio duration independently under `measurements.pages` and `measurements.audio`. The former combined `length` display string and untyped numeric `hours` field have been removed from active work records; they are not fallback sources.

- Page entries retain their edition, source, evidence reference, confidence, source type, audit date, and whether the value is a complete edition extent or a contained anthology section.
- Audio entries retain an explicit `standard_audiobook` or `dramatized_adaptation` type, runtime in decimal hours, recording basis, source, and provenance.
- A contained-section measurement is explicitly labeled as such in reader-facing display. It is not represented as a standalone edition or as a collection's total length.
- Only supported, reviewed measurements are populated. Missing or unresolved claims remain absent; the grouped two-story record remains unmeasured pending its identity/progress disposition.
- Reader preference controls only presentation. It is stored locally and does not enter progress synchronization.

This activation consumes the spoiler-neutral #108 evidence handoff; it does not repeat research or alter stable work IDs, prerequisite edges, or reading progress.


## 9. Subsequent decision — canonical browse categories (Issue #145)

The original migration design above records the earlier decision to preserve mood labels unchanged during structural migration. That decision was superseded for the mood field by the maintainer-approved implementation in [Issue #145](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/145).

The current catalog uses `browseCategories` as its canonical field. Existing granular labels are normalized using the established seven-category mapping, with duplicate categories removed per work. The only allowed values are:

- Adventure & Action
- Mystery & Intrigue
- Dark & Intense
- Magic & Worldbuilding
- Light & Heartwarming
- Character-Driven
- Short Reads

The legacy labels `Standalone`, `Stormlight Mainline`, `Origin Story`, and `Sci-Fi / Space Age` were not mapped because they are not mood/browse-category values; they were removed from this field rather than promoted into new categories. Other metadata fields were not changed by this migration.

Browse categories are spoiler-safe and always visible on every work, independent of reading progress, prerequisites, or completion. They are available to card/table presentation, search, and category filtering for all works.


## 10. Maintainer-approved catalog field cleanup — 2026-12-12

Issue [#154](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/154) records the subsequent maintainer-approved simplification of the active catalog. This section supersedes the historical field inventory and recommendation-order descriptions above where they conflict with the current schema; the preceding sections remain a record of the original migration design, not the current field contract.

- Removed from active work records: `vibe`, `era`, `format`, `recommendationGroup`, and `startingPathOrder`.
- Retained: identity/title, series and legacy-world labels, publication date and precision, browse order/categories, and in-world chronology.
- Retained with their existing spoiler-aware access rules: teaser, Why wait? option IDs, main-character metadata, and typed relationships.
- Retained structured page/audio measurements and their evidence/provenance metadata.
- Relocated free-text measurement notes from active measurement entries to the internal audit record `docs/audits/2026-12-12-measurement-notes-relocation.md`.
- Removed the Suggested Starting Path sort option. The separate curated Start Here guide remains explicit and independent of catalog ordering fields.

This cleanup does not change work IDs, progress storage, prerequisite edges, chronology values, browse order, browse categories, publication dates, or measurement claims.
