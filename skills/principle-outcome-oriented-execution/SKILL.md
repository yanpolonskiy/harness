---
name: principle-outcome-oriented-execution
description: "Apply during planned rewrites and migrations with explicit phase boundaries. Converge on the target architecture; don't preserve smooth intermediate states with throwaway compatibility code."
disable-model-invocation: true
---

# Outcome-Oriented Execution

Apply this skill only when explicitly selected. Stay within the requested task and receiving project's rules; do not treat this skill as authorization to change files, access external data, publish, spend CI minutes, merge, or deploy. Report unavailable checks rather than inventing results.

Optimize for the intended, verifiable end state rather than preserving smooth intermediate states.

**Why:** Keeping every intermediate step fully stable often creates temporary compatibility code that becomes long-lived debt. Converge on the target architecture and prove correctness at explicit verification boundaries.

**Core rule:**
- Prioritize end-state integrity over transitional stability
- Intermediate breakage is acceptable only in an explicitly authorized isolated phase when it is planned, scoped, and reversible; never break required shared or release gates.

**Guardrails:**
- Use this for planned rewrites and migrations with explicit phase boundaries
- Declare where temporary breakage is acceptable
- Keep high-signal checks for actively touched areas while migrating
- Run the receiving project's required static and runtime verification at plan completion; state blocked or unverified checks.
