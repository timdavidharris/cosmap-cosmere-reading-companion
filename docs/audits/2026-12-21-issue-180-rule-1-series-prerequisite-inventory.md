# Issue #180 — Rule 1 Series-Numbering Prerequisite Inventory

**Status:** Initial mechanical inventory  
**Scope:** Approved relationship rule #1 only  
**Source catalog:** `src/data/works.json` on `main`  
**Purpose:** Establish the baseline required-prerequisite edges implied by explicit series installment numbering. This is a working handoff artifact for maintainer, ChatGPT, and Gemini review—not an approval of any cross-series relationship.

## Rule applied

- A whole-number installment requires the immediately preceding whole-number installment in the same series.
- A fractional installment requires the whole-number installment at its integer position.
- Fractional installments do not gate the next whole-number installment.
- Fractional installments do not create prerequisite chains between themselves.
- The first whole-number installment has no preceding-installment prerequisite.
- Do not infer a series sequence from chronology, publication order, or a shared collection label.

## Inventory

Each row describes the baseline prerequisite for the listed work. “None” means rule #1 generates no prerequisite for that installment.

### The Stormlight Archive

| Work ID | Catalog installment | Baseline prerequisite |
|---|---:|---|
| `way-of-kings` | 1 | None |
| `words-of-radiance` | 2 | `way-of-kings` |
| `elsecaller-lopen` | 2.1 | `words-of-radiance` |
| `edgedancer` | 2.5 | `words-of-radiance` |
| `oathbringer` | 3 | `words-of-radiance` |
| `dawnshard` | 3.5 | `oathbringer` |
| `rhythm-of-war` | 4 | `oathbringer` |
| `wind-and-truth` | 5 | `rhythm-of-war` |

**Explicit non-edge:** The fractional installments at 2.1 and 2.5 do not gate installment 3. Installment 3.5 does not gate installment 4. Fractional installments at the same integer position do not depend on one another.

### Mistborn Era 1

| Work ID | Catalog installment | Baseline prerequisite |
|---|---:|---|
| `final-empire` | 1 | None |
| `well-of-ascension` | 2 | `final-empire` |
| `hero-of-ages` | 3 | `well-of-ascension` |

### Mistborn Era 2

| Work ID | Catalog installment | Baseline prerequisite |
|---|---:|---|
| `alloy-of-law` | 1 | None |
| `shadows-of-self` | 2 | `alloy-of-law` |
| `bands-of-mourning` | 3 | `shadows-of-self` |
| `lost-metal` | 4 | `bands-of-mourning` |

### Secret Project

| Work ID | Catalog installment | Baseline prerequisite |
|---|---:|---|
| `tress` | 1 | None |
| `yumi` | 2 | `tress` |
| `sunlit-man` | 3 | `yumi` |
| `fires-of-december` | 4 | `sunlit-man` |
| `isles-of-emberdark` | 5 | `fires-of-december` |

### Elantris

| Work ID | Catalog installment | Baseline prerequisite |
|---|---:|---|
| `elantris` | 1 | None |

## Scope exclusions and interpretation notes

- This inventory includes all catalog records whose `series` value explicitly identifies a numbered installment.
- Works with unnumbered series labels or no series label are not assigned an installment number by inference. In particular, a collection/trilogy label without an explicit installment number does not establish a rule #1 edge.
- This inventory does not assess cross-series narrative dependencies, optional context, related works, or whether any legacy edge should be removed.
- This inventory does not copy or endorse any existing relationship edge. The live catalog's current relationship values remain candidates for the edge-by-edge review required by issue #180.
- Rule #2 remains independently applicable: a Short Story or Essay must never be the target of a `required_prerequisite` relationship. Nothing in this inventory overrides that restriction.

## Summary

- Numbered catalog works inventoried: **21**
- Series groups inventoried: **5**
- Rule #1 prerequisite edges generated: **16**
- First installments with no rule #1 prerequisite: **5**
- Fractional installments inventoried: **3**
- Fractional installments that gate a later whole-number installment: **0**

## Review checklist

- [ ] Confirm the catalog numbering has been interpreted correctly.
- [ ] Confirm all numbered series in the catalog are represented.
- [ ] Reconcile this mechanical baseline against retained evidence and maintainer decisions before applying changes to `src/data/works.json`.
- [ ] Keep cross-series relationship review in the separate issue #180 disposition ledger.
