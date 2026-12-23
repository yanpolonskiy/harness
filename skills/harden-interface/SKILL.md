---
name: harden-interface
description: Check and, when requested, repair an interface under edge conditions. Use for offline or slow-network behavior, uncertain save outcomes, duplicate submissions, long text overflow, empty and failed states, interrupted interactions, keyboard focus, and recovery after interruption.
---

# Harden an interface

Make the selected task usable when data, connectivity, or interaction departs from the happy path. An audit request produces evidence and recommendations. A repair request also authorizes focused implementation within the requested surface; preserve established product behavior and contracts.

## Map the task and its authority

Identify the user action, the state that confirms completion, and the existing owner of requests, persistent data, and focus. Read the relevant contract and project guidance before changing behavior. Determine whether the action only reads data or can create an external effect. Inspect existing retry, reconciliation, and duplicate-prevention behavior rather than inferring it from a disabled button.

Use local fixtures or an authorized test environment. Do not create real purchases, send messages, delete user data, or simulate failure on production to exercise a state. If the required environment is unavailable, inspect source and report the runtime gap.

## Build a small state matrix

Choose states that can alter this task, with realistic data and an observable expected outcome. Do not generate an exhaustive matrix of irrelevant combinations.

| Condition | Questions to verify |
| --- | --- |
| Initial, empty, filtered empty, loading | Does the user know what is happening and what action is available? Can unrelated work continue? |
| Slow response, offline before action, timeout | Is input preserved? Is the state truthful? Is recovery possible without retyping? |
| Request sent, response lost | Is completion unknown rather than declared failed or successful? Can the existing contract establish the result? |
| Repeated activation, stale response, concurrent change | Can duplicates or stale UI occur? Are conflicts explained without silently overwriting work? |
| Validation, expired session, denied permission | Is the explanation local and actionable, with safe restoration after the condition is resolved? |
| Long and unbroken text, large values, supported scripts | Do wrapping and layout preserve identity, essential values, and reachable actions? |
| Keyboard, enlarged text, dialog, rerender | Is focus visible, ordered, retained or deliberately restored? Are status changes perceivable? |
| Interrupted drag, navigation, background and return | Does the control leave its transient state and accept the next interaction? Is retained work still coherent? |

Keep text and locale checks within the product's supported scope. Use representative expansion and scripts instead of assuming every language has a fixed expansion ratio. Essential text must remain accessible when visually truncated; do not shrink it to hide overflow.

## Treat uncertain outcomes explicitly

Distinguish a read failure from a mutation whose response disappeared. A timeout does not establish that the server rejected the mutation. Do not offer blind automatic resubmission for an operation that can create a second effect.

Use existing status lookup, operation identifiers, or documented idempotent retry semantics to reconcile. Preserve the same operation identity when the contract requires it. While uncertain, show the uncertainty and the available safe next step. Do not present invented success, roll back a possibly committed operation as if it never happened, or imply that disabling a button provides server-side duplicate protection.

If the contract cannot resolve the outcome, report the limitation and the required product or API decision. Stop that behavioral change rather than inventing a queue, retry policy, merge policy, or success state. Other independent presentation corrections can proceed within scope.

## Apply a focused repair when requested

Reproduce the confirmed failure first. Change the existing owner instead of patching symptoms in several components. Preserve entered values on recoverable errors. Cancel or disregard stale reads according to the existing model, without treating request cancellation as proof that a mutation did not complete.

Use content-driven sizing and wrapping before arbitrary clipping. Keep the primary action reachable with long labels and enlarged text. Keep focus visible while pending, associate validation feedback with its field, and move focus only when the next task requires it. On closing a dialog, return focus to its trigger or a meaningful successor if that trigger no longer exists. Avoid stealing focus on background updates.

For custom pointer controls, exercise cancellation, lost capture, release outside the control, and window blur. Verify the next drag or tap works. A narrow viewport screenshot alone does not demonstrate touch behavior.

Add the smallest meaningful regression for a confirmed behavior defect using the project's existing test approach. Do not install a new testing stack merely to complete this pass. Follow project-required checks and inspect the repaired screen with the same data and conditions as the reproduction.

## Show the result and stop

Deliver the state matrix with each relevant row marked observed, source-inspected, or unverified. For repairs, include the before/after behavior, changed owner, validation evidence, and remaining contract limitations. Name the engine and input method for interaction checks; distinguish emulation from a physical device. Do not claim general offline support from one recovered request.

Stop when the scoped failures have a safe, verified result or a clearly identified unresolved dependency. Keep unrelated redesign, new offline infrastructure, and broad accessibility certification outside this pass.

## Example: parcel collection

A collection kiosk sends a release request, then loses the response. In an authorized fixture, show that completion is unknown. If the API supports lookup by operation ID, reconcile that ID and show the recorded result; retry only under its documented duplicate-prevention rules. Also try a long recipient name and return from the confirmation dialog by keyboard. Acceptance: no second release is created, the full recipient identity remains available, and focus returns to the collection action. If lookup and safe retry are absent, report the contract gap; a local spinner or disabled button cannot resolve it.

## Sources and adaptation

These are original instructions informed by inspected upstream material, with additional emphasis on truthful uncertain outcomes and contract-bound recovery. No upstream tools or plugins are required.

- [Impeccable harden, revision 28f5b646621cecfd9b632d0064ca1f1bd9cb5076](https://github.com/pbakaus/impeccable/blob/28f5b646621cecfd9b632d0064ca1f1bd9cb5076/.agents/skills/impeccable/reference/harden.md): extreme content, network and error states, interrupted gestures, and accessibility resilience.
- [Impeccable audit, same revision](https://github.com/pbakaus/impeccable/blob/28f5b646621cecfd9b632d0064ca1f1bd9cb5076/.agents/skills/impeccable/reference/audit.md): verification in context and the limits of rendered and synthesized interaction evidence.
- [Improve UI, revision 9cbc21ecaadc099e4ba6478b051b615cbe9d066a](https://github.com/ibelick/skills/blob/9cbc21ecaadc099e4ba6478b051b615cbe9d066a/skills/improve-ui/SKILL.md): scope, governing owners, and checking counterevidence before prescribing a correction.
