# Agent Harness

**A portable engineering workflow for AI coding agents, from a clear task to a verified result.**

[![Verification](https://github.com/yanpolonskiy/harness/actions/workflows/verification.yml/badge.svg?branch=main)](https://github.com/yanpolonskiy/harness/actions/workflows/verification.yml) · [Skill catalog](docs/skills.md) · [Verification guide](docs/portable-verification.md) · [Engineering case](https://github.com/yanpolonskiy/demos/tree/main/agent-harness)

Agent Harness is a reusable engineering layer, not a coding model or a product-specific framework. It combines independent skills, explicit task contracts, evidence-based review, and executable verification. A receiving project keeps its own business rules, required tests, release gates, and model policy.

## What you get

| Problem | Mechanism | Evidence |
|---|---|---|
| Agent misunderstands a task | Scoped [brief](skills/agent-brief/SKILL.md) and completion criterion | Intent, owned files, validation command |
| A design decision has competing answers | [Blind solver + discriminator](skills/solver-discriminator/SKILL.md) | Distinct alternatives, adversarial evidence, decision owner |
| A code change breaks an unrelated feature | [Verification planner](skills/plan-verification/SKILL.md) with project rules | The required commands, their results, and what remains unverified |
| Another session needs to continue | [Decision](skills/agent-decision/SKILL.md), [handoff](skills/agent-handoff/SKILL.md), [review](skills/agent-review/SKILL.md) | Durable artifacts, references, unresolved questions |
| Skills diverge across projects | [Versioned catalog](docs/catalog.md) and explicit profiles | Pinned file hashes; conflicting local files are not overwritten |

```mermaid
flowchart LR
    A[Task and project rules] --> B[Scoped brief]
    B --> C[Implement or investigate]
    C --> D[Run required checks]
    D -->|Failure| C
    D -->|Evidence| E[Independent review]
    E -->|Needs revision| C
    E -->|Accepted| F[Decision and handoff]
    H[Versioned skills and profiles] -.-> B
    H -.-> C
    H -.-> D
```

This is the workflow the skills describe, not an orchestration service that autonomously invokes each stage. Hooks route applicable prompts and support preflight; the model and project remain responsible for performing the work.

## Quick start

Install only the skills you need in the receiving project's Git root:

```sh
npx skills add yanpolonskiy/harness -a codex --skill agent-task agent-review plan-verification
```

Or install the plugin in a supported Codex release:

```sh
codex plugin marketplace add yanpolonskiy/harness
codex plugin add agent-harness@agent-harness
```

In Claude Code:

```text
/plugin marketplace add yanpolonskiy/harness
/plugin install agent-harness@agent-harness
```

For managed profiles, clone the public repository and create a [receiving project profile](docs/catalog.md). From the clone, preview the selected files, review the plan, then explicitly apply its digest:

```sh
node scripts/catalog.mjs plan --project /path/to/project
node scripts/catalog.mjs apply --project /path/to/project --expect-plan <reviewed-plan-sha256>
```

The local installer records ownership, refuses conflicting or modified files, and never prunes unselected skills. It does not activate hooks, run a deployment, or prove that a particular agent client discovers the copied skills. [Optional adapters](adapters/README.md) add prompt routing/evidence instructions and brief preflight to a receiving project. Review and trust runtime hooks yourself; installing files does not establish that a specific client invoked them.

Node.js 22.16+ for CLIs/tests; Python 3 and Pygments for the comment scanner. Individual prompt-only skills do not require these tools.

## Skill packs

**95 canonical skills** · 10 focused packs · 44 catalog compatibility aliases. Includes 64 sourced upstream skills and 31 Harness-authored skills.

| Pack | Focus | Skills |
|---|---|---:|
| [`core`](docs/skills.md#core) | Engineering contract, decision ownership, review and verification | 7 |
| [`engineering`](docs/skills.md#engineering) | Architecture, debugging, APIs and maintainability | 16 |
| [`design`](docs/skills.md#design) | Art direction, interaction quality, accessibility and theme parity | 21 |
| [`advanced-verification`](docs/skills.md#advanced-verification) | Project-specific proof, feature-map drivers and correction | 5 |
| [`principles`](docs/skills.md#principles) | Opt-in reasoning and engineering principles | 16 |
| [`agent-workflows`](docs/skills.md#agent-workflows) | Independent investigation, decision log and continuity | 9 |
| [`product`](docs/skills.md#product) | Product discovery, requirements, domain and navigation | 11 |
| [`quality`](docs/skills.md#quality) | Security, reliability, TDD and value-based test review | 4 |
| [`operations`](docs/skills.md#operations) | Compatible migrations, observability and launch readiness | 3 |
| [`go-postgres`](docs/skills.md#go-postgres) | Go idioms, tests and PostgreSQL patterns | 3 |

[Browse every skill, alias, and source](docs/skills.md). Skills work independently; choose only the relevant ones rather than loading this catalog into the model's context. Curated upstream files retain their license and source records. See [upstream provenance](docs/upstream-skills.md) for exact revisions where confirmed. Original Harness files do not declare a separate redistribution license.

## Verification that follows the change

A receiving repository defines its commands in `.agent-harness/verification.json`. The planner selects its baseline and matching impact rules; an unclassified change selects all registered checks. Required failures, skipped checks and checks that cannot start do not count as a pass.

```sh
# From the receiving Git root; point at its actual installed skill.
skill=.agents/skills/plan-verification
node "$skill/scripts/verify.mjs" plan --base origin/main
node "$skill/scripts/verify.mjs" run --base origin/main
node "$skill/scripts/verify.mjs" run --base origin/main --release
```

Adapt the [example policy](skills/plan-verification/references/example-policy.json) to real commands. Verify the [receipt](docs/portable-verification.md) against the exact clean candidate and required scope. A receipt is local run evidence, not a cryptographic attestation, a proof of independent human review, or evidence that production was deployed. Formal verification engines are project-specific and not bundled.

The repository itself runs the [same verification mechanism](.github/workflows/verification.yml). No paid service or additional deployment is required by these checks.

## Try it

The [engineering case](https://github.com/yanpolonskiy/demos/tree/main/agent-harness) contains a reproducible synthetic scenario: a regression is rejected, a repaired candidate passes, and a release with a skipped required browser check is rejected. It uses pinned public source, not a real customer's environment.

### Routed prompt examples

Codex and Claude Code support optional prompt routing in English and Russian. These examples are exercised by the repository tests. Upstream skills without routes can be invoked explicitly by name.

| Skill | Example |
|---|---|
| [extract-design-language](skills/extract-design-language/SKILL.md) | “Extract the design language from these screenshots. Show how it would work on a new ticket.” |
| [refine-design](skills/refine-design/SKILL.md) | “Refine the mockup without changing the layout. Make the date easier to find.” |
| [critique-interface](skills/critique-interface/SKILL.md) | “Critique the checkout flow. Show where a first-time buyer could get stuck.” |
| [harden-interface](skills/harden-interface/SKILL.md) | “Check the form for network failures and retries. What if the server already saved the draft?” |
| [improve-ui](skills/improve-ui/SKILL.md) | “Audit the settings screen for design system drift. Trace each finding to a rule and a rendered component.” |
| [web-design-guidelines](skills/web-design-guidelines/SKILL.md) | “Review UI code against the Web Interface Guidelines. Start with the notification settings.” |
| [click-state-audit](skills/click-state-audit/SKILL.md) | “Audit the click state sequences for stale responses.” |
| [theme-contract](skills/theme-contract/SKILL.md) | “Audit theme token and behavioral parity.” |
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
| [reliability-review](skills/reliability-review/SKILL.md) | “Review reliability of the payment worker under retries and restart.” |
| [test-audit](skills/test-audit/SKILL.md) | “Audit this test suite for duplicates and coverage gaps.” |
| [context-engineering](skills/context-engineering/SKILL.md) | “Trim the agent context.” |
| [product-lens](skills/product-lens/SKILL.md) | “Validate the product idea.” |
| [requirements-interview](skills/requirements-interview/SKILL.md) | “Interview me about the requirements.” |
| [event-storming](skills/event-storming/SKILL.md) | “Run an event storming workshop.” |
| [decision-map](skills/decision-map/SKILL.md) | “Split the plan into tickets.” |
| [source-research](skills/source-research/SKILL.md) | “Research the API from primary sources.” |
| [ts-types](skills/ts-types/SKILL.md) | “Review TypeScript inference.” |
| [make-interfaces-feel-better](skills/make-interfaces-feel-better/SKILL.md) | “Polish interaction details.” |
| [ui-typography](skills/ui-typography/SKILL.md) | “Audit the UI typography.” |
| [project-index](skills/project-index/SKILL.md) | “Update the repository README.” |
| [to-spec](skills/to-spec/SKILL.md) | “Turn this discussion into a specification.” |

## Documentation and development

- [Catalog and receiving project profile](docs/catalog.md): provenance, file hashes, drift, project overlays.
- [Verification policy and receipts](docs/portable-verification.md): required checks, scopes, failure semantics.
- [Adapters and preflight](adapters/README.md): install, trust, and validate hooks.
- [Evidence policy](hooks/evidence.md): distinguish observed results from claims. The policy supplies instructions; reviewers still need to inspect actual evidence.
- [Upstream sources and licenses](docs/upstream-skills.md).

Run the repository's strict suite from the root:

```sh
node scripts/required-tests.mjs
node scripts/catalog.mjs validate
```

The project takes inspiration from [Matt Pocock's skills](https://github.com/mattpocock/skills) and [Lauren Tan's pstack](https://github.com/cursor/plugins/tree/main/pstack). See [AGENTS.md](AGENTS.md) for maintenance and acceptance rules.
