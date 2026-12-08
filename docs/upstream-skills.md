# Upstream skill catalog

Six selections from this inventory now ship as the [curated skill pack](../README.md#curated-skill-pack). Each installed selection includes its source and license. The other entries remain available for discovery. A skill's presence in the source project's inventory does not establish that it was invoked, validated, or useful on a particular task. Local copies may contain edits; this inventory does not establish byte-for-byte equivalence with upstream.

## Three main engineering sources

The source inventory attributes a batch of 56 engineering skills collectively to these three collections. It does not map each skill to one collection. The complete batch is listed below without inventing that mapping.

| Source | Public location | Confirmation |
|---|---|---|
| pstack, in `cursor/plugins` | [pstack](https://github.com/cursor/plugins/tree/main/pstack) | The source inventory names this collection. Its README documents Cursor and Claude Code installation. |
| `mattpocock/skills` | [Repository](https://github.com/mattpocock/skills) | Repository slug is recorded in the source inventory and its public repository page was retrieved. Individual correspondence to the batch is unconfirmed. |
| `addyosmani/agent-skills` | [Repository](https://github.com/addyosmani/agent-skills) | Repository slug is recorded in the source inventory and its public repository page was retrieved. Individual correspondence to the batch is unconfirmed. |

Start interactive selection from either confirmed repository slug:

```sh
npx skills add mattpocock/skills
npx skills add addyosmani/agent-skills
```

Select only the needed skills and agent targets in the installer. These commands were not executed as part of this catalog. For pstack, its README documents `/add-plugin pstack` in Cursor and `/plugin install pstack@cursor-plugins` in Claude Code after adding the `cursor/plugins` marketplace.

## Product, domain, and architecture

These mappings and selective commands are explicitly recorded by the source project's inventory. They have not been independently reinstalled for this document.

| Source | Recorded skill IDs |
|---|---|
| [phuryn/pm-skills](https://github.com/phuryn/pm-skills) | `brainstorm-ideas-existing`, `identify-assumptions-new`, `create-prd` |
| [wondelai/skills](https://github.com/wondelai/skills) | `domain-driven-design` |
| [softaworks/agent-toolkit](https://github.com/softaworks/agent-toolkit) | `c4-architecture` |
| [newkayak12/claude-skills](https://github.com/newkayak12/claude-skills) | `event-storming` |
| [julianoczkowski/designer-skills](https://github.com/julianoczkowski/designer-skills) | `information-architecture` |
| [tomershahar/user-story-mapping-skill](https://github.com/tomershahar/user-story-mapping-skill) | `user-story-mapping` |

```sh
npx skills add phuryn/pm-skills --skill create-prd --skill brainstorm-ideas-existing --skill identify-assumptions-new
npx skills add wondelai/skills --skill domain-driven-design
npx skills add softaworks/agent-toolkit --skill c4-architecture
npx skills add newkayak12/claude-skills --skill event-storming
npx skills add julianoczkowski/designer-skills --skill information-architecture
npx skills add tomershahar/user-story-mapping-skill
```

## Design, implementation, and local adaptations

The following table covers every local skill outside the 56-skill engineering batch. “Unconfirmed” means the inspected inventory and skill metadata do not establish an installable upstream location. An author, an intellectual reference, or a plugin label alone is not a repository slug.

| Inventory ID | Frontmatter name, if different | Recorded provenance and limits |
|---|---|---|
| `accessibility` | — | ECC; confirmed by local `origin` metadata. Installable repository slug not established by the inspected sources. |
| `api-design` | — | ECC; recorded by the inventory and local metadata. Installable repository slug unconfirmed. |
| `apple-design` | — | Attributed by the inventory to the emilkowalski/skills design set; individual upstream correspondence unconfirmed. |
| `brainstorm-ideas-existing` | — | phuryn/pm-skills; explicit source inventory mapping. |
| `c4-architecture` | — | softaworks/agent-toolkit; explicit source inventory mapping. |
| `click-path-audit` | — | Local metadata says community; exact upstream unconfirmed. |
| `create-prd` | — | phuryn/pm-skills; explicit source inventory mapping. |
| `dark-mode-design-expert` | — | Exact upstream unconfirmed. |
| `design-system` | — | Local metadata names claudekit; installable upstream repository unconfirmed. |
| `domain-driven-design` | — | wondelai/skills; inventory mapping and local author metadata agree. |
| `emil-design-eng` | — | emilkowalski/skills; source collection recorded by the inventory. |
| `event-storming` | — | newkayak12/claude-skills; explicit source inventory mapping. |
| `go-rules` | — | skill-issue-go plugin label and archived copy; public upstream unconfirmed. |
| `golang-patterns` | — | ECC; inventory and local metadata agree; installable repository slug unconfirmed. |
| `golang-testing` | — | ECC; inventory and local metadata agree; installable repository slug unconfirmed. |
| `hallmark` | — | Present in the local inventory; not listed in the routing document. Exact upstream unconfirmed. |
| `identify-assumptions-new` | — | phuryn/pm-skills; explicit source inventory mapping. |
| `information-architecture` | — | julianoczkowski/designer-skills; explicit source inventory mapping. |
| `llms-keeper` | — | Project copy; public installable upstream unconfirmed. The llmstxt.org standard is a content reference, not the skill source. |
| `make-interfaces-feel-better` | — | Inventory groups it with emilkowalski/skills; local text instead cites a salvaged community PR without a repository. Exact attribution unresolved. |
| `mobile-app-ui-design` | — | Locally supplied skill; public upstream unconfirmed. |
| `postgres-patterns` | — | ECC; inventory and local metadata agree; installable repository slug unconfirmed. |
| `postgres-rules` | — | Local project copy; public upstream unconfirmed. |
| `product-lens` | — | ECC; inventory and local metadata agree; installable repository slug unconfirmed. |
| `readme-generator` | — | Local project copy; public upstream unconfirmed. |
| `reliability-review` | — | Local project copy; public upstream unconfirmed. |
| `security-review` | — | Local project copy; public upstream unconfirmed. |
| `solver-discriminator` | — | Written in the source project; adapted as one of this repository’s six built-in skills. No external installation required. |
| `tdd-workflow` | — | ECC; inventory and local metadata agree; installable repository slug unconfirmed. |
| `test-audit` | — | Locally supplied archive; public upstream unconfirmed. |
| `ts-types` | — | Local adaptation referencing SoEasy/ts-cheatsheet; that reference is not a confirmed upstream skill package. |
| `typography` | `ui-typography` | Local text cites Practical Typography as an intellectual source; upstream skill repository unconfirmed. |
| `user-story-mapping` | — | tomershahar/user-story-mapping-skill; explicit source inventory mapping. |

The inventory names [emilkowalski/skills](https://github.com/emilkowalski/skills), but does not establish the upstream IDs for all three locally grouped design skills. Select interactively rather than assuming those local IDs are upstream selectors:

```sh
npx skills add emilkowalski/skills
```

## Complete engineering batch

All 56 entries below are present locally and listed in the source inventory's three-collection batch. The source set is **pstack / mattpocock/skills / addyosmani/agent-skills** for every row; individual attribution for the bundled selections is documented in their SOURCE.md files. The inventory ID and declared `name` are separate columns because they differ in several copies. Neither is asserted to be the current upstream installer selector.

| Inventory ID | Declared skill name | Area |
|---|---|---|
| `accessibility-engineering` | `accessibility-engineering` | Accessibility |
| `architect` | `architect` | Types and interfaces |
| `benchmark-checklist` | `benchmark-checklist` | Performance evidence |
| `blast-radius` | `blast-radius` | Change impact |
| `codebase-design` | `codebase-design` | Module design |
| `constraint-driven` | `constraint-driven-development` | Quality constraints |
| `context-engineering` | `context-engineering` | Agent context |
| `correct` | `correct` | Structural prevention of repeated mistakes |
| `create-verification-skill` | `create-verification-skill` | Project verification |
| `deprecation-migration` | `deprecation-and-migration` | Migration |
| `diagnosing-bugs` | `diagnosing-bugs` | Debugging |
| `documentation-adrs` | `documentation-and-adrs` | Decision documentation |
| `domain-modeling` | `domain-modeling` | Domain model |
| `doubt-driven` | `doubt-driven-development` | Independent review |
| `figure-it-out` | `figure-it-out` | Migration playbooks |
| `grill-with-docs` | `grill-with-docs` | Planning and decisions |
| `grilling` | `grilling` | Planning and decisions |
| `handoff` | `handoff` | Session continuity |
| `how` | `how` | Code explanation |
| `idea-refine` | `idea-refine` | Product discovery |
| `improve-codebase-architecture` | `improve-codebase-architecture` | Architecture assessment |
| `interrogate` | `interrogate` | Adversarial review |
| `interview-me` | `interview-me` | Requirements discovery |
| `maintain-verification-skill` | `maintain-verification-skill` | Project verification |
| `observability` | `observability-and-instrumentation` | Logs, metrics, and tracing |
| `principle-attack-premise` | `principle-attack-the-premise` | Engineering principle |
| `principle-boundary-discipline` | `principle-boundary-discipline` | Engineering principle |
| `principle-build-lever` | `principle-build-the-lever` | Engineering principle |
| `principle-encode-lessons` | `principle-encode-lessons-in-structure` | Engineering principle |
| `principle-explain-number` | `principle-explain-the-number` | Engineering principle |
| `principle-guard-context` | `principle-guard-the-context-window` | Engineering principle |
| `principle-laziness` | `principle-laziness-protocol` | Engineering principle |
| `principle-migrate-delete-legacy` | `principle-migrate-callers-then-delete-legacy-apis` | Engineering principle |
| `principle-minimize-reader-load` | `principle-minimize-reader-load` | Engineering principle |
| `principle-model-domain` | `principle-model-the-domain` | Engineering principle |
| `principle-outcome-oriented` | `principle-outcome-oriented-execution` | Engineering principle |
| `principle-separate-then-serialize` | `principle-separate-before-serializing-shared-state` | Engineering principle |
| `principle-sequence-verifiable` | `principle-sequence-verifiable-units` | Engineering principle |
| `principle-subtract-first` | `principle-subtract-before-you-add` | Engineering principle |
| `principle-test-behavior` | `principle-test-behavior-not-implementation` | Engineering principle |
| `principle-type-discipline` | `principle-type-system-discipline` | Engineering principle |
| `prototype` | `prototype` | Design experiments |
| `recall` | `recall` | Session continuity |
| `reflect` | `reflect` | Learning from sessions |
| `research` | `research` | Primary-source research |
| `retro` | `retro` | Retrospectives |
| `shipping-launch` | `shipping-and-launch` | Release preparation |
| `show-me-your-work` | `show-me-your-work` | Decision logging |
| `source-driven` | `source-driven-development` | Primary-source decisions |
| `teach` | `teach` | Teaching |
| `technical-writing` | `technical-writing` | Documentation |
| `to-spec` | `to-spec` | Specification synthesis |
| `to-tickets` | `to-tickets` | Work decomposition |
| `wayfinder` | `wayfinder` | Decision planning |
| `why` | `why` | Historical explanation |
| `writing-for-agents` | `writing-for-agents` | Agent documentation |

## Plugin and global references outside the copied catalog

These entries are mentioned separately by the source inventory. Presence in that document is not a fresh check of the user's plugin installation. Plugin identifiers are runtime-specific; they are not interchangeable with `npx skills` repository selectors.

| Recorded IDs | Source or installation channel | Confirmation limit |
|---|---|---|
| `superpowers:brainstorming`, `superpowers:writing-plans`, `superpowers:test-driven-development`, `superpowers:executing-plans` | `superpowers`, marketplace `claude-plugins-official` | Documented plugin IDs; current marketplace availability not checked. |
| `design:user-research`, `design:design-critique`, `design:accessibility-review`, `design:ux-copy` | `design`, official marketplace | Documented plugin IDs; exact marketplace selector not established here. |
| `mattpocock-skills:domain-modeling`, `mattpocock-skills:grilling` | Marketplace `mattpocock` | Documented runtime IDs; the inventory does not give a plugin installation command. |
| `clarity-language:russian-style`, `clarity-language:clarity-validator` | `clarity-language`, marketplace `i-m-senior-developer`; public source [spumer/i-m-senior-developer](https://github.com/spumer/i-m-senior-developer) | Marketplace and plugin selectors explicitly documented; not reinstalled here. |
| `gopls-lsp` | `claude-plugins-official`; requires `gopls` in PATH | Language-server plugin, not a copied skill. |
| `react-patterns`, `vite-patterns` | Global ECC installation | Named in routing instructions; absent from the copied local catalog; exact upstream selectors unconfirmed. |
| `bencium-innovative-ux-designer`, `architecture-decision-records` | Optional secondary skills | No local copy or confirmed source mapping in the inspected catalog. |

The documented selective plugin installation for language editing is:

```sh
claude plugin marketplace add spumer/i-m-senior-developer
claude plugin install clarity-language@i-m-senior-developer --scope local
```

## Inventory coverage

This catalog accounts for all **89 local SKILL.md entries**: 56 in the collective engineering batch and 33 in the other-skills table. One of the 33 is the project-authored `solver-discriminator`, now a built-in skill here; the table includes it for completeness rather than labeling it external. Separate plugin/global references are covered above. Repository availability checks do not prove historical use, license compatibility, version parity, or a successful installation.
