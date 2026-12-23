---
name: to-spec
description: Turn an existing discussion into a specification without restarting the interview or inventing decisions.
---

# Write a specification from the record

Read the discussion, accepted decisions and current contracts. Extract who needs what and why. Separate agreed behavior, rejected options and unanswered questions. Use the existing glossary. If statements conflict, identify their sources and decision owner instead of silently choosing.

Write a problem statement, outcome, exclusions, actor stories, preconditions, normal and exceptional flows, data lifecycle, permissions, integration boundaries and unresolved tradeoffs. Give each behavior an observable acceptance example. Include retry, cancellation, concurrent edits and recovery when relevant.

Map examples to the highest available test boundary that still distinguishes the regression. Identify required fixtures, dependencies and migration or rollback constraints. Mark gaps explicitly. Return a draft with traceable sources and open questions. Creating tickets, assigning labels or publishing a document requires separate authority.
