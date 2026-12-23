---
name: reliability-review
description: Review failure handling, concurrency, retries, message delivery, data invariants, and operational limits before accepting a change. Use when auditing reliability or loss, duplication, timeout, overload, or restart behavior.
---

# Review reliability

This is a review method, not permission to run against production. The receiving project's required checks, data rules, incident process, and authority stay in force. Work in a local or isolated environment with synthetic data. Report failures and evidence; fix only when requested.

1. State the operation, actors, authoritative storage, observable success, failure and retry semantics. Describe what must never happen (lost updates, duplicate side effects, inconsistent ownership) and what eventually must happen. State any explicit SLO or delivery guarantee; do not invent one.
2. Follow the actual path across boundaries: request, transaction, response, outbox/broker, consumer, durable acknowledgement, and dependent services as applicable. Mark which state survives a crash and distinguish a successful effect from a successful acknowledgement.
3. Build a small failure matrix for relevant boundaries: response lost after commit; repeated delivery or user action; two concurrent owners; cancellation or timeout before and after the effect; process restart; stale/read-only dependency; extended outage; queue saturation and large input. For each, name the invariant, a concrete interleaving or event order, expected observable outcome, actual evidence, and unknowns. Do not test hypothetical branches that do not exist.
4. Check whether retry safety is actually enforced at the owner of the side effect, not merely in UI state or a transient cache. Look for an atomic condition or persisted identity, bounded waiting/retries with cancellation and jitter where appropriate, coherent error/ack contracts, backpressure, resource and queue bounds, compatibility during mixed versions and recovery after partial failure. Distinguish application guarantees from those supplied by storage, transport or infrastructure.
5. Exercise the risky paths with deterministic tests, a sandboxed replay or fault injection at the real authority boundary. Include the healthy control, deliberately fail the dependency or break the invariant, and prove that the check can go red. Use available tools; never claim an unavailable check ran. Use formal models only where they help, and label results as model evidence.
6. Inspect diagnostics: correlation identity, evidence of dropped or deduplicated work, bounded logs, redaction, and enough metrics or runbook detail to distinguish recovery from permanent loss. No secrets or personal data in artifacts.

## Report

For each finding give the scenario, violated property, impact, exact evidence, and remediation or reason for deferral. Mark tested, source-inferred, or unknown independently. Separate adversarial input/exploitation (security review) from accidental concurrency, retries and failure. Say whether the supplied evidence supports acceptance; never equate unit tests or an isolated model with live-system proof.

## Evidence by failure point

For every changed state transition name the invariant, writer, observer, durability boundary and compensation. Try interruption just before and after each commit, lost acknowledgements, stale reads, duplicate deliveries, opposing lock order, queue saturation and dependency recovery. Check deadlines, cancellation, bounded retry, resource release, observability and restore behavior. For each finding give the triggering sequence, location, impact, mitigation and a regression probe. If none are confirmed, say which paths were inspected and what remained untested.

Check how stale a reader may be and which authority enforces the invariant. Budget per-request work and retry amplification under overload. Bound queue growth and recovery time. Trace old and new schemas during a rolling update, including replays from older producers, partial backfills and rollback. Identify the alert, operator action and recovery proof for each irreversible failure.
