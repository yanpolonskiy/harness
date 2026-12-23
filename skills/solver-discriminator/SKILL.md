---
name: solver-discriminator
description: Examine consequential architecture choices, specification inconsistencies, plans or audits using a blind solver and an independent discriminator, primary evidence, three distinct options and strongest objections.
---

# Blind solver and discriminator

Use for consequential choices, multi-file audits, disputes, and contradictions. A direct check of a single fact does not need two reviewers. The method combines Gerald Weinberg's Rule of Three, adversarial reasoning (thesis, antithesis and synthesis), and separation of discovery from validation.

## 0. Prepare a common brief

The coordinator defines the question, the decision needed, in-scope and out-of-scope areas, constraints, primary source references, and who may decide. Include the user's goal if known. If the topic is missing, use an unambiguous current task or ask. Set one common ruleset for both reviewers:

- Read authorized primary sources independently; separate facts, inference, and unknowns. Cite exact source locations or reproducible observations. An older source does not override a superseding decision.
- Do not invent facts or speak for a decision owner. Identify contradictions and unavailable evidence explicitly.
- During analysis, do not edit project files beyond an authorized report location. Do not commit, publish, deploy, spend CI minutes, or contact others unless separately authorized.
- Keep the goal, scope, sources, and constraints identical. Exclude the coordinator's hypotheses, preferred solution, earlier reports, and other reviewers' outcomes from A's brief.

Use the project's approved agent/runtime/model policy if one exists. Otherwise use available independent contexts without requiring a particular model. If separate contexts aren't available, label the analysis as single-reviewer; do not claim blind independent validation.

## 1. A — blind solver

Run A first in a clean context, using only the common brief. A reads the primary sources and returns a separate, completed report:

1. Number each finding. Give severity, a precise source reference, observable fact, consequence, and uncertainty.
2. For each finding, propose three materially different remedies and the cost or downside of each. If fewer are genuinely feasible, give the reason instead of padding with synonyms.
3. For every central decision, compare three materially different alternatives: advantages, tradeoffs, and at least three concrete failure scenarios **per alternative**, or a specific explanation when fewer can exist. Distinguish alternatives that differ in architecture or behavior from minor implementation variants.
4. Identify unverified claims, missing evidence, and checks that were not run. Cite the source or observed result behind each factual claim.
5. Deliver the report and state which choices require a decision owner rather than implementation judgment.

Do not give A earlier conclusions or B's hypotheses, and do not start B until A's report is complete.

## 2. B — independent discriminator

Run B in a new context with the same common brief, plus the completed A report. B must reread the primary sources, not accept A's summary as fact.

- For each finding, return **confirmed**, **partly confirmed**, or **refuted** with independent evidence; cite exact references and explain what remains uncertain.
- Challenge the strongest argument for A's preferred remedy or alternative. State its strongest counterargument and propose a synthesis resolving that objection. If all proposed choices fail, offer a materially different fourth alternative.
- For each central decision, compare the alternatives and explain whether the failure scenarios remain plausible.
- Add missed findings with the same evidence, remedy, tradeoff and uncertainty fields.
- Rank the actions: implementation details within accepted scope; questions requiring a designated decision owner; dependencies on other responsible people. Identify the owner for every disputed decision rather than deciding for them.

B returns a separate report. B must not edit A's report.

## 3. Coordinator — synthesis and next steps

Reconcile the reports point by point, including disproved findings and unresolved disagreement. Preserve the source references, confirmed facts, uncertainties, costs, preferred resolution, and responsible decision owner. Summarize clearly which conclusions were verified, which failed, and which remain conditional.

Keep the original independent reports and the synthesis separate. Save them only in a project-approved location when writing is authorized; otherwise return them in the response. A project may specify report naming, decision records, issue links or approval procedures; see [PROJECT-POLICY.md](PROJECT-POLICY.md). Commit only when the project workflow and user authorization permit it.

For decisions that change behavior, contract, scope, or product policy, obtain the designated owner's decision before implementation. Apply only authorized changes, follow existing project verification requirements, and independently validate important claims before declaring acceptance. Do not mistake agreement between agents for executed verification or a passed release gate.

## Optional mechanical brief validation

The bundled read-only tool can validate a shared JSON brief and a completed solver report, and render A or B packets without passing earlier reports to A:

- `node scripts/brief.mjs a common.json`
- `node scripts/brief.mjs b common.json completed-a.json`

See [PROJECT-POLICY.md](PROJECT-POLICY.md) for the minimal contract and examples. This checks structure, separation, and distinct option/scenario text, not the truth of evidence, authorization, or actual independence. The method can also be followed manually without Node or the tool.

## Challenge an in-progress claim

Before committing to a costly assumption, isolate the smallest decision and its acceptance criterion. State the falsifiable claim in the coordinator's notes. Give A only the neutral problem and primary evidence. Have B try to disprove the resulting claim with a concrete counterexample after independently checking the contract. During synthesis record which assumption changed, the surviving evidence and the next discriminating check. If the task is only a single adversarial check, label it accordingly instead of claiming a complete two-role run.
