---
name: carry-approved-design
description: Transfer an approved UI design into the working application without losing its agreed appearance or existing behavior. Use when implementing an accepted mockup, reconciling local and shipped screens, carrying a design across branches, or checking whether a redesign actually reached the target build.
---

# Carry an approved design into the application

Treat explored, approved, implemented, and deployed as different states. A polished screenshot, a local commit, and a passing test do not establish approval or deployment. Start with one screen and the exact design that the responsible person accepted.

This skill needs no other installed skill. Use it for faithful transfer and reconciliation. Use an open-ended design exploration when the direction is still undecided; do not silently redesign an accepted screen. A disposable prototype can demonstrate a proposal but is not evidence that the application contains it.

## Inputs and source of truth

Obtain the target screen and user flow, the accepted reference and its version, the approval record or explicit instruction, the target branch or build, and the behavior that must survive. Inspect current source and a rendered populated screen.

Build a small evidence table:

| State | Evidence to record |
|---|---|
| Explored | Prototype, screenshot, or source revision; identify alternatives that were not selected |
| Approved | Exact reference and the instruction accepting it; list any accepted exceptions |
| Implemented | Files and revision containing the transfer; identify local uncommitted changes separately |
| Delivered | Target build or deployment evidence, when available; otherwise state that delivery is unverified |

Resolve ambiguity only where it changes the transfer. If approval cannot be established, identify the competing versions and obtain the missing decision before changing disputed visual choices. Continue independent inspection of existing behavior. Do not select the newest artifact merely because it is newer.

## Extract the accepted differences

Compare reference and target using identical content, selection, viewport, and theme. List the observable deltas: grouping, ordering, alignment, typography, wrapping, icons, selected state, spacing, scroll containers, and responsive transitions. Distinguish an intentional difference from missing implementation.

For each delta, record the source reference and intended target behavior. Include what must stay intact: destinations, state transitions, accessible names, keyboard operation, initial focus, focus return, background scroll lock, Escape, and selection-to-scroll behavior where applicable.

If the reference is static, do not infer unspecified interaction changes from its appearance. Retain the application's established behavior or clarify a conflict that prevents the approved result.

## Transfer the smallest coherent change

Implement the accepted deltas using the application's components and tokens. Bring over the composition and semantics rather than copying an entire experimental file with unrelated scaffolding. Account for the target's current data model and integration points.

Do not call a design transferred after copying CSS alone. Trace the real route to the component, confirm it receives the expected data, and verify that the running build uses those files. When moving work between branches, compare their actual content and existing fixes before applying a patch.

## Compare the rendered result

Open the target build through the normal entry point. Match the reference's content and viewport, then check a long-content fixture and a narrow supported screen. Inspect all supported themes affected by the transfer. Verify the previously listed behavior, including the final item or action inside a sheet and return to the originating screen.

For every accepted difference, record **matched**, **intentional exception**, or **unresolved**, with a screenshot or reproduction. Use relevant existing checks and add a focused behavior check only when the change needs one. Static screenshots cannot establish focus management or navigation behavior.

If a visual discrepancy appears, correct that discrepancy locally and recheck affected variants. Do not replace the chosen design with an alternative in order to make implementation easier.

## Example: a category sheet

An experimental local revision uses two columns of compact, text-only categories. Another reference uses a single list with category icons, a selected marker, grouped tea navigation, and a separate secondary destination. The owner approves the second version.

Transfer the second version's grouping and selection behavior, even if the first revision is already committed locally. Keep a long category name intact and the final destination reachable. Verify opening focus, selection, scrolling to the destination, Escape, and focus return. Report the exact target revision; deployment remains unverified until there is evidence of that build running.

This example adapts a recorded divergence; it is not a universal rule that category sheets must use one column.

## Completion and evidence

Stop when every agreed delta is matched or has an explicitly accepted exception, the protected behavior works, and the result is tied to a specific target revision or working tree. Deliver the source-state table, concise before/after evidence, validation results, and remaining delivery limits. If approval, access to the target, or essential behavior evidence is missing, name that blocker and do not claim complete parity.
