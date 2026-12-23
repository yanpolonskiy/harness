---
name: figure-it-out
description: "Design an auditable playbook when no narrower one fits: a large migration, an ambitious multi-part change, or work a human reviews after stepping away. Scales rigor to the task, runs a hypothesis loop, and logs decisions. Use for /figure-it-out or 'figure it out'."
disable-model-invocation: true
---

# Figure it out

When no narrower playbook fits, design one. The deliverable before code is a scalable workflow with falsifiable outcomes and a trail that another engineer can audit.

## A. Frame
- Define done as a predicate that can fail against the actual artifact. Capture the baseline and limits.
- Quantify scope and effort roughly; name blockers, dependencies and unknowns.
- Scale rigor to blast radius and reversibility. Rigor means checks and artifacts, not extra ceremonies. For a long run, present an early checkpoint and the intended gates. Follow approval requirements; proceed with authorized reversible work.

## B. Design
Sequence atomic, independently verifiable units, resolving the riskiest unknown first. Establish the verification harness before changing the behavior. For contested architecture, use the architect workflow if available or compare two designs under the same criteria. No extra contest for settled mechanical tasks.

Parallelize only disjoint seams. If delegation is available, assign separate scopes and review contracts; use isolated worktrees when permitted and practical. Otherwise work sequentially. Do not share mutable worktrees between writers. Record the phase list and baseline before executing.

## C. Experiment
For each unit, state a hypothesis, make the smallest authorized change, run the real check, inspect the artifact, and retain/revert the unit according to evidence (without discarding someone else's work). Verify before starting the next unit.
- Independent review when available; otherwise disclose the absence. If a test is invalid, fix the observation method separately and preserve both results. Do not game the gate.
- Mark each result VERIFIED, NOT VERIFIED, or INCONCLUSIVE. A missing tool or negative result does not pass.
- Preserve scope, required checks, user changes and the receiving project's budget.

## D. Keep a trail
Use the show-me-your-work workflow if installed; otherwise keep a scoped local note of each decision, reason, evidence and outcome. Redact sensitive content. Do not publish the trail or commit it unless explicitly authorized and reviewed for sharing. Do not invent review or deployment results.

## E. Verify and hand back
Check the complete artifact against the initial predicate and report the required verification results. For recurring issues, propose executable constraints, not redundant instructions; changing reusable rules or installing gates must be in scope.

Return the playbook, rigor level, reviewed evidence, status, blockers, and next useful action.
