---
name: verify-preview-parity
description: Verify that an editor preview matches what the audience actually sees. Use when content looks different after saving, preview and feed disagree, image crops or themes drift, dates and schedules are misleading, or list and detail views render inconsistent information.
---

# Verify preview and audience parity

Follow one content item from its editor state through preview, saved representation, audience list, and detail view. Match meaning, imagery, and presentation rules while accounting for deliberate differences between surfaces.

This skill needs no other installed skill. It checks a content rendering chain, not a general redesign or faithful transfer of a mockup. A static prototype cannot establish parity with the real audience path. Do not publish, send, or expose a draft to real users solely to perform the comparison unless that action is authorized.

## Fix the comparison inputs

Obtain the editor route, actual audience routes, content identifier or isolated test fixture, supported themes and viewports, and the expected publication or visibility rules. Identify which data is an unsaved draft and which is the saved version. Use a test environment or an existing authorized item when a live publication would otherwise be needed.

Choose a representative item containing a long title, body text, image with a recognizable focal point, and scheduling fields where supported. Add a no-image or incomplete-draft case when those states matter. Record the exact input values, selected crop, time zone, recurrence, all-day or timed state, and audience context.

Trace the data and rendering path. Find the audience component, mapper, image variant selection, theme wrapper, and schedule formatter. Confirm that the preview uses the audience component where practical. Shared code helps prevent drift but does not prove parity: draft mapping, props, container width, inherited styles, and persisted media can still differ.

## Compare one item across surfaces

Use the same content version and equivalent audience context for each comparison. Record intentional surface differences before marking discrepancies.

| Concern | What to compare |
|---|---|
| Text | Title, body, whitespace, supported formatting, truncation and expansion rules |
| Images | Selected asset, generated size variant, focal point, crop or frame values, aspect ratio, and missing-image behavior |
| Theme and container | Audience theme rather than editor-shell theme, inherited typography, width, spacing, and contrast |
| Dates and schedule | Display date, recurrence, all-day or explicit time, time zone, and visible wording |
| Visibility | Draft, scheduled, published, expired, or audience-restricted state according to the product's actual rules |
| Interaction | List-to-detail destination, expanded content, return path, and image or link behavior where relevant |

List and detail need not be pixel-identical. A feed may truncate text or use a smaller image, while detail expands it. Their values and policies must agree. Distinguish an event's intended time from a technical storage or publication timestamp; do not introduce a clock time simply because an internal date has one.

When a draft lacks required fields, verify clear placeholders or an incomplete state. Do not silently fill missing values in the preview and then claim those values will be published.

## Exercise edits, persistence, and audience rendering

1. Open the editor and preview using the fixed fixture. Inspect the audience theme independently of the editor's theme. Capture the selected crop and schedule inputs.
2. Change one meaningful field at a time: title, body, crop, date, time, or recurrence. Confirm that the preview reflects that field without losing unrelated input.
3. Save in an authorized test context, reload, and compare the persisted values. Open the actual audience list and detail path with the same record and visibility context.
4. Check each relevant theme and at least the narrowest supported audience width. Use additional widths where crop, wrapping, or container behavior changes. For scheduling, check the meaningful boundary or recurrence occurrence using a controlled clock if the environment supports one; do not wait for real users to encounter it.
5. For each mismatch, identify the first divergent value or rendering rule. Correct the mapper, component props, crop data, theme scope, or formatter at that boundary. Recheck the affected surfaces and a neighboring state.

If the scheduled item should be hidden at the comparison time, record that expected absence. Use an isolated eligible time or preview context to inspect its audience rendering. Hidden content is not itself a rendering mismatch.

## Example: a workshop announcement

Use one test announcement: “Repair your bicycle: brakes and gears,” a landscape photo with the instructor at the left edge, a selected focal point, Friday's date, and an all-day setting. The editor uses a light shell; the audience supports dark and light themes.

The preview should use the selected audience theme and the same feed-card crop policy as the audience list. Detail may show a larger image, but must preserve the intended subject using its defined framing policy. An internal date normalized to noon must not produce “12:00” when no time was entered and the product displays no time for all-day content.

Save and reload the test item. Compare preview, feed, and detail using its actual identifier. Then change it to a timed event with an explicit time and verify the product's chosen display policy across all surfaces. Finally remove the photo and confirm that stale image spacing or an old crop does not remain.

This is a transferable adaptation, not a historical source item or an instruction to apply one date-display policy to every product.

## Completion and evidence

Stop when the same item's draft, persisted values, preview, list, and detail agree under the documented policies for the relevant themes, crops, and schedule states. Deliver a compact matrix of surfaces and cases with **pass**, **intentional difference**, or **unverified**, plus screenshots or reproductions and the tested revision. Name any audience route, media processing step, or schedule boundary you could not check. Do not claim parity solely from shared components, editor screenshots, or mapper tests.
