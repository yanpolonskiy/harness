---
name: agent-brief
description: Prepare a scoped task brief for an implementer or independent reviewer, assign file ownership, and validate context references before delegation.
---

# Prepare a task brief

From the target project's root, create a context file and a brief with the same task identifier. Use letters, digits, and hyphens in the identifier. Before reusing a name, confirm that the previous assignment has finished; otherwise choose a new name.

Put the user's goal, accepted contract, exact source paths or decision references, known state, and environment constraints in `work/context/export.md`. Include only what this assignee needs.

Use this template for `work/briefs/export.md`:

```markdown
Context: work/context/export.md

Result: Retrying an export request returns the original operation identifier.
Owned files: The export handler and its tests; list the exact paths here.
Out of scope: Changes to the response format or background queue.
Acceptance: Two requests with the same key return the same identifier.
Validation: Replace this line with the project's actual targeted command.
Report: Changed files, commands and results, and anything left unverified.
```

Replace the example with task facts. Assign one active owner to each file. For a retry, identify the brief version and diff being handed over, and confirm that the previous assignee has stopped working.

Set `BRIEF_SKILL` to the installed `agent-brief` directory. From the project root, run:

```sh
node "$BRIEF_SKILL/scripts/agent-gate.mjs" work/briefs/export.md
```

Exit code 0 means the context reference passes validation. Exit code 2 means the input must be corrected. The script checks the reference format and file existence; the coordinator checks scope and acceptance criteria. Give the assignee the brief path after validation.

For an independent review, use the exact line `Context: none, reviewer`. Include acceptance criteria, the diff or SHA under review, relevant paths, and actual validation results. Exclude the author's reasoning so the reviewer can assess the result independently.

Without a CLI argument, the same script accepts a hook event as JSON on standard input. Optional runtime integrations live in `adapters/` in the distribution repository. This skill works without them and does not register hooks.

If the receiving project specifies another packet header, path, reviewer exception or preflight command, use its native format and gate throughout. Never run this example gate in place of a stricter local policy.

For Codex hooks with opaque messages, run the installed gate from the project root in the same Codex thread immediately before each call. Use the exact task name for a launch or the exact target for a follow-up. Include the same brief path in the assignment. For example, run each line only when ready for the corresponding call.

```sh
node .codex/agent-harness/agent-gate.mjs --prepare spawn_agent export work/briefs/export.md
node .codex/agent-harness/agent-gate.mjs --prepare followup_task /root/export work/briefs/export.md
```

A successful preparation binds one brief to one call for up to 60 seconds. Wait for the previous call to finish before preparing the same recipient again. The hook rechecks the brief and its context. With an opaque message it cannot compare the assignment text with the brief. If the project provides its own gate, use that gate for both steps.
