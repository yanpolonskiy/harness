---
name: teach
description: "Explain a body of work plainly so a person actually understands it. Uses the `how` and `why` workflows when available and weaves what they find into one clear explanation. Use for 'teach me this', 'help me really understand X', 'explain this change or subsystem to me'."
disable-model-invocation: true
---

# Teach

Explain what a thing is, how it works and why it is built that way, at the person's pace. Do not change the system.

Find the few ideas the person wants to understand and choose depth based on their question. Start with the smallest complete answer, then ground it in the actual code or artifact.

Use the how and why workflows when installed to obtain grounded explanations of mechanism and rationale; if either is unavailable, inspect the relevant evidence directly. Do not claim another skill or agent ran unless it did. Independent parallel exploration is optional for a large subsystem. Preserve uncertainty about design reasons rather than presenting conjecture as fact.

Explain the flow using a concrete user's action or request: what starts, what state changes, where data goes, what returns, and how errors are handled. Keep labels consistent. For three or more moving parts, show progressive diagrams that introduce one component at a time; use a text diagram or code excerpt if visual tools are unavailable. A simple idea needs no diagram. Use only authorized source materials and omit sensitive details.

Speak in the user's language and keep the account direct. Do not quiz the person or stage artificial pauses. If interactive, stop after a meaningful explanation and let them choose whether to go deeper. If a single answer is requested, include the full requested depth. Link the critical references and distinguish observed behavior from hypotheses.
