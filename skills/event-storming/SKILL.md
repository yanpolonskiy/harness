---
name: event-storming
description: Facilitate event storming to map a business process, discover domain boundaries or reconcile competing actor narratives.
---

# Reconstruct a process from events

Choose a start, an end and a real case. Ask each participant to list facts in the past tense independently. Put events on a timeline, preserving competing accounts as open questions. Mark delays, repeating loops and reversals. Keep screen names and implementation proposals outside the event list.

For each event, identify the actor, command, information required to decide, invariant owner and downstream policy. Distinguish an external notification from a fact owned by this domain. Trace a late or duplicate event, a cancellation and recovery after partial completion. Identify where language, authority or consistency requirements change.

Deliver a timeline and a table with event, command, actor, rule, owner, external dependency and unresolved assumption. Walk backward from the final outcome to expose missing causes. Confirm the vocabulary and disputed boundaries with the responsible participants before turning the map into services or tickets.
