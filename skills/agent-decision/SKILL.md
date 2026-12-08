---
name: agent-decision
description: Record an accepted decision, track superseding decisions, and generate or check a Markdown decision index.
---

# Record a decision

Check the project's existing architecture decision record conventions first. Preserve an established format. The bundled script supports records in `docs/decisions/d-NNN.md` and a generated index at `docs/decisions.md`, relative to the project root.

For the first record, create `docs/decisions/`. Choose the next unused number. Record a choice only after the responsible decision owner accepts it. Keep unresolved questions in the project's status or issue tracker.

```markdown
## D-001. Retrying an export returns the original identifier

- Date: 2026-01-15
- Context: The client may retry a request after a connection failure.
- Decision: Associate the operation identifier with the request key.
- Rejected: Starting another export would make the results hard to distinguish.
- Consequence: Retain the association throughout the supported retry period.
```

Set `DECISION_SKILL` to the installed `agent-decision` directory. From the project root, run:

```sh
node "$DECISION_SKILL/scripts/decisions.mjs" index --write
node "$DECISION_SKILL/scripts/decisions.mjs" index --check
node "$DECISION_SKILL/scripts/decisions.mjs" 1
```

`--last 3 --titles` lists the latest three titles. `--grep export` searches record text.

When a new accepted decision replaces an earlier one completely, include `supersedes D-001` in the new record. The index generator marks the earlier decision as superseded. For a partial change, use `supersedes D-001 in part` and explain which part changes; this keeps the earlier decision active in the index. Preserve the old record. Include the new record and regenerated index in the same commit when committing the change.
