# Independent maintenance and deferred product ideas

This document records smaller, independent issues that were open at the December 11, 2026 archive cutoff. None was a dependency for the catalog or spoiler-policy work.

## Local progress persistence and account lifecycle — #37

[Issue #37](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/37) proposed hardening local-first progress persistence and optional cloud-account lifecycle behavior.

The ideas included a versioned local-storage envelope and deterministic migrations when the persisted shape next changes; compatibility with existing progress data and stable work IDs; tests for storage failures, cloud read/write failures, retries, sign-out during sync, account switching, stale responses, and anonymous-progress import; and preserving local-first operation without Supabase.

The issue explicitly avoided preemptive Supabase schema redesign, encryption, and silent changes to sign-out/account-deletion retention behavior. This work was not completed by the archive and is not carried forward as an active task.

## Deterministic CI installation — #39

[Issue #39](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/39) proposed replacing `npm install` with `npm ci` in GitHub Actions while preserving the existing Node version, caching, triggers, test/build commands, and dependency versions.

This was a narrow maintenance proposal. The archive does not claim it was implemented; check the current workflow before creating any replacement task.

## Agent reference tools and guidance — #41

[Issue #41](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/41) proposed documenting two external research references:

- [17th Shard Roshar Map](https://github.com/17thshard/roshar-map) as a research lead for locations and chronology, without assuming artwork, data, translations, or other content share the code's MIT license.
- [17th Shard Cosmere Reading Order](https://github.com/17thshard/reading-order) as a comparative reference, not an authority for CosMap's product or prerequisite rules; verify rights before reusing non-code content.

It also asked for agent guidance to distinguish necessary internal inspection of spoiler-bearing sources from disclosure in chat or GitHub artifacts. Current [data guidelines](../agents/DATA_GUIDELINES.md) and [spoiler policy](../agents/SPOILER_POLICY.md) should be consulted first; do not assume every proposed reference-resource addition was completed. Any future reuse must verify source quality and applicable rights.

## Pages / Audiobook / Both preference — #52

[Issue #52](https://github.com/timdavidharris/cosmap-cosmere-reading-companion/issues/52) proposed a reader preference for showing print pages, standard audiobook runtime, or both. The setting would default to Both, omit missing measurements, persist across sessions, and apply consistently across all book-length surfaces. It would not change catalog measurements or substitute dramatized audio runtimes.

The idea remains a possible product enhancement, not an approved active commitment.

## How to revive an idea

Before reviving any item above:

1. Check whether the behavior or maintenance change has already landed on current `main`.
2. Confirm that the original problem still exists and remains worth addressing.
3. Create a new issue with current scope, acceptance criteria, and tests.
4. Keep the change focused and use the standard main-first branch/PR workflow.

The old issue's open status and acceptance checklist are not evidence that the work is still needed.
