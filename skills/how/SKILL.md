---
name: how
description: "Use for \"how does X work\", code walkthroughs before changing something, and placement / ownership / layering questions (\"where should this live\", \"which package owns this\", \"is this the right layer\"). Explains subsystem architecture, runtime flow, onboarding mental models. Use why for motivation."
disable-model-invocation: true
---

# How

Explain how a named subsystem works, without changing it. State your interpretation of ambiguous scope; the user can redirect.

Trace the entry point, runtime path, state owners, module boundaries, data returned, side effects, failure handling and tests. Prefer current code, the exact revision and locally available documentation. Mark environment behavior that static inspection cannot establish.

If independent read-only delegation is available and fits the scope, give one collaborator the same question and bounded code access; request a senior-engineer walkthrough with evidence at each important step. Otherwise perform the walkthrough yourself. Check important references before presenting findings and never claim an independent review that did not occur.

Lead with a useful mental model, then a concrete request or event flowing through the system. Explain why a module owns the relevant state only when evidence supports that claim; use the why workflow or distinguish observation from inference. Link exact paths, symbols or test results. For ownership questions, explain plausible placement and tradeoffs without implementing them.
