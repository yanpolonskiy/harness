---
name: design-dense-workflows
description: Improve repeated operational work in populated forms, queues, schedules, catalogs, and tablet screens. Use when staff scroll too much, related controls are separated, actions compete, a screen wastes space, or a denser layout must preserve readable states and reliable touch targets.
---

# Design a dense working screen

Optimize completion of a repeated task, not the number of controls that fit in a screenshot. Reduce unnecessary travel, scrolling, and repeated interpretation while preserving readable content and safe action targets.

This skill works independently. Its scope is operational arrangement and interaction density. It does not choose a new brand direction, transfer an approved mockup, or build a disposable concept for its own sake. Respect an established layout contract; identify any proposed change that exceeds it.

## Establish a representative task

Inspect the normal entry point and the populated screen. Obtain the operator's next action, repeated sequence, device and input method, expected item counts, long labels, and meaningful states. Use representative data rather than an empty demo.

Write one concrete task, such as “find job 184, update its parameters, and send it to the queue.” Record the current sequence: required taps, navigation changes, scrolling, and where the operator must compare values. Separate observed problems from assumptions. Record task time or error rates only if you actually measured them.

Identify the main action, secondary actions, irreversible actions, and recovery. List invariants: data and totals, state labels, disabled conditions, keyboard order, focus, touch targets, and visibility of the last action. Use the project's target-size requirements; do not infer hit area from icon size.

## Compare two arrangements on the same workload

Hold the content, item count, state, viewport, and task constant. Compare arrangements that change useful relationships rather than just padding:

- A single ordered column versus adjacent groups of parameters at a width that supports comparison.
- A large repeated summary versus a compact summary beside its reuse action.
- A full secondary action competing with the main action versus a quieter control with the same accessible name and reliable hit area.
- Catalog and working selection separated by navigation versus a visible selection summary alongside the catalog.

For each arrangement, name what becomes visible together, what scrolling or travel is removed, and what new risk it introduces. Prefer the one that improves the stated task while keeping states and recovery clear. If there is no measured timing evidence, describe the observed reduction in steps or scrolling rather than claiming a productivity percentage.

## Compact relationships before controls

Put values that must be compared or edited together in one group. Move repeated context close to its action. Remove redundant containers and empty space before shrinking type or targets. On wide screens, use columns to relate information; on narrow screens, preserve a meaningful reading and focus order.

Give the primary action a stable location and stronger hierarchy. Keep a competing secondary action quieter and sufficiently separated to prevent accidental activation. A small visual icon can sit in a larger hit area, provided it has an accessible name and does not overlap another target. Preserve undo, disabled states, and busy or offline feedback.

For a queue, retain visible item identity, elapsed time, urgency, and the next action. Use aligned numbers and explicit state labels; urgency must remain distinguishable without color. For a schedule, keep the date, person, role, and assignment legible together. For a catalog or tablet order, keep quantity, price, selection summary, and total connected to the operation they affect.

Do not hide essential information behind hover, truncate the identifier needed to choose the right item, or make every panel independently scroll. A fixed action area must not cover the last row, error, or focused field. Account for keyboards, short landscape screens, and safe areas when those affect the supported device.

## Exercise the working states

Implement the selected arrangement in the actual screen or a runnable representation of the same task. Check the original fixture and the cases the layout can break: long labels, many items, empty data, validation errors, disabled or busy actions, offline states, and urgent or recently changed rows as applicable.

Inspect supported narrow and wide layouts. Exercise the repeated operation, recovery or undo, and return navigation. Measure target dimensions and spacing where density changed. Check the last action and row, focus visibility, reading order, and any neighboring screen sharing the edited component. Record actual viewport, state, commands, and outcome.

## Example: a repair intake tablet

A service form stacks parts, previous job, parameters, and a large pair of equally weighted submission buttons. Staff repeatedly scroll back to compare the selected parts with the parameters.

Compare A, a compact single column, with B, parts and previous-job reuse on the left and parameters on the right, using the same ten-part fixture and tablet viewport. Choose B if the paired values remain readable without horizontal scrolling. Keep the primary “Send job” action prominent and “Save draft” quieter with separate hit areas. On a phone, restore one logical column. Do not shrink targets to preserve two columns.

For the queue's undo action, a smaller visual plate may reduce competition, but keep the required hit area, accessible label, busy rules, and undo result. Inspect the active row and the row immediately after undo; an attractive idle state alone does not prove a safe change.

This example is an adaptation outside the source product, not a historical benchmark.

## Completion and evidence

Stop when the representative task completes with the documented layout improvement and all protected states remain usable on the supported devices. Deliver comparable before/after views on identical data, the changed task sequence, target measurements where relevant, and any unresolved limitation. If the screen has not been exercised with real populated states, report the result as a proposal rather than a verified workflow improvement.
