# Spoiler policy and implementation history

This document records how the spoiler-policy initiative evolved and which parts remain authoritative. It is historical context, not a second policy specification.

## Initial strict model

Issue [#48](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/48) began as a broad policy-definition and coordinated implementation effort. The December 8 model used individual factual and spoiler-review lifecycles, multiple visibility thresholds, relationship-level authorization, and an extensive disclosure-surface matrix. It also specified fail-closed behavior, explicit reader completion, revocation, and a central catalog access boundary.

That model generated substantial planning and implementation scaffolding. Its detailed claim-level authorization and review machinery was later judged too elaborate for CosMap's product promise and scale.

The original issue remains linked for its complete historical discussion. Its earlier questions, acceptance criteria, phase plan, and implementation notes must not be interpreted as current requirements where they conflict with the decisions below.

## December 11, 2026 — work-based policy decision

The maintainer approved a simplified policy with the individual work as the default unit of spoiler protection:

- Newcomer-safe catalog information is public.
- Details that may spoil a particular work are protected by that owning work.
- A protected detail becomes visible when the reader explicitly marks its owning work complete.
- A rare genuinely cross-work detail may require explicit completion of every specifically listed work.
- Completion is explicit and may occur out of order.
- Removing a completion immediately revokes details that depended on it.
- Readiness, prerequisites, recommendations, chronology, series membership, and in-progress status do not grant spoiler disclosure.
- Unknown or malformed disclosure metadata fails closed.
- Factual provenance and evidence remain separate from spoiler authorization.
- A central catalog access boundary remains the intended enforcement point.
- The client-delivered catalog is not a confidentiality or security boundary.

This decision supersedes claim-level review lifecycles, per-edge spoiler authorization, field-specific visibility taxonomies, and the elaborate indirect-disclosure classifications as default product requirements.

The canonical current wording is [`docs/agents/SPOILER_POLICY.md`](../agents/SPOILER_POLICY.md), with the companion [`SPOILER_VISIBILITY_MATRIX.json`](../agents/SPOILER_VISIBILITY_MATRIX.json). Consult those files rather than reconstructing policy from this history.

## Implementation impact audit

Issue [#124](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/124) requested a read-only audit of runtime and catalog paths against the simplified policy. Its issue comment records the audit deliverable in [PR #125](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/pull/125).

The audit's spoiler-neutral conclusion was that the runtime still contained machinery from the superseded claim-level/per-edge model. It recommended preserving useful foundations—including the central catalog access boundary, stable work identity and progress, structural validation, factual provenance, and readiness separation—while simplifying the authorization model. The audit did not change runtime behavior, schema, catalog data, candidate content, or reader progress.

## Runtime simplification proposal

Issue [#126](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/126) described the proposed next implementation step: simplify the evaluator and validation to public, owning-work, and rare explicit all-of disclosure; preserve explicit completion, out-of-order completion, revocation, fail-closed behavior, and provenance; remove claim-level review and per-relationship authorization from runtime disclosure decisions.

That implementation was not performed by the issue itself at the archive cutoff. Its sequence is retained here as historical planning context only. Any future implementation must be freshly scoped against the current `main` branch and the then-current code. This archive does not authorize a runtime rewrite or catalog migration.

## Former coordinated branch strategy

The former #48 initiative used a coordinated integration branch. On December 11, the maintainer retired that strategy and preserved the former integration branch's exact tip as `reference/frozen-strict-spoiler-policy`; the feature branch was then deleted. The reference branch is a frozen snapshot, not an active integration target.

The current workflow is main-first: `main` is the only active integration branch, focused work branches start from `main`, and PRs target `main`. Work from the reference snapshot must be selectively extracted or reimplemented on a fresh main-based branch; the reference branch must not be merged wholesale.

This archive PR is the explicitly approved, one-time documentation exception to the frozen-reference rule. After it merges, leave the reference branch untouched.

## Historical implementation references

The issue discussion links earlier policy, structural audit, baseline, and verification work, including PRs #54, #58, #60, #61, #64, #91, #93, #123, and #125. These are preserved for provenance only. Their existence does not make the superseded policy model current or authorize release of any candidate data.
