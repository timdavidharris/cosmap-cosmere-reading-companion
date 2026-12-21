# Issue #180 — World-by-World Relationship Reviews

**Status:** Review skeletons created; no world review is complete.  
**Source catalog:** `src/data/works.json` on `main`.

This directory divides the relationship audit into one file per world. Each file includes the catalog work inventory, a relationship disposition table, a decision table, an evidence log, and a completion checklist.

**Important:** World membership is a review boundary, not a prerequisite rule. Every existing relationship remains a candidate until reviewed. Cross-world edges should be recorded in the source world's file and cross-referenced from the target world's file when useful.

## World review files

| World | Works in catalog | Status |
|---|---:|---|
| [Nalthis](nalthis.md) | 1 | Not started |
| [Roshar](roshar.md) | 9 | Not started |
| [Scadrial](scadrial.md) | 11 | Not started |
| [Taldain](taldain.md) | 2 | Not started |
| [Sel](sel.md) | 4 | Not started |
| [Threnody](threnody.md) | 2 | Not started |
| [Lumar](lumar.md) | 1 | Not started |
| [Komashi](komashi.md) | 1 | Not started |
| [Miral](miral.md) | 1 | Not started |
| [Canticle](canticle.md) | 1 | Not started |
| [First of the Sun](first-of-the-sun.md) | 2 | Not started |

## Shared review rules

- `required_prerequisite` is reserved for genuinely required groundwork.
- `recommended_context` is optional and never blocks progress.
- `related_work` is informational.
- Use `remove` when no relationship should remain.
- Short Stories and Essays must never be targets of `required_prerequisite`.
- Record evidence, uncertainty, and explicit dispositions; do not grandfather existing edges.
- Keep this research separate from catalog implementation. Only approved decisions should flow into the master issue #180 inventory and, later, `src/data/works.json`.

## Completion tracking

A world is complete only when every work and every existing edge in its scope has an explicit disposition, consequential prerequisite decisions have evidence, and cross-world edges have been accounted for. A blank table is not evidence that no relationships exist.
