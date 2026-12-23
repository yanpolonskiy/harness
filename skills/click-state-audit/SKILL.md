---
name: click-state-audit
description: Audit sequences of UI actions for overwritten, stale, duplicated or lost state across controls, navigation and asynchronous responses. Use when individual controls work but their click or touch sequence produces the wrong final state.
---

# Audit interaction sequences

A control working alone is not evidence that a sequence works. Inspect an authorized UI in a disposable test setting with representative seeded data. Do not invoke destructive or live user operations just to test the interface.

## Trace a user intention through state

1. Select a role, route, visible starting state and a concrete intention; record expected persisted state, visible state and enabled actions after each step.
2. Model the transition interface: input, preceding state, guard, pending state, result, next state. Note the owner of each value (UI draft, URL, cache, database, external service).
3. Follow the same operation through adjacent actions: change selection, submit, cancel, navigate back, retry, or switch tabs while an operation is pending. Include alternative orderings, interrupted operations and out-of-order responses when these are possible in the application.
4. Use controllable test doubles or a supported deterministic network/test facility for response ordering. Avoid timing-dependent sleep assertions. Observe the visible state and supported persisted test data; inspect handler code only to explain discrepancies.
5. Compare expected and observed final states against the exact initial state and action sequence. Separate a stale visual display from lost persisted data; a successful response alone does not prove either state is correct.
6. Design a minimal regression test at the nearest stable behavior boundary. Exercise reversal and duplicate-action guards when they matter. A fix should keep all authorized routes and actions intact.

## Deliver the audit

For each reproducible issue: role; entry and initial fixture; action order and response order; expected and observed visible/persisted state; evidence; impact; affected versions; proposed fix and regression test. Label missing browser, hardware, network or service access as unverified. Avoid claiming all paths were covered unless the graph and exercised path count are both available.

Use the project's existing test runner. See the independent [selection-race fixture](references/selection-race.md) for a reproducible method and an illustrative cross-control race; it is not application-specific evidence.

For a simple single-control failure under errors or unusual data, prefer harden-interface. For navigation clarity without inconsistent state, prefer critique-interface.
