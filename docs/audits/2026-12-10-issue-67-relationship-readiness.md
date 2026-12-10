# Issue #67 — relationship/readiness separation verification

**Date:** 2026-12-10  
**Scope:** Synthetic regression coverage for milestone 3  
**Integration branch:** `feature/48-spoiler-policy`

## Contract under test

- Only `required_prerequisite` edges contribute to required-prerequisite IDs and readiness.
- `recommended_context`, `related_work`, and `derived_from` remain non-gating.
- Relationship disclosure requires a current, independently eligible review on the edge.
- Unknown relationship types fail closed.
- A visible edge does not authorize target-work metadata.
- The existing prerequisite title/card-link allowance is not broadened to synthetic or newly introduced edges without separate authorization of the target title.
- Malformed completion input does not authorize relationship disclosure.

## Evidence

`tests/issue-67-relationship-readiness.test.js` uses synthetic works, relationship targets, and sentinel values. It tests the existing central catalog accessors and readiness projection without changing runtime behavior or assigning semantics to any of the 52 deferred #66 edge references.

## Boundaries

This is #67 verification only. It does not implement #32's readiness graph migration or #33's optional-relationship product behavior, populate real relationships, activate the #66 candidate, or authorize release.
