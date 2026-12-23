---
name: theme-contract
description: Design or audit a multi-theme design system's semantic tokens, component variants, mode coverage and behavioral parity. Use when introducing a dark or alternate theme, separating shared state semantics from visual presentation, or preventing themes from losing controls and states.
---

# Keep themes visually distinct and operationally equivalent

Start with the current product and accepted visual directions. A theme may change typography, density, materials, spacing, layout, illustration and color; it must not silently change what a user can do.

## Build a contract

- Inventory representative screens and roles, each user action, guard, interaction state, route and empty/error state. Reuse the owner of behavior across themes rather than duplicating handlers.
- Establish semantic tokens for background, foreground, surface, border, accent, focus, critical action and distinct operational statuses. Keep primitive palettes separate from semantic aliases, and introduce component tokens when a semantic role needs a local variation. Use explicit token values per supported mode; do not mechanically invert a light palette.
- Resolve theme inheritance using the project's actual renderer. Check missing values, transient mixed-theme state, fallback to old assets, hydration and persisted preference behavior. Avoid assuming CSS variable existence proves an effective rendered value.
- Document typography (family/fallback, weight, type hierarchy, numeric alignment, wrap), contrast and non-color status cues. Theme-specific decoration is optional and must not override focus rings, hit targets, labels or contrast. Assess text at long translations, zoom and actual viewport sizes; test both light and dark modes if supported.
- Preserve core interactions across the theme matrix: all roles and routes, each available action and disabled reason, loading, error, empty and populated states. Compare semantic outcomes rather than pixel equality. For visual checks use the same fixture, viewport, state and asset build. Include any approved role-specific differences in the contract.
- Prefer stable tokens/shared components for changes; per-theme variants may rearrange the same controls. If new product data or a different action is proposed, separate it from theme work and obtain a product decision.

## Deliver evidence

Provide the token/mode matrix, intended exceptions, state-and-action parity matrix, rendered comparisons for key screens, known missing evidence, and regression coverage. Separate fixture or static token validation from real-device, browser and accessibility testing. Do not claim functional parity on the basis of screenshots; verify visible controls and actions at the supported behavior boundary.

Use project-specific runners; no design platform is required. A portable [theme matrix example](references/theme-matrix.md) demonstrates independent token and behavior checks.

For dark mode, inventory surface elevations, text, controls, muted and disabled states, outlines, focus, selection, imagery and chart colors. Check foreground contrast over the composited background. Inspect system preference, a saved manual override and the first paint after reload. Keep native controls, browser chrome and overlays consistent. Test both color schemes with enlarged text and reduced motion.
