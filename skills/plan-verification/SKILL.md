---
name: plan-verification
description: Plan and run the repository's mandatory verification floor for a change or release, then add checks justified by risk. Use when choosing required checks, defining a verification policy, assessing coverage across layers, or proving that failures, skipped checks, and blocked prerequisites cannot count as a pass.
---

# Plan verification that cannot silently shrink

The repository defines a mandatory floor. The agent may add checks for a particular change; it must not remove requirements because a command is slow, inconvenient, or unavailable. Choose what to verify from changed behavior and boundaries, not only file extensions.

This skill is independently installable. Its bundled CLI needs Node.js and Git; individual commands need the receiving project's tools. It does not require the other skills, hooks, a particular CI provider, or a prescribed development workflow. Planning and execution evidence do not replace independent review or establish that a deployment happened.

## Establish what needs proof

Read the receiving project's instructions, existing CI and check commands, acceptance criteria, and changed code. Identify the comparison base and the revision or working tree being checked. Trace the behavior through the layers it affects: types, generation, logic, persistence, consumers, UI, and built artifacts.

Read [Check types](references/check-types.md) and choose applicable evidence. Existing requirements remain mandatory even when a smaller targeted check would be useful during development. A regression fix needs evidence that distinguishes the failure from intended behavior; a successful lint run alone cannot provide it.

## Read or define the repository policy

The receiving Git root owns `.agent-harness/verification.json`. Preserve an existing policy. When establishing one, use the project's actual commands and account for their prerequisites and exit behavior; do not copy unavailable example commands into it.

Adapt the [starter policy](references/example-policy.json) to your commands and paths. A minimal version 1 policy looks like this:

```json
{
  "version": 1,
  "checks": {
    "unit": {
      "purpose": "Verify observable behavior with the repository's unit tests",
      "command": ["node", "--test", "tests/behavior.test.mjs"]
    },
    "artifact-smoke": {
      "purpose": "Check the built entry point using the repository's smoke script",
      "command": ["node", "tools/smoke-artifact.mjs"]
    }
  },
  "baseline": ["unit"],
  "changes": [
    {
      "name": "Runtime and packaging",
      "paths": ["src/", "package.json"],
      "required": ["artifact-smoke"]
    }
  ],
  "release": ["artifact-smoke"]
}
```

This illustrates the schema, not commands supplied by the skill. Replace both commands and path rules with real receiving-project checks before using it. Each check has a nonempty purpose and an argv array. `baseline` is nonempty. Every required ID must exist in `checks`. A rule path is an exact repository-relative file or a directory prefix ending in `/`; it is not a glob. All matching rules contribute their requirements.

Cover generated outputs and their inputs, shared components and their consumers, migration files and database behavior, build configuration, tooling, and documentation as applicable. Path rules identify a minimum, not the entire behavioral impact. A shared-library edit may justify additional consumer checks even when they are not inferred by a path rule.

## Inspect the plan before execution

From the receiving repository, replace the quoted skill path with the installed directory, and `main` with the actual comparison ref:

```sh
node "/path/to/plan-verification/scripts/verify.mjs" plan --base main
```

The CLI finds the receiving Git root even when invoked from a subdirectory. Changed paths include merge-base-to-HEAD changes and staged, unstaged, and untracked work. Renames and deletions retain both sides for selection; later edits must not cancel an earlier affected path out of the plan.

The required set is the union of baseline, every matching change rule, and explicit additions. An unmatched path or a change to the policy selects all registered checks. `--release` adds release requirements to this same union; it does not replace the ordinary floor.

Inspect the required IDs and printed reasons. Add risk-driven checks by registered ID, repeating `--add` as needed:

```sh
node "/path/to/plan-verification/scripts/verify.mjs" plan --base main --add artifact-smoke
node "/path/to/plan-verification/scripts/verify.mjs" run --base main --release --add artifact-smoke
```

`artifact-smoke` must be a defined check. There are no removal or skip switches. A plan identifies requirements; it does not count them as executed. If a necessary check is missing, add a real command and purpose to the repository policy through its normal change process, then inspect the resulting plan again. Do not weaken the policy during a run to obtain a pass.

## Execute and classify the evidence

Run commands only against the intended local or isolated test environment; do not use production mutation as verification. The CLI executes argv arrays at the receiving Git root without a shell. Shell expansion, pipelines, redirects, and inline environment assignments are not interpreted. Use an existing script as the command when setup or several steps are needed, and make that script propagate failures.

A successful aggregate exit requires every required command to have actually passed. A nonzero command exit is not green; exit 77 means skipped or blocked. Missing executables and unavailable prerequisites are blocked, not successful. Restore prerequisites or leave the result incomplete; do not replace a failed integration test with a passing unit test.

**Trust boundary:** the runner observes process results. A wrapper that exits zero after missing dependencies, inner skips, ignored failures, or an empty test selection can misreport success. Audit command behavior when registering it: missing services, disabled suites, absent generated artifacts, and failed inner commands must produce nonzero exits. Test fixtures can prove that behavior; logs saying “skipped” inside a zero-exit command are not enforced automatically by the runner.

When admitting a committed candidate, run `run --base <integration-ref> --receipt <unused-absolute-path-outside-worktree>`, with `--release` if required. Validate the evidence with `verify-receipt --base <same-ref> --receipt <same-path>` and identical profile/additions. Receipt creation and validation require a clean committed tree and bind the receipt to the exact candidate SHA/tree, comparison commit, changed paths, policy and runner digests, selected commands, and outcomes. Dirty worktree runs without a receipt remain supported for development, but cannot supply candidate-bound evidence. The receipt is local unsigned evidence, not an attestation; review/protect the policy, runner and evidence file independently.

For checks that must demonstrate test execution rather than only process exit, set `requireTests: true` in their check definition. The check wrapper must write a fresh JSON result to the file indicated by `AGENT_HARNESS_CHECK_REPORT`, with nonnegative integer `passed`, `failed`, and `skipped` counts obtained from the actual test runner. Zero passed tests, any failures/skips, invalid/missing report or nonzero exit cannot produce a passing result. This does not independently validate a dishonest wrapper.

Keep the checked inputs stable during execution. After changing code, policy, or generated files, update the plan and rerun the requirements affected by the new inputs. Record what version each result applies to.

## Example: a persistence-backed endpoint

An endpoint adds a database field and changes its response. The repository baseline requires types and lint. Path rules add generation drift, unit tests, real-database tests including migration, and contract checks. The change also affects a separate consumer, so add its registered consumer check even if the existing path rules omit it.

If the database service is unavailable, the database command must fail or report blocked with exit 77. Types, lint, and units may pass, but the overall verification remains incomplete. Starting the isolated database and rerunning the required command can resolve the blocker; deleting its requirement cannot.

## Completion and report

Finish with the required check IDs and reasons, added checks and their risk basis, commands and outcomes, checked revision or working tree, and remaining gaps. Claim verified completion only when every required command has passed on the relevant inputs and the evidence addresses the acceptance criteria. Report failure, skipped, blocked, or unverified explicitly when that condition remains. Planning alone ends with a reviewable plan, not a pass claim.
