# Source

Adapted from [Lauren Tan, pstack](https://github.com/cursor/plugins/blob/200f83121db39557df1aaed3bd11738d6b4f2eff/pstack/skills/show-me-your-work/SKILL.md), pinned to commit `200f83121db39557df1aaed3bd11738d6b4f2eff`. Original Git blob: `bf64d5de06efce56152c4a6030a084213c69b228`. [Upstream MIT license](https://github.com/cursor/plugins/blob/200f83121db39557df1aaed3bd11738d6b4f2eff/pstack/LICENSE) accompanies this skill as [LICENSE](LICENSE).

Local adaptation: Adapted for standalone use, bounded authorization and runtime portability. No hidden history access, remote changes or mandatory platform-specific tooling. Codex explicit-invocation metadata provided; runtime enforcement depends on the installed client. Retains the exact TSV template. Omits the upstream unrestricted shell writer in favor of manual scoped, sanitized single-writer entries; no automatic writes.

[TSV template](https://github.com/cursor/plugins/blob/200f83121db39557df1aaed3bd11738d6b4f2eff/pstack/skills/show-me-your-work/references/decision-log-template.tsv) is retained byte-for-byte (blob `db220376ecb8c582a6a4f6575a8f26469603a38d`).
