---
name: principle-guard-the-context-window
description: "Apply when context is filling up: large outputs, long files, repeated reads, fan-out planning. Route bulk to authorized subagents when available; keep summaries in the main thread, not raw payloads."
disable-model-invocation: true
---

# Guard the Context Window

Apply this skill only when explicitly selected. Stay within the requested task and receiving project's rules; do not treat this skill as authorization to change files, access external data, publish, spend CI minutes, merge, or deploy. Report unavailable checks rather than inventing results.

**Why:** Context overflow degrades reasoning quality, creates compression artifacts, and halts progress.

**Pattern:**
- **Size phases and cap scope.** Limit files per phase, set turn budgets, account for mechanism costs.
