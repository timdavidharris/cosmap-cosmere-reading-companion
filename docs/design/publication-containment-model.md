# Publication and work-containment model

**Issue:** #35  
**Status:** Implementation contract  
**Scope:** A small publication index that preserves stable work identity and supports explicit collection containment and publication-associated measurements.

## Concepts

- A **work** remains the stable reader-facing and progress-tracked narrative identity in `src/data/works.json`.
- A **publication** is an identifiable published item in `src/data/publications.json`. It may be a standalone publication of one work or a collection containing multiple works.
- A **collection** is a publication whose `kind` is `collection`; it does not create a new work or progress identity. The publication `kind` describes packaging only; it does not classify the narrative work as standalone or as a series entry. Work-level series membership remains independent, and any narrative standalone classification must follow the reviewed taxonomy from #109 rather than being inferred from publication packaging.
- A **format** describes the publication form (for example, paperback, ebook, or standard audiobook).
- **Access media** describes the delivery medium (`physical` or `digital`). It is not a claim that a retailer, library, or other source currently has the item available.
- A **measurement** is associated with both a publication and the particular work within that publication. This permits section-level measurements without assigning a collection's whole-book length to every contained work.

## Publication record

The supported shape is:

```json
{
  "id": "publication-example-001",
  "title": "Synthetic Collection",
  "kind": "collection",
  "formats": ["paperback", "ebook"],
  "accessMedia": ["physical", "digital"],
  "workIds": ["work-example-001", "work-example-002"],
  "visibility": { "type": "always" },
  "measurements": [
    {
      "workId": "work-example-001",
      "type": "print_pages",
      "value": 42,
      "unit": "pages",
      "basis": "section"
    },
    {
      "workId": "work-example-001",
      "type": "standard_audiobook_runtime",
      "value": 1.5,
      "unit": "hours",
      "basis": "section"
    }
  ]
}
```

All values above are synthetic and illustrate structure only.

A standalone publication must reference exactly one work. A collection may reference multiple works. A work may be referenced by multiple publications. Publication IDs must not collide with work or legacy collection IDs. Every contained work reference must resolve to a stable work ID.

The publication `visibility` policy is mandatory. Reader-facing publication titles and formats pass through the existing shared visibility evaluator; missing or invalid visibility fails closed. This does not create a new review lifecycle: factual/spoiler approval remains owned by #65.

## Typed measurements

Supported measurement types and units:

| Type | Unit | Valid basis |
|---|---|---|
| `print_pages` | `pages` | `edition` or `section` |
| `standard_audiobook_runtime` | `hours` | `recording` or `section` |
| `dramatized_audio_runtime` | `hours` | `recording` or `section` |

Values must be positive; page counts must be integers. A measurement's `workId` must be contained by its publication. Within one publication, a work may have at most one measurement of each type. A separate publication record represents a distinct publication/edition basis.

The model intentionally does not store claim source, confidence, verification date, or approval state. Those provenance and review concerns belong to #36 and #65. Real measurements must not be populated until the evidence and approval path is satisfied. The representative measurement standard from #108 applies; no global maximum or exhaustive edition comparison is required.

## Relationships and reading progress

Work-to-work `derived_from` relationships remain in the work relationship model and are distinct from publication containment, series membership, and required prerequisites. Only `required_prerequisite` relationships affect readiness. Publication containment never changes reading order or progress.

## Acquisition boundary

The publication record keeps `formats` and `accessMedia` as separate fields. It does not assert actual acquisition availability, retailer coverage, library holdings, or universal format support. Such availability must not be inferred from a format or access-medium label.

## Implementation boundary

The current catalog has no approved publication records, so `publications.json` starts empty. Synthetic tests exercise the model and presentation without inventing real collection contents, publication identities, measurements, or catalog corrections. The existing work catalog and progress identifiers remain unchanged.
