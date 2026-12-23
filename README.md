# Agent Harness

Sixteen harness-authored skills for interface design, engineering collaboration and verification, alongside thirty-two curated upstream skills. The upstream pack covers story mapping, interface prototypes, module design, debugging, accessibility audits, performance measurement, design system drift, and web interface guidelines.

## Evidence for claims

The [evidence policy](hooks/evidence.md) applies to ordinary prompts and skill requests. The [plugin](hooks/hooks.json) and the [Codex](adapters/codex/hooks.json) and [Claude](adapters/claude/settings.json) adapters supply it at prompt submission. Update the plugin or rerun the adapter installer for an existing project. For a skills-only installation, copy the policy into the receiving project's agent instructions.

In a billing service, for example, link the migration test when reporting that a fixture upgraded successfully. A claim that customer records were migrated needs the target environment's migration result. If you have only the test report, state that production remains unverified.

The [hook](hooks/evidence.mjs) supplies instructions. It cannot certify the truth of an answer. The reviewer must open each reference, check the exact claim and look for unsupported statements. See [Anthropic on verifying claims](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations), [ALCE](https://aclanthology.org/2023.emnlp-main.398/) and [CiteEval](https://aclanthology.org/2025.acl-long.1574/).

## Install

From the repository where you want to use the skills:

```sh
npx skills add yanpolonskiy/harness
```

Select your agent and the skills you want. To install just the independent review skill for Codex:

```sh
npx skills add yanpolonskiy/harness --skill agent-review -a codex
```

For offline use, clone once and install from the local directory:

```sh
git clone git@github.com:yanpolonskiy/harness.git
npx skills add ./harness --list
npx skills add ./harness
```

For manual installation, copy a skill directory with its bundled scripts into your project's agent skill directory. Most scripts use Node.js built-ins; the comment scanner needs Python 3 and Pygments.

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

Install the initial eight upstream skills together from the receiving project's directory:

```sh
npx skills add yanpolonskiy/harness -a codex --skill user-story-mapping prototype codebase-design diagnosing-bugs accessibility-engineering benchmark-checklist improve-ui web-design-guidelines
```

| Skill | Use it to | Source |
|---|---|---|
| [user-story-mapping](skills/user-story-mapping/SKILL.md) | Split a user journey into a first release and later slices. | [Tomer Shahar](skills/user-story-mapping/SOURCE.md) |
| [prototype](skills/prototype/SKILL.md) | Try several interface directions or explore state transitions before implementing a feature. | [Matt Pocock](skills/prototype/SOURCE.md) |
| [codebase-design](skills/codebase-design/SKILL.md) | Find a simpler module boundary and compare interface designs. | [Matt Pocock](skills/codebase-design/SOURCE.md) |
| [diagnosing-bugs](skills/diagnosing-bugs/SKILL.md) | Build a repeatable failing signal, narrow down the cause, and verify the fix. | [Matt Pocock](skills/diagnosing-bugs/SOURCE.md) |
| [accessibility-engineering](skills/accessibility-engineering/SKILL.md) | Audit a working interface with tooling, keyboard navigation, and a screen reader. | [Addy Osmani](skills/accessibility-engineering/SOURCE.md) |
| [benchmark-checklist](skills/benchmark-checklist/SKILL.md) | Check whether a performance improvement survives repeated runs and affects what a user experiences. | [Lauren Tan, pstack](skills/benchmark-checklist/SOURCE.md) |
| [improve-ui](skills/improve-ui/SKILL.md) | Investigate departures from local design rules and prepare a plan without editing product code. | [Julien Thibeaut](skills/improve-ui/SOURCE.md) |
| [web-design-guidelines](skills/web-design-guidelines/SKILL.md) | Check frontend code against a pinned, offline copy of the Web Interface Guidelines. | [Vercel Labs](skills/web-design-guidelines/SOURCE.md) |
| [correct](skills/correct/SKILL.md) | Turn repeated mistakes into executable constraints and regression checks. | [Lauren Tan, pstack](skills/correct/SOURCE.md) |
| [create-formal-verification-skill](skills/create-formal-verification-skill/SKILL.md) | Create a bounded, reproducible formal verification workflow for a specific property. | [Lauren Tan, pstack](skills/create-formal-verification-skill/SOURCE.md) |
| [create-verification-skill](skills/create-verification-skill/SKILL.md) | Create a project-local driver and feature map for real behavior. | [Lauren Tan, pstack](skills/create-verification-skill/SOURCE.md) |
| [maintain-formal-verification-skill](skills/maintain-formal-verification-skill/SKILL.md) | Keep the model/proof aligned with code changes. | [Lauren Tan, pstack](skills/maintain-formal-verification-skill/SOURCE.md) |
| [maintain-verification-skill](skills/maintain-verification-skill/SKILL.md) | Recheck feature-map drift against source and the running application. | [Lauren Tan, pstack](skills/maintain-verification-skill/SOURCE.md) |

Install these five verification and correction skills separately when needed, using their exact IDs. Formal verification engines are project-specific dependencies, not bundled tools.

Each upstream skill ships with its license and a source note. The original skills below cover interface design, delegation, review, decisions, and session continuity.

## Explicit engineering principles and analysis pack

These additional upstream skills are opt-in; select by canonical ID or use a previous ID via the read-only catalog. They supplement existing architecture, review and verification workflows, rather than adding compulsory prompts.

| Skill | Purpose |
|---|---|
| [blast-radius](skills/blast-radius/SKILL.md) | Blast radius |
| [principle-attack-the-premise](skills/principle-attack-the-premise/SKILL.md) | Attack the Premise |
| [principle-boundary-discipline](skills/principle-boundary-discipline/SKILL.md) | Boundary Discipline |
| [principle-build-the-lever](skills/principle-build-the-lever/SKILL.md) | Build the Lever |
| [principle-encode-lessons-in-structure](skills/principle-encode-lessons-in-structure/SKILL.md) | Encode Lessons in Structure |
| [principle-explain-the-number](skills/principle-explain-the-number/SKILL.md) | Explain the Number |
| [principle-guard-the-context-window](skills/principle-guard-the-context-window/SKILL.md) | Guard the Context Window |
| [principle-laziness-protocol](skills/principle-laziness-protocol/SKILL.md) | Laziness Protocol |
| [principle-migrate-callers-then-delete-legacy-apis](skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md) | Migrate Callers Then Delete Legacy APIs |
| [principle-minimize-reader-load](skills/principle-minimize-reader-load/SKILL.md) | Minimize Reader Load |
| [principle-model-the-domain](skills/principle-model-the-domain/SKILL.md) | Model the Domain |
| [principle-outcome-oriented-execution](skills/principle-outcome-oriented-execution/SKILL.md) | Outcome-Oriented Execution |
| [principle-separate-before-serializing-shared-state](skills/principle-separate-before-serializing-shared-state/SKILL.md) | Separate Before Serializing Shared State |
| [principle-sequence-verifiable-units](skills/principle-sequence-verifiable-units/SKILL.md) | Sequence work into verifiable units |
| [principle-subtract-before-you-add](skills/principle-subtract-before-you-add/SKILL.md) | Subtract Before You Add |
| [principle-test-behavior-not-implementation](skills/principle-test-behavior-not-implementation/SKILL.md) | Test Behavior, Not Implementation |
| [principle-type-system-discipline](skills/principle-type-system-discipline/SKILL.md) | Type System Discipline |
| [technical-writing](skills/technical-writing/SKILL.md) | Technical writing |
| [why](skills/why/SKILL.md) | Why |

Source and license records are linked from the [upstream catalog](docs/upstream-skills.md).

## Routed skills

Start with the task. Extract visual principles from references before exploring a new direction. Use refinement for a small change to an approved composition. Choose a UX critique for a real journey, a design system audit for a specific inconsistency, or the web checklist for code-level guidelines. For a submission that times out, check recovery before offering the user another attempt.

Install just the six new design methods in a receiving project with the following command.

```sh
npx skills add yanpolonskiy/harness -a codex --skill extract-design-language refine-design critique-interface harden-interface improve-ui web-design-guidelines
```

| Skill | Try asking |
|---|---|
| [extract-design-language](skills/extract-design-language/SKILL.md) | “Extract the design language from these screenshots. Show how it would work on a new ticket.” |
| [refine-design](skills/refine-design/SKILL.md) | “Refine the mockup without changing the layout. Make the date easier to find.” |
| [critique-interface](skills/critique-interface/SKILL.md) | “Critique the checkout flow. Show where a first-time buyer could get stuck.” |
| [harden-interface](skills/harden-interface/SKILL.md) | “Check the form for network failures and retries. What if the server already saved the draft?” |
| [improve-ui](skills/improve-ui/SKILL.md) | “Audit the settings screen for design system drift. Trace each finding to a rule and a rendered component.” |
| [web-design-guidelines](skills/web-design-guidelines/SKILL.md) | “Review UI code against the Web Interface Guidelines. Start with the notification settings.” |
| [art-direct-interface](skills/art-direct-interface/SKILL.md) | “The lineup screen could belong to any festival. Use our venue map and real set times to give it a recognizable composition.” |
| [carry-approved-design](skills/carry-approved-design/SKILL.md) | “Carry the approved design into the working screen without losing its composition.” |
| [design-dense-workflows](skills/design-dense-workflows/SKILL.md) | “Optimize the staff queue for repeated operations using realistic populated data.” |
| [verify-preview-parity](skills/verify-preview-parity/SKILL.md) | “Check that the announcement preview matches the published card and detail view across themes.” |
| [delete-comment](skills/delete-comment/SKILL.md) | “Remove redundant code comments from src/billing; track workarounds in issues and preserve decisions in ADRs.” |
| [plan-verification](skills/plan-verification/SKILL.md) | “Plan the required verification checks for these changes.” |
| [agent-brief](skills/agent-brief/SKILL.md) | “Hand this retry bug to another agent. Give it the failing case, the files it owns, and a way to prove the fix.” |
| [agent-review](skills/agent-review/SKILL.md) | “Review this diff against the acceptance criteria. Tell me which claims the evidence supports.” |
| [solver-discriminator](skills/solver-discriminator/SKILL.md) | “Compare these migration options. Have one agent read the sources blind and a second challenge its findings.” |
| [agent-decision](skills/agent-decision/SKILL.md) | “Record why we chose idempotency keys and show which earlier decision this replaces.” |
| [agent-handoff](skills/agent-handoff/SKILL.md) | “Leave enough context for another session to resume this branch tomorrow.” |
| [agent-task](skills/agent-task/SKILL.md) | “Reproduce the lost scroll position, fix it, and show how you verified the return navigation.” |

## Automatic skill selection

Ask for the work in ordinary English or Russian. For instance, “The checkout screen feels generic” should load the interface art direction skill. A request to review an implementation should load the review skill. The router also covers `improve-ui` and `web-design-guidelines`. The other upstream skills use native or explicit skill selection according to their metadata. Verification, maintenance and correction skills are deliberately explicit.

- **Codex or Claude Code plugin:** Installing the plugin includes its prompt hook. The hook loads the matching skill from the plugin on the next relevant request.
- **Individual skills in Codex or Claude Code:** The agent can discover installed skills by description. To enable the prompt hook in a receiving project, run the matching adapter installer from a local clone. In Codex, review the project hooks in `/hooks`. Use one hook installation per runtime and project. See the [adapter setup](adapters/README.md).
- **Fallback:** You can always select an installed skill from the agent's picker or name it explicitly. The prompt hook supplies its instructions to the model. How the model carries them out depends on the active runtime and the request.

## What runs locally

- **Comment inventory and ratchet.** Estimate candidate comment LOC, inspect scoped comments, or reject new staged prose comments. Requires Python 3 and Pygments; opt into the staged check through the receiving project's existing lint or pre-commit setup. Hooks never remove comments or publish issues. [Workflow and commands](skills/delete-comment/SKILL.md)
- **Brief preflight.** Checks that a proposed assignment references an existing brief and that the brief points to a context file. An independent reviewer can receive the criteria and diff without the author's reasoning. [CLI examples](skills/agent-brief/SKILL.md)
- **Decision index.** Generates a Markdown index from numbered records. Its check mode reports duplicate IDs, mismatched headings, and stale output. [Record format and commands](skills/agent-decision/SKILL.md)
- **Optional hooks.** Project adapters route incoming prompts and wire the brief check to subagent launches. The Codex adapter can also record start and stop metadata. Install these separately in projects that use delegation. [Adapter setup](adapters/README.md)

See the [upstream catalog](docs/upstream-skills.md) for sources and identifiers.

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

The [check catalog](skills/plan-verification/references/check-types.md) explains what to check, how to check it, and what constitutes a pass. The [verification guide](docs/portable-verification.md) explains the command contract.

## Development

For this repository's verification workflow, use Node.js 22.16 or later. To run the strict suite directly from the repository root:

```sh
node scripts/required-tests.mjs
```

The distribution layout takes inspiration from [mattpocock/skills](https://github.com/mattpocock/skills) and [pstack](https://github.com/cursor/plugins/tree/main/pstack).

## Managed skill catalog (candidate)

See [the catalog guide](docs/catalog.md) for versioned selection and read-only drift planning. It does not install or activate hooks, and it is not a new tagged release.
