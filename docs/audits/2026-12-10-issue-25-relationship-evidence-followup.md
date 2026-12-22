# Issue #25 relationship evidence follow-up

**Date:** 2026-12-10  
**Status:** Research checkpoint; maintainer review remains required.

## Scope

This pass followed the repository's `DATA_GUIDELINES.md`, `REVIEW_METADATA_SCHEMA.md`, `SPOILER_POLICY.md`, and decision log. It reviewed the 23 secondary-source records at claim-scope level, revisited the four previously flagged edges, and ran bounded searches for the six edges without retained edge-specific evidence.

The pass did not change canonical catalog relationships, approve spoiler visibility, or infer new prerequisite semantics.

## Findings and register changes

- Replaced the two broad Arcanum search URLs used by `evidence-024` and `evidence-025` with event-level references.
- Moved `evidence-029` into shared context. The archived author Q&A intentionally leaves its recommendation unidentified, so it cannot substantiate any particular edge.
- Added `evidence-044` to provide target-side support for `edge-031`.
- Corrected the title for `evidence-030` to match its referenced page and tightened several support descriptions to name the precise work scope.
- Removed the unsupported source mapping from `edge-049`. Its factual status is now `needs_verification`, and its semantic disposition is `unresolved`. No replacement edge-specific source was found.
- Retained the six original evidence gaps: `edge-021`, `edge-033`, `edge-036`, `edge-037`, `edge-042`, and `edge-051`. The bounded searches did not locate attributable sources for those pairings.

## Previously flagged cases

| Edge | Follow-up disposition |
|---|---|
| `edge-011` | Official author material treats the two catalog components as separate Story Deck entries; it does not validate the current composite record's prerequisite claim. Keep unresolved. |
| `edge-027` | Official author guidance conflicts with the stored prerequisite direction. Keep factual status disputed and semantic disposition unresolved; do not reverse the edge automatically. |
| `edge-029` | Secondary references support the cross-work factual link. The author Q&A remains shared context only and does not identify this specific work as the recommended prerequisite. Keep semantic disposition unresolved. |
| `edge-045` | Official author guidance says the source work is intended to be read before the target work, opposite the stored prerequisite direction. Keep disputed and unresolved; do not reverse automatically. |
| `edge-049` | Source-to-claim mismatch found during the broader source review. Withdraw the mapping and return the edge to verification. |

## Checkpoint totals

- 52 catalog edges accounted for.
- 42 edge-specific evidence records and 3 shared-context records.
- Factual status: 42 verified, 8 needs verification, 2 disputed.
- 5 edges remain explicitly flagged for maintainer review.
- 7 edges have no usable edge-specific evidence: the six original gaps plus `edge-049`.
- All spoiler reviews remain `not_reviewed`; no spoiler approval was granted.

## Handoff

This round improves source attribution but does not authorize integration of unresolved relationship semantics. Maintainer review is still needed for the five flagged edges and for any later decision to revise prerequisite directions or classifications.
