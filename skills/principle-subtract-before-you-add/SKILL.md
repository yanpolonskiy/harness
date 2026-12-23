---
name: principle-subtract-before-you-add
description: "Apply when sequencing an addition, refactor, or rewrite. Remove dead code, redundant validators, and stub references first, then build on the simpler base."
disable-model-invocation: true
---

# Subtract Before You Add

Apply this skill only when explicitly selected. Stay within the requested task and receiving project's rules; do not treat this skill as authorization to change files, access external data, publish, spend CI minutes, merge, or deploy. Report unavailable checks rather than inventing results.

When evolving a system, remove complexity first, then build. Default to subtraction.

Make simplification a continual investment. Leave the design slightly simpler and more capable behind the same or smaller surface than you found it.

- Sequence removal before construction
- Cut before you polish (get to the minimum before investing in quality)
- Design for observed usage, not speculative edge cases
- No speculative validators, parsers, or guards beyond the required contract; preserve boundary checks and safety constraints.
- Simplify prompts (remove redundant instructions, excessive templates)
- When a reference has no novel content, consider removing it only after checking callers, retention requirements, and scope.
