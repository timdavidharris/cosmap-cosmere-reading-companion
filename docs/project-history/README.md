# Project history archive

**Archive date:** 2026-12-11  
**Purpose:** Preserve the planning context of the open GitHub issue backlog before resetting the active issue tracker.  
**Status:** Historical reference only. This directory is not an active roadmap, specification, or implementation queue.

## Why this archive exists

The open issue tracker had accumulated several generations of planning: the original strict claim-level spoiler-policy initiative, catalog-model and evidence workstreams, later policy simplifications, and independent maintenance ideas. Keeping all of that as active GitHub work obscured the current direction and made it difficult to distinguish decisions from proposals.

The maintainer chose to consolidate all 20 issues that were open at the archive cutoff into this historical record, merge this documentation into `reference/frozen-strict-spoiler-policy`, and close those issues to establish a clean active slate.

The original GitHub issues remain linked below as the authoritative record of their full discussion, comments, edits, and chronology. This archive summarizes their intent and important decisions; it does not reproduce every comment or superseded acceptance checklist.

## How to read the archive

- The **current authority** for spoiler protection is the work-based policy in [`docs/agents/SPOILER_POLICY.md`](../agents/SPOILER_POLICY.md), with its companion visibility matrix.
- The **current workflow** is main-first: `main` is the only active integration branch; focused branches start from `main` and PRs target `main`.
- The `reference/frozen-strict-spoiler-policy` branch is a frozen historical snapshot. This archive is the one-time, explicitly approved documentation addition to that branch. Once this archive PR is merged, do not continue editing that branch.
- The issue records below distinguish decisions and prior work from ideas that were proposed but never implemented.
- Any future work revived from this archive must be re-scoped in a new issue against the current code and current policy. Do not reopen old acceptance criteria by implication.

## Archive contents

- [Open issue register](ISSUE_ARCHIVE.md) — all 20 issues open at the cutoff, grouped by workstream, with disposition and links.
- [Spoiler policy and implementation history](SPOILER_POLICY_HISTORY.md) — the evolution from the strict claim-level model to the approved work-based policy, and the implementation handoffs.
- [Catalog, evidence, and product work history](CATALOG_AND_PRODUCT_HISTORY.md) — the catalog architecture, research, data, and reader-facing plans.
- [Independent maintenance and deferred ideas](MAINTENANCE_AND_DEFERRED_HISTORY.md) — persistence, CI, agent references, and measurement preference work.

## Closure semantics

The issues are being closed as **not planned** for the purpose of retiring the accumulated backlog, not because every proposed task was completed. Some work was already delivered or superseded; some remains useful background; some was never started. The individual records state which is which. Closing an issue does not certify that its acceptance criteria passed.

No implementation work, catalog migration, release, or production behavior change is authorized by this archive.
