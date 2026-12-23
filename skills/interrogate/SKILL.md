---
name: interrogate
description: "Use for \"interrogate\", \"adversarial review\", \"multi-model review\", \"challenge this\", \"stress test this code\", \"find blind spots\", or \"tear this apart\". Adversaries try to break a change or design, and confirmed findings require a run."
disable-model-invocation: true
---

# Interrogate

Adversarial review tries to disprove a change or design with executable evidence. It is read-only for the target; do not apply fixes.

## Frame
Use the user's named scope; otherwise identify the working-tree diff, base revision and merge base where available. Restate the intended behavior from the request and relevant authorized artifacts in your own words. Surface consequential ambiguity rather than inventing requirements.

## Attack
Divide investigation into non-overlapping adversarial angles: input boundaries, state/concurrency and failures, integration/compatibility, and invalid observation methods. Choose angles for the actual change.
When delegation is available, give independent reviewers identical intent and scope, distinct angles and isolated disposable worktrees/fixtures where authorized. In a single-agent environment, run those checks sequentially and disclose that the work was not independent. Do not copy unrelated or private working-tree changes to another context.

Run only authorized local/synthetic checks. Do not probe production or external resources, modify shared data or perform destructive tests. A design may require a local prototype; state what that prototype cannot establish. If an adversary identifies a failure, report its command, sanitized output, expected result and violated intent. A plausible risk without evidence is an unverified lead, not a confirmed finding. No findings is valid.

## Verify
Independently rerun each safe reproducible finding against the same revision, input and intent. Merge shared root causes. If no independent rerun is available, state that limitation. Keep security or sensitive details within the authorized audience.

## Report
- Intent and reviewed scope.
- Confirmed findings with exact reproducible evidence and consequence.
- Unverified leads, omitted/skipped checks, and why.
- Number dropped or merged, by reviewer or angle.
- No verified findings means exactly that, not proof of correctness.
