---
name: critique-interface
description: Review an existing interface through a user's task and role. Use when asked for UX criticism, confusing journeys, unclear action hierarchy, role-specific usability review, or evidence-based recommendations before changing a screen.
---

# Critique an interface

Produce a bounded UX review with evidence, a competing explanation, and a testable correction. A request to critique authorizes inspection and recommendations; it does not authorize product edits, dependency installation, or publishing.

## Set the review boundary

Identify one surface, the role using it, the task they must complete, and the point at which success becomes observable. Use the user's scope and current product decisions. If another role changes the journey, walk it separately rather than averaging their needs. Distinguish an experienced operator repeating a task from someone seeing it for the first time.

Read the governing design guidance and trace the selected screen to the components and state it actually uses. Do not treat similarly named tokens, neighboring applications, old mockups, or unaccepted proposals as binding evidence. If the task or role is unknown, state a provisional scenario; ask only when the missing decision prevents a useful review.

## Walk the scenario

Inspect the provided screen or authorized working interface with representative content. Follow entry, recognition of the current state, choice, action, feedback, and recovery. Check:

- Can this role recognize the next action and its consequence without remembering another screen?
- Do grouping, wording, reading order, and visual emphasis support the task's priority?
- Are availability, progress, selection, and completion distinguishable? Can the user back out safely?
- Do error, empty, long-content, and narrow-screen states preserve the same task?
- Can keyboard users locate focus, reach the controls, and understand changed status?

Record the viewport, data, role, and state you inspected. Source code can establish which label or component is used; it cannot establish that a layout is easy to scan. A screenshot cannot prove a working action, keyboard flow, or network recovery. Mark unavailable checks explicitly.

## Separate evidence from interpretation

For each candidate, record:

1. **Observation:** what was seen or traced, with a precise capture or source location.
2. **User consequence:** the step this role cannot complete or must work harder to complete. Label an inferred consequence as a hypothesis; do not claim measured confusion without user evidence.
3. **Counterargument:** the strongest reason the current design could be intentional or suitable. Check surrounding states, role constraints, documented decisions, and an alternative path before rejecting it.
4. **Correction:** one localized change preserving the product's established language and behavior.
5. **Acceptance:** a scenario and observable outcome that would demonstrate the correction worked.

Drop a candidate when contrary evidence resolves it. Keep uncertainty as an open hypothesis with a proposed observation, not a confirmed defect. If several changes are equally plausible because product intent is missing, expose that decision instead of selecting intent for the owner.

## Deliver a decision-ready review

Lead with the largest supported obstacle and the working behavior worth preserving. Use one row per root problem:

| Priority | Role and step | Observation and source | Consequence and confidence | Counterargument checked | Proposed correction | Acceptance scenario |
| --- | --- | --- | --- | --- | --- | --- |

Prioritize blocked completion or costly mistakes before repeated friction, then minor presentation issues. Confidence reflects the evidence, not the strength of the wording. Separate unverified hypotheses from the findings table. Avoid global health scores unless a defined rubric and sufficient evidence justify them.

Finish with inspected states, unverified states, and the next decision or smallest useful validation. Report no supported findings when that is the result. Stop before implementation unless the user has also requested changes; then carry only the authorized corrections into the implementation task. Do not expand one screen review into a repository redesign.

## Example: equipment maintenance

A technician must confirm a completed inspection. Observation: in the provided populated tablet view, the completion action is below an unrelated history panel. Hypothesis: repeated scrolling slows technicians down; no task timing has been measured. Counterargument: the history might be required reading. Check the inspection procedure before proposing a move. If history is optional, propose placing completion after the required checklist. Acceptance: with the same populated fixture at the supported tablet size, the technician can read the checklist result and reach completion without traversing unrelated history; required acknowledgements remain in order. With only a static capture, mark action execution unverified.

## Sources and adaptation

These are original instructions informed by the following inspected revisions. They do not require upstream plugins, detectors, storage commands, scoring, or agent orchestration.

- [Impeccable critique, revision 28f5b646621cecfd9b632d0064ca1f1bd9cb5076](https://github.com/pbakaus/impeccable/blob/28f5b646621cecfd9b632d0064ca1f1bd9cb5076/.agents/skills/impeccable/reference/critique.md): task walkthroughs, design judgment, and evidence provenance.
- [Impeccable audit, same revision](https://github.com/pbakaus/impeccable/blob/28f5b646621cecfd9b632d0064ca1f1bd9cb5076/.agents/skills/impeccable/reference/audit.md): verified technical findings and explicit inspection limits.
- [Improve UI, revision 9cbc21ecaadc099e4ba6478b051b615cbe9d066a](https://github.com/ibelick/skills/blob/9cbc21ecaadc099e4ba6478b051b615cbe9d066a/skills/improve-ui/SKILL.md): local ownership tracing, falsifying candidates, and bounded review authority.
