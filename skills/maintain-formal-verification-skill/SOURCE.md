# Source

Adapted from [Lauren Tan, pstack](https://github.com/cursor/plugins/tree/200f83121db39557df1aaed3bd11738d6b4f2eff/pstack/skills/maintain-formal-verification-skill), pinned to commit `200f83121db39557df1aaed3bd11738d6b4f2eff`. [Upstream MIT license](https://github.com/cursor/plugins/blob/200f83121db39557df1aaed3bd11738d6b4f2eff/pstack/LICENSE) accompanies this skill.

Local adaptations: portable runtime-specific skill directory, explicit authorization and local verification budget. Formal verification uses native checker evidence and optionally an installed chart tool rather than requiring the separate statechart package. Bundled feature-map examples are retained from this exact revision, where applicable. These are instructions, not an installed app driver, proof engine or guarantee that a model was checked.

Added Codex metadata to request explicit invocation; actual runtime enforcement depends on the installed client.
