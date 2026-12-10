# Product roadmap

This roadmap summarizes agreed priorities and a small number of exploratory directions. It is intentionally high-level: GitHub issues remain the source of truth for scope, acceptance criteria, status, and implementation handoff. No delivery dates or release commitments are implied.

## Now — coordinated spoiler-safety and canonical-baseline rollout

[#48 — Implement and release CosMap's canonical spoiler-protection policy](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/48) is the umbrella for the coordinated rollout. The policy, machine-readable visibility matrix, independent review lifecycle, and read-only structural catalog/access-path audit are complete on `feature/48-spoiler-policy`. Runtime implementation, end-to-end verification, and final release gates remain. No partial behavior should reach `main`.

Follow the focused dependency sequence below. Every implementation PR in this rollout targets `feature/48-spoiler-policy`; the final integration PR to `main` waits for all gates and explicit maintainer approval.

1. [#65 — Implement claim-level review metadata and fail-closed catalog access enforcement](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/65): establish the shared claim/edge review contract, validator, and authoritative access boundary.
2. [#32 — Migrate readiness to explicit required-prerequisite relationships](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/32) and [#33 — Add recommended-context and related-work relationships](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/33): consume the shared edge contract for readiness and non-gating behavior respectively. These are separate runtime responsibilities; coordinate their shared schema and do not duplicate #65.
3. [#66 — Rebuild the canonical catalog content baseline under the approved review policy](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/66): create and validate the candidate baseline using the #65 contract and the relationship responsibilities in #32/#33. #66 owns per-edge content disposition and migration, not their runtime behavior.
4. [#67 — Add end-to-end synthetic verification for spoiler visibility and disclosure surfaces](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/67): add tests incrementally with implementation, then own the final cross-surface matrix verification after the schema, relationship behavior, and candidate baseline are integrated.

**Parallel evidence stream:** [#25 — Audit Cosmere catalog data against named sources](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/25) is open for the remaining factual research and evidence reconciliation. Its former pause for #48 policy approval and structural audit is resolved. #25 remains the sole owner of factual research; its evidence feeds #66 and #36. Resuming research does not authorize catalog corrections or reader-facing reclassification.

These follow-ups derive from the finalized [#59 baseline plan](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/59), merged in PR #64. The independent factual-verification and spoiler-review lifecycle in [#57](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/57) is complete and closed.

## Next — publication, provenance, and measurement improvements

These issues build on the normalized catalog and should follow the coordinated #48 rollout unless a separately approved, non-conflicting implementation is identified.

1. [#35 — Model publications and work containment](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/35): establish publication/containment and typed measurement semantics. Use synthetic structures first; populate real records only from reviewed #25 evidence.
2. [#36 — Add provenance records and apply approved source-audit corrections](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/36): consume #65's review lifecycle, own detailed evidence/provenance payloads, and apply only maintainer-approved #25 findings. Do not duplicate review-state schema or research.
3. [#42 — Apply audited publication-date corrections with explicit precision](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/42): apply only approved date dispositions, coordinating multi-publication cases with #35 and provenance with #36. Preserve year-, month-, and day-level precision.
4. [#52 — Add a user preference for displaying pages, audiobook runtime, or both](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/52): add the Pages / Audiobook / Both preference after #35 establishes typed measurement semantics. The UI should handle partial data and keep standard audiobook and dramatized-adaptation runtimes distinct.

## Independent documentation and maintenance

These items do not block the coordinated catalog rollout:

- [#41 — Update agent reference tools and clarify spoiler-data review policy](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/41): update reference-resource guidance and align duplicated agent guidance with the now-approved #48 source of truth.
- [#37 — Harden local progress persistence and account lifecycle coverage](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/37)
- [#39 — Use npm ci for deterministic GitHub Actions installs](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/39)

## Later

- **Exploratory:** Revisit whether spoiler-sensitive catalog data should be delivered separately from the public client bundle. Current client-side safeguards reduce accidental disclosure but are not a confidentiality boundary; stronger delivery requires a separate product and operational decision.

---

Keep this page current when agreed priorities or sequencing materially change. Do not copy issue descriptions here, list proposals as approved work, or use this page as a release history.
