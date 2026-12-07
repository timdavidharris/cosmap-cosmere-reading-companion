# Relational JSON Catalog Model and Data-Preserving Migration Design

**Issue:** [#30 — Design relational JSON catalog model and data-preserving migration plan](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/30)  
**Status:** Proposed design; maintainer approval required before implementation  
**Baseline branch:** `main`  
**Baseline commit:** `379ec9914e818d82b79607ad8f4622e9601c71de`  
**Baseline catalog blob SHA:** `f257c94fa4e370ecbb1740da015fa4a152d9822c`  
**Baseline source:** `src/data/books.json` (35 records; 20 top-level fields)  
**Scope:** Spoiler-neutral structural design. No catalog prose or protected lore is reproduced.

## 1. Purpose and constraints

This document proposes a normalized, relational-style JSON catalog that remains compatible with the existing vanilla JavaScript ES-module/Vite application. It is a design contract proposal, not an implementation authorization.

The migration must reorganize the current catalog without correcting, enriching, normalizing, or editorially reinterpreting its content. The current `main` snapshot is the migration source of truth. Structural equivalence and factual verification are separate activities.

Non-negotiable constraints:

- Preserve every current work record and its exact stable `id`; these IDs remain the keys used by local and cloud reader progress.
- Preserve every existing value, including provisional, disputed, unverified, editorial, and protected values.
- Preserve every existing prerequisite edge exactly during the structural migration.
- Never infer a relationship, canonical entity, publication, chronology, edition, or measurement type merely because a field name suggests one.
- Keep protected text out of design examples, diagnostics, tests, and ordinary GitHub discussion.
- Keep the current browser-only architecture, local-first progress, and optional Supabase sync.
- Do not introduce a database, frontend framework, or generic data platform.

## 2. Current baseline inventory

The inventory below was taken from `src/data/books.json` on the baseline commit above. It is intentionally limited to structure and counts.

| Structural measure | Baseline |
|---|---:|
| Work-like records | 35 |
| Distinct top-level fields | 20 |
| Records with a stable string ID | 35 |
| Duplicate IDs | 0 |
| Prerequisite edges | 52 |
| Missing prerequisite targets | 0 |
| Self-referencing prerequisite edges | 0 |
| Duplicate prerequisite edges | 0 |
| `keyCharacters` array items | 154 |
| `moods` array items | 83 |
| `unlockHints` array items | 92 |
| `publicationDatePrecision` present | 5 records |
| `publicationDatePrecision` absent | 30 records |
| `startingPathOrder` numeric | 7 records |
| `startingPathOrder` null | 28 records |

All 35 records contain 19 common fields. `publicationDatePrecision` is the only optional current field. Structural type inspection found no mismatches across the current fields. These checks do not establish factual correctness.

### Current field inventory

`browseOrder`, `chronoOrder`, `crossovers`, `era`, `format`, `hours`, `id`, `keyCharacters`, `length`, `moods`, `prereqs`, `publicationDate`, `publicationDatePrecision`, `recommendationGroup`, `series`, `startingPathOrder`, `title`, `unlockHints`, `vibe`, `world`.

## 3. Proposed normalized file domains

Each file is a JSON array of records. IDs are primary keys within their entity type; references store IDs, never copied display labels. File names and boundaries are proposed and may be adjusted during maintainer review, but domain ownership and semantics should remain explicit.

| File | Record responsibility |
|---|---|
| `works.json` | Stable reader-facing work identity and title; one record per work |
| `universes.json` | Top-level fictional universe identity |
| `systems.json` | Star-system identity and its `universeId` |
| `worlds.json` | World/planet identity and its `systemId`, where known |
| `work-worlds.json` | Many-to-many membership between works and worlds, with a role only where supported |
| `series.json` | Series identity |
| `work-series.json` | Work-to-series membership and explicit installment/order metadata where supported |
| `publications.json` | A publication or collection that readers can obtain; not necessarily a journey stop |
| `publication-contents.json` | Many-to-many publication-to-work containment, with sequence/part metadata only where supported |
| `publication-events.json` | Dated publication events for works or publications, with event type and date precision |
| `editions.json` | Optional edition/manifestation identity when edition-specific measurements or acquisition behavior require it |
| `audio-productions.json` | Identified audio recording/adaptation production, distinct from the work and print edition |
| `work-measurements.json` | Typed, sourced measurements associated with a work and, when relevant, an edition or production |
| `work-relationships.json` | Explicit typed directed relationships between works |
| `narrative-roles.json` | Controlled narrative-role vocabulary |
| `work-narrative-roles.json` | Many-to-many work-to-role assignments |
| `tags.json` | Controlled discovery-tag vocabulary with a category |
| `work-tags.json` | Many-to-many work-to-tag assignments |
| `work-metadata.json` | Editorial/display metadata that does not belong in the stable work identity |
| `claims.json` | Individual factual, inferred, or editorial assertions that need provenance/review |
| `sources.json` | Source identity and bibliographic/reference metadata used by claims |

This is a proposed minimum set of domain boundaries, not a requirement to create every file in the first implementation commit. A file may be omitted until it has records to hold, provided the model's semantics and migration mapping are not lost. Do not create empty abstractions solely for theoretical completeness.

### Core entity examples (synthetic only)

```json
{
  "id": "work-example-001",
  "title": "Synthetic Work"
}
```

```json
{
  "id": "relationship-example-001",
  "fromWorkId": "work-example-001",
  "toWorkId": "work-example-002",
  "type": "required_prerequisite"
}
```

```json
{
  "id": "publication-example-001",
  "title": "Synthetic Collection"
}
```

```json
{
  "id": "containment-example-001",
  "publicationId": "publication-example-001",
  "workId": "work-example-001"
}
```

Examples are illustrative only; they do not assert real catalog records or relationships.

## 4. Domain semantics and relationships

### 4.1 Work identity and reader progress

A work is the stable reader-facing journey item. Its ID is the existing catalog ID, unchanged byte-for-byte. A work is not an edition, recording, or publication container.

- `works.id` is immutable once referenced by saved progress.
- `works.title` is the canonical display title for the journey entry.
- Local storage and Supabase continue to store arrays of work IDs.
- A publication, edition, or recording may be added, changed, or retired without changing a work ID.
- Never recycle a retired work ID for a different work.

**Cardinality:** one work may have zero or many publications, editions, audio productions, measurements, roles, tags, claims, and relationships. A publication may contain one or many works.

### 4.2 Universe, system, and world membership

Use separate `universes`, `systems`, and `worlds` entities. A system references its universe; a world references its system when known. A work may be associated with multiple worlds through `work-worlds`.

The current `world` string does not by itself prove whether the value denotes a planet, a star system, or a broader setting. Preserve the exact legacy label and leave its entity classification unresolved until a spoiler-safe, maintainer-reviewed mapping is available. Do not manufacture a world or system entity from an ambiguous label.

**Cardinality:** one universe to many systems; one system to many worlds; many works to many worlds. Optional/unknown membership must be represented explicitly rather than guessed.

### 4.3 Publications and containment

A publication is an obtainable published container or standalone release; it is not automatically a work or a reading-journey stop. `publication-contents` records which works a publication contains.

- A work may be available as a standalone publication and also occur in one or more collections.
- A collection may contain multiple works.
- A work remains one progress-tracked journey entry regardless of how many publications contain it.
- A publication's contents and order must be evidence-backed; do not infer them from a title or shared external identifier.
- Keep detailed edition/manifestation modeling optional until a demonstrated need requires it.

**Cardinality:** many-to-many between publications and works through `publication-contents`. An edition belongs to one publication; a publication may have multiple editions.

### 4.4 Publication events and date precision

A publication event is a dated assertion about a work or publication. It is distinct from chronology and recommendation order.

Proposed date representation:

```json
{
  "id": "event-example-001",
  "subjectType": "work",
  "subjectId": "work-example-001",
  "eventType": "first_general_public_release",
  "date": { "year": 2020, "month": 4, "day": 12 },
  "precision": "day",
  "claimId": "claim-example-001"
}
```

Allowed precision values: `year`, `month`, and `day`. Store only the components supported by the evidence. Do not encode an unknown month/day as a verified January 1 date. A date ending in day 01 is not evidence of month precision by itself.

The existing application treats a missing `publicationDatePrecision` as day-level display precision. To preserve current behavior, the migration mapping may make that default explicit as `day`, while retaining a migration note that it was derived from the legacy renderer default rather than independently re-verified evidence. The five explicitly month-precision records retain `month`. Any future year-only audit decisions are represented as `year` without a fabricated month/day.

The event type must identify what date is being asserted (for example, first general public release, a particular volume's release, or a later edition release). Do not equate publication date with in-world chronology.

### 4.5 Measurements, editions, and audio productions

Do not use one ambiguous `hours` field as a universal length measure. Measurements are typed and carry their unit, basis, and provenance.

The model must be capable of representing at least:

- Page count associated with a specific print edition/format when the evidence is edition-specific.
- Standard audiobook runtime associated with an identified complete narrated recording.
- Dramatized audio-adaptation runtime associated with an identified complete adapted production.
- Other duration/length estimates only when their semantic type and basis are explicit.

Standard audiobook and dramatized audio-adaptation runtimes are distinct measurement types. A work may have either, both, or neither. Preserve recording/production identity, completeness, source, confidence, and the project's runtime convention (including the approved postscript handling for standard audiobooks). Do not combine multiple volumes into a complete runtime unless the production evidence supports that completeness.

A measurement should identify `workId`, `measurementType`, `value`, `unit`, optional `editionId` or `audioProductionId`, and `claimId`. If a measurement's basis is not known, retain it as a legacy/unclassified measurement until reviewed; do not label it page count, reading time, or audiobook runtime based on arithmetic or display formatting alone.

### 4.6 Typed work relationships

Store explicit edges in `work-relationships.json`. Proposed relationship types:

| Type | Semantics | Affects readiness? |
|---|---|---|
| `required_prerequisite` | Required groundwork; the only relationship type that blocks readiness | Yes |
| `recommended_context` | Optional preparation that may improve context | No |
| `related_work` | Informational association; implies no reading order | No |
| `derived_from` | Work-level derivation/expansion relationship where evidence supports it | No |

Each edge has a stable relationship ID, `fromWorkId`, `toWorkId`, `type`, and optional safe explanation, visibility policy, priority, and `claimId`. Do not require prose when a relationship can be represented safely without it.

Relationships are directed. For a symmetric informational association, either define a canonical pair rule (store one edge with deterministic ID/order) or store both directions consistently; choose one rule in the validator and document it. Never silently duplicate edges. Self-references and missing targets are invalid. Duplicate edges with the same source, target, and type are invalid. Required-prerequisite edges must be acyclic. Non-prerequisite relationship types must never enter readiness calculation.

### 4.7 Narrative roles, series, chronology, and recommendation paths

These concepts must remain independent:

- **Narrative role:** a multi-valued controlled classification of a work's narrative function. A work may have multiple roles. A role does not create a reading dependency; standalone status can coexist with series membership or a planned continuation.
- **Series membership:** an explicit work-to-series association. Store installment/order only when supported; do not infer it from a title or recommendation sequence.
- **Chronology:** an in-world placement/order, separate from publication order. Ties are valid and must have deterministic secondary ordering (for example, stable work ID) without pretending tied events have a strict relative order.
- **Recommendation path:** an editorial path/group with explicit membership and position. It is not a canonical reading order and does not affect readiness.
- **Browse order:** a stable UI default order, independent of all the above.
- **Publication order:** derived from publication events, not copied from chronology or recommendation order.

The current recommendation group and starting-path position should migrate together as one membership. A null position means no explicit position; it must not be converted to zero.

### 4.8 Tags and editorial metadata

Discovery tags are controlled values with explicit categories. The current `moods` vocabulary mixes several semantic dimensions; preserve each legacy assignment but do not automatically assign a category or silently rename a tag. Use an explicit legacy/unclassified category until reviewed.

Editorial fields such as descriptive copy and hints belong outside the core work identity. Each field or relationship that can be gated needs its own visibility policy. Do not assume a field is safe merely because it is currently displayed for locked records.

### 4.9 Spoiler visibility

Readiness and metadata visibility are independent policy decisions.

Use a conservative-by-default policy with a controlled threshold vocabulary tied to reader progress. The precise vocabulary and evaluation semantics should be finalized with the validator design, but must support at least always-safe metadata, metadata available after specified groundwork, and metadata available only after completion of a specified work. An absent or invalid policy must resolve to the most restrictive safe behavior.

Visibility can attach to a metadata value or relationship explanation, not just the work. Cards, table view, search, filters, navigation, quick shelf, accessibility text, and empty states must use one shared policy evaluator.

The catalog remains bundled in the browser. This is an accidental-disclosure safeguard, not a confidentiality boundary; server-mediated data delivery is outside this design.

### 4.10 Claim-level provenance

Evidence and editorial status belong to the individual claim, not just the work. A claim should identify its subject, predicate/field, asserted value or relationship, evidence type, confidence, review status, and verification date. Source records identify URLs and source metadata; claims reference one or more sources.

Minimum controlled dimensions:

- Evidence type: `explicit`, `inferred`, `editorial`.
- Confidence: a small documented scale (proposed `high`, `medium`, `low`, `unknown`).
- Review status: `verified`, `partially_verified`, `needs_review`, `disputed`, `unverified`.
- Verification date: ISO calendar date, separate from the source's publication date.

Confidence is not the same as official/canonical status. Editorial recommendations are valid claims but must remain distinguishable from factual claims. Provenance is internal editorial metadata by default and must not leak into reader-facing output.

## 5. Stable IDs, references, cardinality, and lifecycle rules

### ID conventions

- Preserve every existing work ID exactly.
- New IDs are stable, opaque, lowercase identifiers with a type prefix (for example, `pub_`, `sys_`, `world_`, `rel_`, `claim_`). Do not derive IDs from mutable titles or protected text.
- IDs are unique within their entity type; globally unique IDs are preferable where they simplify diagnostics.
- Once referenced by another record or saved progress, an ID is never reused.
- Keep human-readable labels in a separate field from identifiers.

### Reference rules

- Every foreign-key-like reference must resolve to exactly one record of the declared type.
- Required references are non-null; optional/unknown references are explicitly omitted or null according to the schema contract, not represented by empty strings or fake entities.
- Join records have their own stable IDs only when they carry metadata or need durable references; otherwise a deterministic composite key may be used.
- Validate uniqueness, missing references, invalid target types, duplicate edges, and self-references.
- Do not cascade-delete works, publications, systems, worlds, or claims that are referenced. Reject deletion until references are deliberately reassigned or retired.
- Retire/mark records rather than reusing IDs. Deleting a join edge is an explicit relationship change and must be reviewable.
- Updating a display label does not change identity or foreign keys.

### Cardinality summary

| Relationship | Cardinality |
|---|---|
| Universe → systems | 1-to-many |
| System → worlds | 1-to-many; world system may be unknown |
| Works ↔ worlds | Many-to-many |
| Works ↔ series | Many-to-many |
| Publications ↔ works | Many-to-many |
| Publication → editions | 1-to-many |
| Work → publication events | 1-to-many |
| Work → measurements | 1-to-many |
| Audio production → runtime measurements | 1-to-many or one canonical runtime per production |
| Works ↔ works | Many-to-many directed typed edges |
| Works ↔ narrative roles | Many-to-many |
| Works ↔ tags | Many-to-many |
| Claim → sources | Many-to-many |
| Work/field/relationship → claims | One-to-many assertions over time |

## 6. Complete legacy field migration map

Every field in the 20-field baseline is accounted for below. "Preserve as legacy" means retain the exact original value and meaning in the migration output, without asserting a semantic classification that the current data does not establish. Ambiguous dispositions require maintainer review before implementation.

| Current field | Proposed destination | Migration rule / open point |
|---|---|---|
| `id` | `works.id` | Copy exactly; never regenerate. This is the reader-progress identity. |
| `title` | `works.title` | Copy exact string; do not editorially revise. |
| `world` | `work-worlds` plus `worlds`/ `systems` only after classification | Preserve exact legacy label. Its entity level is ambiguous; do not guess planet vs system vs broader setting. Retain unresolved mapping if not approved. |
| `series` | `series` + `work-series` | Create/reuse a series identity only by exact-label matching; preserve the original label. Do not infer installment number. |
| `era` | Chronology metadata / legacy classification | Preserve exact label as an unclassified chronology-era value until its semantics and controlled vocabulary are approved. Do not equate it with chronology order. |
| `format` | Work-format or publication-format metadata (unresolved) | Preserve exact string in a legacy format field. Determine whether it describes the work, the primary publication, or another presentation before promoting it to a controlled type. |
| `publicationDate` | `publication-events.date` | Parse the exact ISO date into date components while preserving the original string in migration provenance. Do not invent precision. |
| `publicationDatePrecision` | `publication-events.precision` | Preserve explicit `month`; where absent, use explicit `day` only to preserve the current renderer's day-level behavior and mark it as a legacy default, not fresh verification. Future year precision is supported. |
| `prereqs` | `work-relationships` with type `required_prerequisite` | Convert each existing ID to one directed edge. Preserve all 52 edges exactly; do not add/remove/reclassify edges in the structural migration. |
| `crossovers` | Protected legacy connection metadata; possible future typed relationships | Preserve exact string as-is. Do not parse prose into relationship edges or entity references automatically. Classification and any decomposition require reviewed evidence. |
| `keyCharacters` | Protected work-entity mentions / legacy metadata | Preserve array order and every exact string. Canonical entity IDs and visibility thresholds are unresolved; do not deduplicate or infer identity. |
| `unlockHints` | Editorial metadata / relationship explanations with visibility policy | Preserve array order and exact strings. Do not attach a hint to a specific edge unless the mapping is unambiguous and approved. |
| `vibe` | Work editorial description metadata | Preserve exact string; retain conservative visibility until reviewed. |
| `moods` | `tags` + `work-tags` | Preserve all assignments and exact labels. Current vocabulary mixes semantic categories; initially classify as legacy/unclassified rather than inventing categories. |
| `browseOrder` | `works.browseOrder` or explicit browse-order index | Preserve numeric values exactly. This is UI browse order, not chronology or publication order. |
| `chronoOrder` | Chronology placement/order | Preserve numeric rank and all ties exactly. Do not infer finer chronology or convert ties into a strict sequence. |
| `recommendationGroup` | `recommendation-paths` + membership | Preserve exact group label; create membership without treating it as a required relationship. |
| `startingPathOrder` | Recommendation-path membership position | Preserve numeric value or null exactly. Null remains no explicit position; never coerce to zero. |
| `hours` | Legacy/unclassified measurement value | Preserve exact numeric value and source field. Do not assume audiobook runtime or reading time until reconciled with #25 evidence and the approved measurement type. |
| `length` | Legacy/unclassified measurement display | Preserve exact string and pair it with the corresponding legacy `hours` value. Do not infer measurement type from formatting or arithmetic consistency. |

### Fields requiring explicit review before final schema lock

The following are intentionally unresolved rather than silently guessed:

1. Whether `world` denotes a world, system, or broader setting in every record.
2. Whether `format` describes a work-level medium or a specific publication/edition.
3. The exact semantics and controlled vocabulary for `era`.
4. How much of `crossovers` can safely and reliably become typed work relationships.
5. How `keyCharacters` values map to canonical entity identities and granular visibility.
6. Whether `unlockHints` belong to the work, a particular prerequisite edge, or both.
7. How current `hours`/`length` values map to reading estimates, standard audio, or another duration type. The legacy values must remain intact until the #25 evidence review resolves the basis.
8. The controlled taxonomy for current `moods` assignments.
9. Whether series order is represented in the current series label or requires separate reviewed evidence; never infer it from recommendation or browse order.

## 7. Data-preservation contract

The migration implementation must meet all of the following:

1. **Record preservation:** exactly the same 35 baseline work IDs remain represented as works; no work is silently added, dropped, split, or merged.
2. **Value preservation:** every current field value is represented in the normalized output or in an explicit, reversible legacy-preservation record. Arrays retain item count and order unless the target representation stores order explicitly and equivalently.
3. **Relationship preservation:** all 52 prerequisite edges are preserved exactly as `required_prerequisite` edges; any other relationship conversion requires a separately approved, deterministic mapping.
4. **No factual correction:** do not apply publication-date, page-count, duration, relationship, or other source-audit corrections during structural migration.
5. **No editorial reinterpretation:** do not rewrite, normalize, deduplicate, canonicalize, enrich, or discard text or tags.
6. **Reversibility:** every split, derived, or restructured field has a documented inverse mapping to the original field/value. If reversibility cannot be demonstrated, retain the original payload alongside the normalized representation until resolved.
7. **Unknowns remain unknown:** unresolved values stay explicitly unclassified; absence is not evidence of a negative fact.
8. **Progress compatibility:** existing completed, reading, and up-next IDs continue to reference the same `works.id` values in local storage and Supabase.
9. **Spoiler-safe tooling:** comparison output contains record IDs, field paths, counts, and mismatch types only—never catalog prose or protected values.
10. **Separate verification:** a passing equivalence check proves structural preservation only. It does not prove that the preserved data is factually correct.

## 8. Unified catalog access boundary

The UI and domain logic should not import individual normalized JSON files. Introduce one pure catalog module (for example, `src/lib/catalog.js`) that loads the normalized tables and exposes a stable application-facing interface.

Proposed responsibilities:

- Load/index works and referenced entities once.
- Resolve IDs and relationships through maps, not repeated array scans.
- Validate or expose validation results without printing protected values.
- Provide work-level read models for the existing UI.
- Provide typed relationship queries, publication/containment queries, and metadata visibility inputs.
- Keep storage layout and join-table details private to the catalog layer.

Proposed interface (names illustrative):

```js
getCatalog()
getWork(workId)
getWorkRelationships(workId, { type })
getWorkPublications(workId)
getWorkMeasurements(workId, { type })
getWorkStatus(workId, completedWorkIds)
```

Initially, the adapter may expose a compatibility projection shaped for existing renderers while the UI is migrated incrementally. That projection must not become a second source of truth. Readiness must eventually use only typed `required_prerequisite` relationships; recommendation, chronology, and visibility decisions remain separate policies.

`src/lib/progress.js` should consume the catalog boundary rather than import `books.json`. UI modules should consume read models/policy results, not know JSON file paths or reconstruct joins.

## 9. Migration and verification plan

### Phase A — Freeze and identify the source

- Use the latest approved `main` commit as the migration baseline.
- Record the baseline commit SHA and source file hash in the migration report.
- Never migrate from a stale audit or feature branch.
- Keep the baseline file immutable during the migration branch.

### Phase B — Build a deterministic transform

- Write a one-way transform from the frozen legacy array to normalized JSON files.
- Preserve original values and array ordering.
- Generate stable new IDs deterministically from entity type plus an immutable source key or approved mapping table; never derive identity from mutable prose.
- Emit an explicit mapping ledger for every legacy record and field.
- Fail on ambiguous mappings rather than guessing.

### Phase C — Compare before and after

Provide a reproducible command/test that compares:

- Work ID set and count.
- Every legacy field/value after applying the documented inverse mapping.
- Array membership and order.
- Every prerequisite edge as a sorted source/target pair.
- All newly created reference targets and join-table constraints.
- Publication/edition/measurement data added only where supported by explicit migration mapping.

The comparison must be spoiler-neutral. A failure reports only work ID, field path, and mismatch category (for example, missing value, changed scalar, changed array length/order, missing edge, or unresolved reference). It must not print expected/actual catalog values.

The comparator should support deterministic output and a nonzero exit code on any mismatch. Record the source baseline SHA and normalized output hash so the result can be reproduced.

### Phase D — Validate application compatibility

- Add a catalog adapter while preserving existing public helper contracts where practical.
- Preserve progress normalization and saved IDs.
- Test local-only operation and existing Supabase progress shape without requiring a Supabase schema change.
- Verify readiness results for all possible completed-ID subsets represented by the current prerequisite graph or use a graph-equivalence proof plus focused behavior tests.
- Run the complete `npm test` and `npm run build` checks.
- Inspect card, table, search, filter, and navigation behavior for regressions without printing protected values.

### Phase E — Cut over and retain rollback

- Keep the legacy source file available in Git history and in the migration PR until equivalence is accepted.
- Prefer a single cutover commit/PR where the normalized data and adapter land together; avoid a long-lived dual-write arrangement.
- Retain a documented rollback path to the prior `main` commit/PR revert.
- Do not delete the legacy source until equivalence, app behavior, and maintainer review are complete.
- Do not resume #25 deep source verification until the normalized migration is validated and accepted.

## 10. Compatibility, rollback, and sequencing

### Saved progress

Progress stores only stable work IDs, not publication or edition IDs. Keeping all work IDs unchanged means the current local storage and Supabase row shapes can remain unchanged for the catalog migration. No progress-data rewrite or Supabase schema migration is required solely because catalog files are normalized.

If the adapter changes the progress-facing contract, provide a compatibility layer and tests before removing the old API. Existing deliberate out-of-order completion behavior must remain supported.

### Runtime cutover

The current app should continue to receive a work-oriented catalog through the adapter. Physical JSON file layout is an internal implementation detail. Avoid importing both old and new sources in unrelated modules, and do not maintain two editable catalog sources.

### Rollback

The migration PR must identify the baseline commit and preserve the pre-migration catalog. A revert must restore the old import path and data as one coherent unit. Because progress IDs remain unchanged, reverting the catalog structure must not require rewriting saved progress.

### Sequencing

1. Approve this model and preservation contract (#30).
2. Implement the schema/validator and baseline structural checks (#31).
3. Scope and implement the data-preserving transform, normalized files, adapter, and regression coverage in a dedicated migration issue/PR (update or create a focused issue after this design is approved).
4. Verify equivalence and application behavior.
5. Resume #25 against the normalized domains, reuse existing evidence where valid, and apply only separately approved corrections.
6. Update downstream issue dependencies and field ownership to match the final approved model.

No implementation or catalog migration should begin before maintainer approval of this design. Every implementation branch starts from the latest `main`; no PR is merged without explicit maintainer approval.

## 11. Downstream issue impact

| Issue | Dependency / scope consequence |
|---|---|
| #31 — schema and validator | Blocked on #30 approval. Validator should enforce the approved entity/reference/precision/measurement/provenance contract and compare legacy baseline structure. |
| #32 — required-prerequisite migration | Depends on the approved relationship edge shape and #31. Preserve all existing edges before any separately approved semantic correction. |
| #33 — recommended-context and related-work relationships | Depends on the common typed relationship contract and #31; neither type affects readiness. |
| #34 — spoiler metadata visibility | Depends on the approved visibility vocabulary and metadata ownership; readiness remains independent. |
| #35 — publications and work containment | Depends on publication/work/containment entities; real contents require reviewed #25 evidence. |
| #36 — provenance and audited corrections | Depends on claim/provenance contract and #25 maintainer-reviewed findings. |
| #37 — local progress persistence | Catalog normalization alone does not require a storage change because work IDs remain stable. Keep this issue independent unless a separately approved progress-shape change emerges. |
| #38 — UI/data-safety regression coverage | Coordinate with #34's visibility policy; the focused HTML escaping fix can remain independently scoped. |
| #25 — source validation | Remains paused until migration equivalence and app compatibility are accepted; then resume against normalized data. |

Issue numbers in this table reflect the current follow-up queue and should be checked against GitHub before dependency edits. This design does not modify those issues.

## 12. Open questions for maintainer approval

1. Approve the proposed entity/file boundaries, including the intentionally minimal publication and optional edition/recording layers.
2. Approve preserving ambiguous current labels in explicit legacy/unclassified records rather than forcing them into a world/system/format taxonomy.
3. Approve representing legacy `hours` and `length` as unclassified paired measurement data until #25 resolves their basis.
4. Approve the proposed typed relationship set and directed-edge rules, including a deterministic policy for symmetric related-work associations.
5. Approve the proposed narrative-role, tag-category, visibility, confidence, and review-status vocabularies (or request changes before #31 is implemented).
6. Approve explicit day precision for records where the legacy field is absent solely to preserve current renderer behavior, marked as a legacy default rather than a fresh source verification.
7. Confirm whether a separate focused migration implementation issue should be created/updated before #31 begins or after the validator contract is finalized.

## 13. Review and validation status

- [x] Active issue and relevant audit findings reviewed.
- [x] Required agent guidance reviewed.
- [x] Latest `main` baseline and structural catalog inventory recorded.
- [x] Existing catalog consumers and progress-ID persistence boundary inspected.
- [x] Field-level disposition provided for all 20 current fields.
- [x] Spoiler-neutral examples and diagnostics specified.
- [ ] Maintainer approval of target model and open questions.
- [ ] Schema/validator implementation (#31).
- [ ] Data-preserving migration and equivalence verification.
- [ ] Resume issue #25 after migration acceptance.

This document is a proposed design only. No catalog, runtime, test, or reader-facing behavior changes are included.
