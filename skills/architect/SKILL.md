---
name: architect
description: "Sketch types, signatures, and module structure before code, then stay in the loop while implementation fills in. Use for /architect, 'architect this', 'design this', or non-trivial work where jumping to code would lock in the wrong shape."
disable-model-invocation: true
---

# Architect

Before writing code, trace the systems that the change actually touches, including callers, invariants, ownership, data lifetimes, migrations and the existing verification policy. Sketch at least two plausible shapes (types, signatures, module boundaries and state ownership), and choose the one where each piece of state has one owner, each task has one supported route and callers need to know the least. Redesign instead of patching if workarounds repeat.

For a contested or high-impact design, use a bounded competition:
1. Write one shared brief: intent, constraints, acceptance criteria, existing interfaces, and explicit unknowns.
2. Ask independent reviewers for materially different designs when the runtime actually supports delegation. Give each the same brief and read-only context. If only one agent is available, develop competing designs sequentially and label the comparison as self-review.
3. Compare concrete failure modes, complexity, migration/rollback cost, and how each design could be verified. Prefer the simplest design that meets the contract. Identify what evidence would change the decision.
4. Present a recommendation, rejected alternatives and unresolved tradeoffs. Use the existing decision-record convention if one is required. A contest is not permission to make irreversible changes.

Before implementation, establish the acceptance gate, sequencing of independently verifiable units, and affected paths. Follow the receiving project's approval rules. Planning does not authorize writes to product code, remote branches, production, or new tooling. If implementation is authorized, revisit the design only when new evidence changes an assumption; keep the contract aligned with the code.
