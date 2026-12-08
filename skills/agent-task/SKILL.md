---
name: agent-task
description: Choose and carry out the next steps for a defect, new behavior, architecture question, explanation, or resumed engineering task, with evidence of the result.
---

# Work on an engineering task

Start with the current project's instructions, the user's intended result, and an observable completion criterion. Find validation commands in the project's documentation or CI configuration. Use the related skills by name when needed. If only this skill is installed, carry out the relevant steps below directly.

| Request | Steps | Completion evidence |
|---|---|---|
| Explain behavior | Trace the actual path from input to result and check a concrete example. | An explanation with code references and any remaining gap stated explicitly. |
| Fix a defect | Reproduce it through the normal entry point. Choose a test that distinguishes current from intended behavior, confirm the expected failure, apply the fix, and rerun it. | Results before and after the fix, plus a check of a neighboring scenario. |
| Add behavior | Establish inputs, outputs, and failure behavior. Agree shared contract changes first and update generated artifacts. Implement a complete working scenario. | A passing scenario through the user or programmatic entry point. |
| Choose an architecture | State the decision, cost of error, and constraints. Use `solver-discriminator` for a consequential choice. Record the accepted choice with `agent-decision`. | Selection criteria, rejected alternatives, and a decision record. |
| Resume work | Read the latest `agent-handoff`, then compare the branch, current changes, and validation state. | A concrete next step that can be named and performed. |

Delegate a self-contained part when it has separate file ownership and a completion criterion. Prepare an `agent-brief`. One implementer is usually enough for a local fix. Server and client work can proceed in parallel after the contract is fixed if they own different files and the client can use a test server.

Choose from the models available in the environment according to the project's role policy. Fact gathering and command execution may suit a lighter model. Behavior changes need an implementer capable of taking a failing test to a passing one. Use an independent reviewer for acceptance or a disputed choice. After two attempts that make no progress on a reproducible defect, hand the existing brief, diagnosis, and evidence to the next assignee.

For a change, run targeted validation and then the affected components' CI checks. Before delivery, provide the diff and validation output for `agent-review`. If no independent reviewer is available, state that acceptance is pending. Run full release validation at the release boundary required by the host project.
