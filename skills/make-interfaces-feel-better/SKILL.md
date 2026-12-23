---
name: make-interfaces-feel-better
description: Polish interaction details on existing screens including spacing, icons, targets, response, focus, touch, loading and interrupted motion.
---

# Inspect a control through its full lifetime

Record the current screen in context. Try the action with touch, keyboard and pointer, then repeat rapidly and interrupt it halfway. Inspect idle, focus, hover, pressed, pending, disabled, failure and retry. Preserve the target's position and reserve space for changing labels, counters, icons and spinners. Align icon and text optically. Expand the hit area without overlapping neighbors.

Keep the focus ring visible against every surface. Match nested radii to the inset. Inspect borders and shadows at actual device scale. Use hover only for devices that support it. An exit must restore focus and leave no invisible intercepting layer. Support dismissal and recovery when the keyboard covers an action.

Animate only when it explains continuity. Prefer interruptible transforms or opacity, avoid layout work per frame and honor reduced motion. Check the starting frame, reversal and final state. Compare before and after at the narrowest supported width with long text and failed media. Verify on real hardware before claiming device behavior.
