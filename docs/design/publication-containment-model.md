# Publication and work-containment model

**Issue:** #35  
**Status:** Implementation contract  
**Scope:** A compact publication index that preserves stable work identity and supports explicit containment, acquisition metadata, and publication-associated measurements.

## Concepts

- A **work** remains the stable reader-facing and progress-tracked narrative identity in `src/data/works.json`.
- A **publication** is an identifiable published item in `src/data/publications.json`. It may represent a standalone publication of one work or a collection containing multiple works.
- A **collection publication** describes packaging only. It does not create a new work or progress identity, and it does not determine narrative standalone/series classification. Work classification remains independent and follows the reviewed #109 taxonomy.
- **Format** describes publication form (for example, paperback, ebook, or audiobook).
- **Access media** describes delivery medium (`physical` or `digital`). It is not a claim of current retailer, library, or other availability.
- A **measurement** is tied to both a publication and the particular work within it. This supports clearly labeled section-level measurements without assigning a collection's whole-publication length to every contained work.

## Review-aware record contract

Every reader-disclosable publication claim must use the repository's existing claim-review envelope. The publication record has a stable structural `id`; its `title`, `kind`, `formats`, `accessMedia`, each `workIds` membership edge, and each measurement are individually reviewed claims. Each claim requires current factual verification, spoiler approval, and an explicit visibility requirement under the canonical #48 policy. Missing, stale, malformed, or ineligible claims fail closed.

Illustrative shape (all values are synthetic):

```json
{
  "id": "publication-example-001",
  "title": { "value": "Synthetic Collection", "context": null, "review": {} },
  "kind": { "value": "collection", "context": null, "review": {} },
  "formats": { "value": ["paperback", "ebook"], "context": null, "review": {} },
  "accessMedia": { "value": ["physical", "digital"], "context": null, "review": {} },
  "workIds": [
    { "value": "work-example-001", "context": null, "review": {} },
    { "value": "work-example-002", "context": null, "review": {} }
  ],
  "measurements": [
    {
      "value": {
        "workId": "work-example-001",
        "type": "print_pages",
        "value": 42,
        "unit": "pages",
        "basis": "section",
        "basisLabel": "Synthetic section"
      },
      "context": null,
      "review": {}
    }
  ]
}
```

The empty review objects above are placeholders, not valid approval. Runtime normalization may add default-deny envelopes to legacy/raw shapes, but must never confer eligibility. A publication must not become reader-visible merely because one sibling claim is approved: each displayed value and its containment edge must independently pass the central eligibility and visibility checks.

A standalone publication must contain exactly one work; a collection may contain multiple works. A work may appear in multiple publications. Publication IDs must not collide with work or collection IDs. Every contained work reference must resolve to a stable work ID.

## Typed measurements

| Type | Unit | Valid basis |
|---|---|---|
| `print_pages` | `pages` | `edition` or `section` |
| `standard_audiobook_runtime` | `hours` | `recording` or `section` |
| `dramatized_audio_runtime` | `hours` | `recording` or `section` |

Values must be positive; page counts must be integers. A measurement's `workId` must be contained by its publication. Within one publication, a work may have at most one measurement of each type. Use a separate publication record for a distinct publication/edition or recording basis. Section measurements require a clear section label. Standard audiobook and dramatized audio runtimes remain distinct.

The model does not introduce a parallel provenance or review lifecycle. Evidence and factual/spoiler approvals use the existing #36/#65 contracts. For #108 handoffs, one reasonable identifiable English print publication and one standard audiobook recording per applicable work, each with one credible attributable source, is sufficient; no global maximum or exhaustive edition reconciliation is required. Preserve material conflicts and uncertainty.

## Relationships and reading progress

Work-to-work `derived_from` relationships remain in the work relationship model and are distinct from publication containment, series membership, and required prerequisites. Only `required_prerequisite` relationships affect readiness. Publication containment never changes reading order, progress identity, or prerequisite semantics.

## Acquisition boundary

Keep `formats` and `accessMedia` separate. Neither asserts actual acquisition availability, retailer coverage, library holdings, or universal format support. Do not infer availability from a format or access-medium label.

## Implementation boundary

`publications.json` starts empty because no real publication claims are approved for this implementation. Synthetic tests exercise schema, access, visibility, and rendering without inventing real collection contents, publication identities, measurements, or catalog corrections. Existing work IDs and progress behavior remain unchanged.
