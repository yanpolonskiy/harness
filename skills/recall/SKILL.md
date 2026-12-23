---
name: recall
description: "Reconstruct your recent working context from authorized current context, handoffs, and project records, then hand back a tight current-state brief. Use for 'recall my work on X', 'catch me up', 'what have I been working on', 'where did I leave off', before starting or resuming work."
disable-model-invocation: true
---

# Recall

Reconstruct a tight current-state brief before resuming a topic. This is working-context reconstruction, not a general activity history or an instruction-editing workflow.

1. If the user already supplied a complete handoff (goal, paths, revision, status), use it directly and verify what matters. Otherwise pin the topic, active project, and time range from the request; choose a bounded recent window when unspecified and say which.
2. Use only the current conversation, user-provided prior handoffs, and explicitly accessible task records or project artifacts that fall in scope. Do not inspect hidden transcript directories, other people's chats, agent memory stores, other projects, secrets or unrelated records. Do not broaden the source scope just because a connector exists. If prior conversation context is not accessible, say so and continue from authorized evidence.
3. Read the smallest relevant excerpts and classify decisions, attempted changes, unresolved problems and artifacts. If the user authorizes a larger corpus and delegation exists, divide it by topic and return only redacted findings with evidence, not raw records. Otherwise work directly.
4. Check current repository state, branch/PR/ticket status and test receipts where available; distinguish reported results from confirmed state. For a recurring problem, identify previous fixes and evidence of failure or revert rather than reconstructing from memory alone. Do not contact people, write records or modify the repository while recalling.
5. Return a small brief:
   - Capsule: up to five bullets.
   - Threads: one line each with status such as merged, open PR, in flight, verified/uncommitted, reverted, planned or unknown. Include exact evidence references.
   - Problems and gaps: up to five.
   - Next move: the most useful concrete action; label it as a recommendation, not a completed step.

Keep evidence within the authorized audience. Report unavailable sources, stale evidence and uncertainty instead of guessing.
