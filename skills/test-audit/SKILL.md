---
name: test-audit
description: Audit a test suite for duplicates, fragile implementation assertions, hidden gaps, and low-value coverage. Use when asked to assess existing tests or to decide whether another regression test adds evidence.
---

# Audit tests by surviving regressions

Work within the receiving project's required verification policy. Do not delete tests, lower coverage or weaken assertions merely to make a run green. Use local isolated fixtures; review-only requests do not authorize code changes.

## Before adding a test

Identify the behavior or contract, the meaningful observable failure it must catch, and the strongest boundary where it can be demonstrated. Search existing coverage by behavior, not by file name. If an existing test already exercises the same failure and boundary, strengthen it rather than add another. A second test belongs at a different layer only if it guards a distinct failure.

## Inspect the tests

- Map tests to behavioral contracts, grouping duplicates and finding uncovered states.
- Prefer assertions on externally observable outcomes, state or documented interface rather than private helper shape or exact internal ordering unless those are intentional contracts.
- Compare real code paths against doubles and fixtures; test the actual integration boundary when a mock conceals durability, parsing, retry, authorization or lifecycle behavior.
- Identify tests that cannot fail when the stated behavior breaks, tests asserting tautologies, snapshots full of noise, and tests relying on nondeterministic time or shared state.
- Examine setup/teardown, resource isolation, flakiness, and case-specific assertions. Check that normal and exceptional outcomes remain distinct.

## Prove and report

Run the existing required suite and relevant targeted cases. In a clean isolated checkout, make a minimal reversible mutation that breaks the claimed contract, verify the expected test fails for that reason, then restore and rerun. Do not mutate production, user data or unrelated files. If independent mutation proof is unavailable, state that limit; it is not evidence that a test is useless.

Produce a table of contract, current coverage, distinct regression, proof, and disposition (keep, strengthen, merge, consider removal, or add). For merges/removal list the surviving assertions and failed-before/passed-after evidence; never infer equivalence from similar names or coverage percentage. Changes require appropriate user/task authority and rerun of mandated checks. Report uncovered risks separately from redundant tests; a useful test audit maximizes confidence, not deletion count.

## Authoring and subsystem sweeps

Before writing or changing a test answer four questions. What behavior must survive? Which realistic regression must fail? Why would existing checks miss it? Which test owns this contract? If one answer is missing, investigate first. For test-first work show the failing assertion before the change, then rerun the same case after it.

For a whole subsystem, pin the revision and inventory each file, test helper, fixture, existing failure and test-only production seam. Group by observable contract and assign one owner per group. Audit in small batches. Keep unique negative, compatibility, recovery and integration checks. Require independent failure evidence from the surviving test before dropping redundant proof. Never remove a production seam until all real callers and remaining tests are accounted for. Compare the final inventory, failure list and required suite to the original. Report unresolved candidates separately from accepted removals.
