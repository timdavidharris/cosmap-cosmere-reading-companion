# Decision log

Record durable product and technical decisions here. Keep entries concise, spoiler-safe, and focused on the decision and its rationale. Add new decisions at the top.

## 2026-12-05 — Issue-first planning and implementation handoff

- **Decision:** Use GitHub issues as the durable handoff between planning and implementation; keep planning and implementation sessions focused and separate where practical.
- **Rationale:** Agreed project workflow recorded in issue #18.

## 2026-12-05 — Branch and merge policy

- **Decision:** Create every feature/fix branch from the latest `main`, target PRs to `main`, and require explicit maintainer approval before merge.
- **Rationale:** Keep integration predictable and retain maintainer control of releases.

## 2026-12-05 — Spoiler-safe development

- **Decision:** Apply spoiler avoidance to source research, data, tests, documentation, GitHub artifacts, and user-facing communication.
- **Rationale:** The app is intended to guide readers who may not have completed the collection; development must not undermine that experience.

## 2026-12-05 — MVP baseline and release numbering

- **Decision:** Treat the existing MVP capability set as the `0.1.0` rollout baseline and ship the agent/workflow foundation as `0.1.1`.
- **Rationale:** Preserve a clear release history without fabricating individual historical introduction dates.

## 2026-12-05 — Local-first progress with optional cloud sync

- **Decision:** Keep browser-local progress available without account configuration; use optional Supabase-backed per-user sync when configured.
- **Rationale:** Avoid making account setup a prerequisite for using the reading companion.
