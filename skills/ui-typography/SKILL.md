---
name: ui-typography
description: Audit or implement UI typography for visible labels, prices, prose, numbers and responsive layouts.
---

# Read the rendered text

Use the project's locale and font assets. Establish a small hierarchy by purpose. Inspect actual glyphs, fallback metrics, baselines, numeral styles and line height with ascenders, descenders and diacritics. Align comparable numbers with tabular figures. Check optical centering with the chosen face rather than assuming a centered line box centers the ink.

Use locale-aware quotes, dashes, minus signs, grouping separators and spacing. Keep units attached to values when they fit. Permit wrapping for long names and untranslated strings. Avoid orphan punctuation, clipped descenders and truncation of essential actions. Keep machine-readable identifiers copyable.

Test enlarged text, narrow screens, high contrast, fallback before font load and all themes. Measure contrast on the actual background including images and gradients. Compare screenshot and accessible name. For an audit, record each failing string, location, condition, impact and correction.

In JSX distinguish literal text from an expression. A nonbreaking space in text can be written as &nbsp; while a JavaScript string needs the Unicode character or its escape. Check the rendered result for leaked entities. Use a mathematical minus for a displayed negative value where appropriate, an en dash for ranges and the locale's preferred quotation marks. Verify OpenType features such as tabular figures in every fallback font.
