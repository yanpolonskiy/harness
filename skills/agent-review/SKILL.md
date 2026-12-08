---
name: agent-review
description: Independently assess an implementation against acceptance criteria, a specific diff, and validation evidence; return one verdict with findings and limits.
---

# Review an implementation

The reviewer must be someone other than the implementer. Obtain the acceptance criteria, exact version, diff, relevant paths, and validation output. Use existing results when they apply to the current version. Repeat a command when there is a specific reason to doubt its result or the relevant inputs have changed.

1. Trace each criterion from the normal entry point to an observable result. Tie evidence to a test, source location, screenshot, or reproduction. Check failures, retries, and existing data where the change affects them.
2. For UI changes, open a populated screen and exercise the main transition and return path. Check long values, access to the last action at narrow widths, and supported themes. Record the viewport width, data used, and screenshot origin.
3. For each finding, give a concrete scenario, expected result, actual behavior, and smallest corrective change. If the environment prevents checking an essential criterion, identify the missing evidence.
4. Return one verdict for the reviewed version. **Accept** means the criteria are met. **Accept with changes** means bounded corrections are listed along with how to verify them. **Return for revision** means a criterion fails or required evidence is missing. After corrections, check the affected points and explicitly tie the updated verdict to the new version.

Report in this order: reviewed version, criteria and evidence, findings by priority, unverified items, verdict.
