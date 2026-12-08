# Agent Harness

Eleven original skills for interface design, engineering collaboration and verification, alongside six curated upstream skills. The upstream pack covers story mapping, interface prototypes, module design, debugging, accessibility audits, and performance measurement.

## Install

From the repository where you want to use the skills:

```sh
npx skills add yanpolonskiy/harness
```

Select your agent and the skills you want. To install just the independent review skill for Codex:

```sh
npx skills add yanpolonskiy/harness --skill agent-review -a codex
```

For manual installation, copy a skill directory with its bundled scripts into your project's agent skill directory. The scripts use Node.js built-ins.

To install all skills with automatic prompt routing, use the plugin. In Codex:

```sh
codex plugin marketplace add yanpolonskiy/harness
codex plugin add agent-harness@agent-harness
```

In Claude Code:

```text
/plugin marketplace add yanpolonskiy/harness
/plugin install agent-harness@agent-harness
```

## Curated skill pack

Install the six upstream skills together from the receiving project's directory:

```sh
npx skills add yanpolonskiy/harness -a codex --skill user-story-mapping prototype codebase-design diagnosing-bugs accessibility-engineering benchmark-checklist
```

| Skill | Use it to | Source |
|---|---|---|
| [user-story-mapping](skills/user-story-mapping/SKILL.md) | Split a user journey into a first release and later slices. | [Tomer Shahar](skills/user-story-mapping/SOURCE.md) |
| [prototype](skills/prototype/SKILL.md) | Try several interface directions or explore state transitions before implementing a feature. | [Matt Pocock](skills/prototype/SOURCE.md) |
| [codebase-design](skills/codebase-design/SKILL.md) | Find a simpler module boundary and compare interface designs. | [Matt Pocock](skills/codebase-design/SOURCE.md) |
| [diagnosing-bugs](skills/diagnosing-bugs/SKILL.md) | Build a repeatable failing signal, narrow down the cause, and verify the fix. | [Matt Pocock](skills/diagnosing-bugs/SOURCE.md) |
| [accessibility-engineering](skills/accessibility-engineering/SKILL.md) | Audit a working interface with tooling, keyboard navigation, and a screen reader. | [Addy Osmani](skills/accessibility-engineering/SOURCE.md) |
| [benchmark-checklist](skills/benchmark-checklist/SKILL.md) | Check whether a performance improvement survives repeated runs and affects what a user experiences. | [Lauren Tan, pstack](skills/benchmark-checklist/SOURCE.md) |

Each upstream skill ships with its license and a source note. The original skills below cover interface design, delegation, review, decisions, and session continuity.

## Harness skills

| Skill | Try asking |
|---|---|
| [art-direct-interface](skills/art-direct-interface/SKILL.md) | “The lineup screen could belong to any festival. Use our venue map and real set times to give it a recognizable composition.” |
| [carry-approved-design](skills/carry-approved-design/SKILL.md) | “Carry the approved design into the working screen without losing its composition.” |
| [design-dense-workflows](skills/design-dense-workflows/SKILL.md) | “Optimize the staff queue for repeated operations using realistic populated data.” |
| [verify-preview-parity](skills/verify-preview-parity/SKILL.md) | “Check that the announcement preview matches the published card and detail view across themes.” |
| [plan-verification](skills/plan-verification/SKILL.md) | “Plan the required verification checks for these changes.” |
| [agent-brief](skills/agent-brief/SKILL.md) | “Hand this retry bug to another agent. Give it the failing case, the files it owns, and a way to prove the fix.” |
| [agent-review](skills/agent-review/SKILL.md) | “Review this diff against the acceptance criteria. Tell me which claims the evidence supports.” |
| [solver-discriminator](skills/solver-discriminator/SKILL.md) | “Compare these migration options. Have one agent read the sources blind and a second challenge its findings.” |
| [agent-decision](skills/agent-decision/SKILL.md) | “Record why we chose idempotency keys and show which earlier decision this replaces.” |
| [agent-handoff](skills/agent-handoff/SKILL.md) | “Leave enough context for another session to resume this branch tomorrow.” |
| [agent-task](skills/agent-task/SKILL.md) | “Reproduce the lost scroll position, fix it, and show how you verified the return navigation.” |

## Automatic skill selection

Ask for the work in ordinary English or Russian. For instance, “The checkout screen feels generic” should load the interface art direction skill. A request to review an implementation should load the review skill. The six imported skills keep their upstream descriptions for native agent selection.

- **Codex or Claude Code plugin:** Installing the plugin includes its prompt hook. The hook loads the matching original skill from the plugin on the next relevant request.
- **Individual skills in Codex or Claude Code:** The agent can discover installed skills by description. To enable the prompt hook in a receiving project, run the matching adapter installer from a local clone. In Codex, review the project hooks in `/hooks`. Use one hook installation per runtime and project. See the [adapter setup](adapters/README.md).
- **Fallback:** You can always select an installed skill from the agent's picker or name it explicitly. The prompt hook supplies its instructions to the model. How the model carries them out depends on the active runtime and the request.

## What runs locally

- **Brief preflight.** Checks that a proposed assignment references an existing brief and that the brief points to a context file. An independent reviewer can receive the criteria and diff without the author's reasoning. [CLI examples](skills/agent-brief/SKILL.md)
- **Decision index.** Generates a Markdown index from numbered records. Its check mode reports duplicate IDs, mismatched headings, and stale output. [Record format and commands](skills/agent-decision/SKILL.md)
- **Optional hooks.** Project adapters route incoming prompts and wire the brief check to subagent launches. The Codex adapter can also record start and stop metadata. Install these separately in projects that use delegation. [Adapter setup](adapters/README.md)

The originating project also selected skills from several external collections. See the [upstream catalog](docs/upstream-skills.md) for sources and identifiers.

## Minimum verification

The receiving repository owns its mandatory checks in `.agent-harness/verification.json`. Every run starts with the baseline, adds every matching change rule, then adds release or explicitly requested checks. An unclassified path or a change to the policy selects all registered checks. A plan describes this selection. A run executes the commands from the receiving Git root and returns a failing status if any required check fails, is skipped or cannot start.

From the receiving repository, set the path to the installed skill and choose the actual integration base:

```sh
skill=.agents/skills/plan-verification
node "$skill/scripts/verify.mjs" plan --base origin/main
node "$skill/scripts/verify.mjs" run --base origin/main
node "$skill/scripts/verify.mjs" run --base origin/main --release
```

For a new repository, adapt the [example policy](skills/plan-verification/references/example-policy.json) to its real paths and commands before enabling the [CI job](.github/workflows/verification.yml). Set its runner path to the pinned skill installation, and make the job a required status check in your branch rules if it should block merging. Review policy, command and workflow changes as changes to the minimum itself. Never store credentials in the policy.

The [check catalog](skills/plan-verification/references/check-types.md) explains what to check, how to check it, and what constitutes a pass. The [verification guide](docs/portable-verification.md) explains the command contract and how to configure checks for another project.

## Development

For this repository's verification workflow, use Node.js 22.16 or later. To run the strict suite directly from the repository root:

```sh
node scripts/required-tests.mjs
```

The distribution layout takes inspiration from [mattpocock/skills](https://github.com/mattpocock/skills) and [pstack](https://github.com/cursor/plugins/tree/main/pstack).
