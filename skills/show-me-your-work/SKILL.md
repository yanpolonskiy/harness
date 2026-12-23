---
name: show-me-your-work
description: "Keep a reviewable decision trail for long-running or unattended work: a TSV log with one row per decision (what, why, evidence, result). Local by default; commit only after explicit approval and privacy review. Use for /show-me-your-work, autonomous or multi-phase runs, or work a human reviews after stepping away."
disable-model-invocation: true
---

# Show me your work

Keep one canonical, reviewable decision trail for a long or unattended run. The trail is an explicitly scoped local artifact, not a transcript or telemetry collection mechanism.

Copy the bundled references/decision-log-template.tsv into a new task-authorized local path. Use a path inside the task work directory, not a symlink, another project's directory, or an existing unrelated file. Agree on one writer; give parallel workers separate artifacts and have the coordinator combine reviewed rows. This edition uses an ordinary TSV template, not a write hook or an automatic shell writer.

The file has six columns: ts (UTC ISO8601), phase, decision, why, evidence (a safe pointer to an actual artifact), result (outcome or predicate state). Each row is one material decision, experiment, pivot, rollback, blocker or verification checkpoint. Keep cells single-line; replace embedded tab/newline/control characters with spaces. For spreadsheet-safe text, prefix cells beginning with =, +, -, @ (including after leading whitespace) with an apostrophe. Never include credentials, raw transcripts, personally identifying data, private URLs or unredacted sensitive output. Do not copy secret paths or command arguments into a row. A sanitized reference and explicit access limit are sufficient.

Append corrections instead of silently changing history. State which earlier row a correction supersedes. When resuming another run, add a start row referring to the previous timestamp range and the current task's non-sensitive identifier. Do not claim an outcome until the evidence exists. If exact evidence is unavailable, mark it unverified.

Before handoff, inspect the log against the current run's available records and artifacts. Check whether each pointer supports its claim, and whether material pivots or failed checks are missing. Do not open hidden or unrelated transcript stores. An independent reviewer, if one is available and authorized, can spot-check the redacted trail; otherwise disclose self-review. Do not require a different provider or expose source content to one without authorization.

Keep the log local and excluded from version control by default. Publish or commit only with explicit authorization after reviewing every row for sensitive data and confirming the intended audience. No scheduled tasks, automatic issue filing, remote changes, or deletion are implied.

Return the location, whether independent review occurred, and attention-worthy evidence gaps or risky decisions. This complements durable architecture decision records and handoffs: it is a chronological evidence trail, not a replacement for either.
