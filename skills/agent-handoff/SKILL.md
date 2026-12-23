---
name: agent-handoff
description: Hand an active task to another session or resume it using the branch, changed files, validation evidence, and next unresolved step.
---

# Hand off or resume a task

Before a pause or handoff, inspect `git status --short --branch`, HEAD, and any unfinished repository operations. Update the project's existing task or stream status. If it has no status location, suggest `docs/status.md` for shared state and `work/` for temporary briefs. When several assignees are active, identify who owns each file being changed.

| Field | What to record |
|---|---|
| Goal | The user-visible result and how to verify it. |
| State | Branch, SHA, uncommitted changes, and latest accepted decision. |
| Evidence | Commands, outcomes, tested version, and report or screenshot paths. |
| Remaining work | First unfinished check or change, blockers, and the owner of each open question. |
| Environment | Processes and development environments owned by this task, and whether the next session needs them. |

When resuming, read the handoff and compare it with the current working tree. If the contract or SHA has changed, recheck the affected part. Continue from the first unresolved step. Record actual results only. Keep credentials, access tokens, and local access configuration out of the handoff.

For a retrospective, use the authorized session record. Separate execution errors, missing instructions and stale documentation. Rank each by recurrence and harm. Link the triggering evidence and propose one change with an owner and a way to verify it. Ask before changing shared policy or storing anything in memory.

For repeated failures identify whether the problem was navigation, a missing guard, a review criterion, or environment configuration. Prefer the narrowest durable correction. A session review does not grant permission to inspect unrelated transcripts or modify global settings.
