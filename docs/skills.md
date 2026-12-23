# Skill catalog

82 canonical skills in 10 packs, 21 compatibility aliases. Catalog `0.7.0-catalog.1`.

Use a profile or select skills individually. A pack is a selection of directories, not a requirement to load all instructions into every model prompt. Aliases resolve in the catalog; use canonical names for runtime invocation unless the receiving runtime has an explicit alias mechanism.

| Pack | Skills |
|---|---:|
| [`core`](#core) | 7 |
| [`engineering`](#engineering) | 13 |
| [`design`](#design) | 17 |
| [`advanced-verification`](#advanced-verification) | 5 |
| [`principles`](#principles) | 16 |
| [`agent-workflows`](#agent-workflows) | 8 |
| [`product`](#product) | 6 |
| [`quality`](#quality) | 4 |
| [`operations`](#operations) | 3 |
| [`go-postgres`](#go-postgres) | 3 |

Upstream entries retain their [source and license records](upstream-skills.md). Harness-authored files do not declare a separate redistribution license. [Profile installation and conflict policy](catalog.md).

## core

| Skill | Previous IDs | Origin |
|---|---|---|
| [`agent-brief`](../skills/agent-brief/SKILL.md) | — | Harness-authored |
| [`agent-decision`](../skills/agent-decision/SKILL.md) | — | Harness-authored |
| [`agent-handoff`](../skills/agent-handoff/SKILL.md) | — | Harness-authored |
| [`agent-review`](../skills/agent-review/SKILL.md) | — | Harness-authored |
| [`agent-task`](../skills/agent-task/SKILL.md) | — | Harness-authored |
| [`plan-verification`](../skills/plan-verification/SKILL.md) | — | Harness-authored |
| [`solver-discriminator`](../skills/solver-discriminator/SKILL.md) | — | Harness-authored |

## engineering

| Skill | Previous IDs | Origin |
|---|---|---|
| [`codebase-design`](../skills/codebase-design/SKILL.md) | — | [Upstream](../skills/codebase-design/SOURCE.md) |
| [`diagnosing-bugs`](../skills/diagnosing-bugs/SKILL.md) | — | [Upstream](../skills/diagnosing-bugs/SOURCE.md) |
| [`delete-comment`](../skills/delete-comment/SKILL.md) | — | Harness-authored |
| [`benchmark-checklist`](../skills/benchmark-checklist/SKILL.md) | — | [Upstream](../skills/benchmark-checklist/SOURCE.md) |
| [`user-story-mapping`](../skills/user-story-mapping/SKILL.md) | — | [Upstream](../skills/user-story-mapping/SOURCE.md) |
| [`blast-radius`](../skills/blast-radius/SKILL.md) | — | [Upstream](../skills/blast-radius/SOURCE.md) |
| [`technical-writing`](../skills/technical-writing/SKILL.md) | — | [Upstream](../skills/technical-writing/SOURCE.md) |
| [`why`](../skills/why/SKILL.md) | — | [Upstream](../skills/why/SOURCE.md) |
| [`c4-architecture`](../skills/c4-architecture/SKILL.md) | — | [Upstream](../skills/c4-architecture/SOURCE.md) |
| [`improve-codebase-architecture`](../skills/improve-codebase-architecture/SKILL.md) | — | [Upstream](../skills/improve-codebase-architecture/SOURCE.md) |
| [`api-design`](../skills/api-design/SKILL.md) | — | [Upstream](../skills/api-design/SOURCE.md) |
| [`constraint-driven-development`](../skills/constraint-driven-development/SKILL.md) | `constraint-driven` | [Upstream](../skills/constraint-driven-development/SOURCE.md) |
| [`documentation-and-adrs`](../skills/documentation-and-adrs/SKILL.md) | `documentation-adrs` | [Upstream](../skills/documentation-and-adrs/SOURCE.md) |

## design

| Skill | Previous IDs | Origin |
|---|---|---|
| [`accessibility-engineering`](../skills/accessibility-engineering/SKILL.md) | — | [Upstream](../skills/accessibility-engineering/SOURCE.md) |
| [`apple-design`](../skills/apple-design/SKILL.md) | — | [Upstream](../skills/apple-design/SOURCE.md) |
| [`art-direct-interface`](../skills/art-direct-interface/SKILL.md) | — | Harness-authored |
| [`carry-approved-design`](../skills/carry-approved-design/SKILL.md) | — | Harness-authored |
| [`click-state-audit`](../skills/click-state-audit/SKILL.md) | — | Harness-authored |
| [`critique-interface`](../skills/critique-interface/SKILL.md) | — | Harness-authored |
| [`design-dense-workflows`](../skills/design-dense-workflows/SKILL.md) | — | Harness-authored |
| [`emil-design-eng`](../skills/emil-design-eng/SKILL.md) | — | [Upstream](../skills/emil-design-eng/SOURCE.md) |
| [`extract-design-language`](../skills/extract-design-language/SKILL.md) | — | Harness-authored |
| [`harden-interface`](../skills/harden-interface/SKILL.md) | — | Harness-authored |
| [`improve-ui`](../skills/improve-ui/SKILL.md) | — | [Upstream](../skills/improve-ui/SOURCE.md) |
| [`mobile-native`](../skills/mobile-native/SKILL.md) | — | [Upstream](../skills/mobile-native/SOURCE.md) |
| [`prototype`](../skills/prototype/SKILL.md) | — | [Upstream](../skills/prototype/SOURCE.md) |
| [`refine-design`](../skills/refine-design/SKILL.md) | — | Harness-authored |
| [`theme-contract`](../skills/theme-contract/SKILL.md) | — | Harness-authored |
| [`verify-preview-parity`](../skills/verify-preview-parity/SKILL.md) | — | Harness-authored |
| [`web-design-guidelines`](../skills/web-design-guidelines/SKILL.md) | — | [Upstream](../skills/web-design-guidelines/SOURCE.md) |

## advanced-verification

| Skill | Previous IDs | Origin |
|---|---|---|
| [`correct`](../skills/correct/SKILL.md) | — | [Upstream](../skills/correct/SOURCE.md) |
| [`create-formal-verification-skill`](../skills/create-formal-verification-skill/SKILL.md) | — | [Upstream](../skills/create-formal-verification-skill/SOURCE.md) |
| [`create-verification-skill`](../skills/create-verification-skill/SKILL.md) | — | [Upstream](../skills/create-verification-skill/SOURCE.md) |
| [`maintain-formal-verification-skill`](../skills/maintain-formal-verification-skill/SKILL.md) | — | [Upstream](../skills/maintain-formal-verification-skill/SOURCE.md) |
| [`maintain-verification-skill`](../skills/maintain-verification-skill/SKILL.md) | — | [Upstream](../skills/maintain-verification-skill/SOURCE.md) |

## principles

| Skill | Previous IDs | Origin |
|---|---|---|
| [`principle-attack-the-premise`](../skills/principle-attack-the-premise/SKILL.md) | `principle-attack-premise` | [Upstream](../skills/principle-attack-the-premise/SOURCE.md) |
| [`principle-boundary-discipline`](../skills/principle-boundary-discipline/SKILL.md) | — | [Upstream](../skills/principle-boundary-discipline/SOURCE.md) |
| [`principle-build-the-lever`](../skills/principle-build-the-lever/SKILL.md) | `principle-build-lever` | [Upstream](../skills/principle-build-the-lever/SOURCE.md) |
| [`principle-encode-lessons-in-structure`](../skills/principle-encode-lessons-in-structure/SKILL.md) | `principle-encode-lessons` | [Upstream](../skills/principle-encode-lessons-in-structure/SOURCE.md) |
| [`principle-explain-the-number`](../skills/principle-explain-the-number/SKILL.md) | `principle-explain-number` | [Upstream](../skills/principle-explain-the-number/SOURCE.md) |
| [`principle-guard-the-context-window`](../skills/principle-guard-the-context-window/SKILL.md) | `principle-guard-context` | [Upstream](../skills/principle-guard-the-context-window/SOURCE.md) |
| [`principle-laziness-protocol`](../skills/principle-laziness-protocol/SKILL.md) | `principle-laziness` | [Upstream](../skills/principle-laziness-protocol/SOURCE.md) |
| [`principle-migrate-callers-then-delete-legacy-apis`](../skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md) | `principle-migrate-delete-legacy` | [Upstream](../skills/principle-migrate-callers-then-delete-legacy-apis/SOURCE.md) |
| [`principle-minimize-reader-load`](../skills/principle-minimize-reader-load/SKILL.md) | — | [Upstream](../skills/principle-minimize-reader-load/SOURCE.md) |
| [`principle-model-the-domain`](../skills/principle-model-the-domain/SKILL.md) | `principle-model-domain` | [Upstream](../skills/principle-model-the-domain/SOURCE.md) |
| [`principle-outcome-oriented-execution`](../skills/principle-outcome-oriented-execution/SKILL.md) | `principle-outcome-oriented` | [Upstream](../skills/principle-outcome-oriented-execution/SOURCE.md) |
| [`principle-separate-before-serializing-shared-state`](../skills/principle-separate-before-serializing-shared-state/SKILL.md) | `principle-separate-then-serialize` | [Upstream](../skills/principle-separate-before-serializing-shared-state/SOURCE.md) |
| [`principle-sequence-verifiable-units`](../skills/principle-sequence-verifiable-units/SKILL.md) | `principle-sequence-verifiable` | [Upstream](../skills/principle-sequence-verifiable-units/SOURCE.md) |
| [`principle-subtract-before-you-add`](../skills/principle-subtract-before-you-add/SKILL.md) | `principle-subtract-first` | [Upstream](../skills/principle-subtract-before-you-add/SOURCE.md) |
| [`principle-test-behavior-not-implementation`](../skills/principle-test-behavior-not-implementation/SKILL.md) | `principle-test-behavior` | [Upstream](../skills/principle-test-behavior-not-implementation/SOURCE.md) |
| [`principle-type-system-discipline`](../skills/principle-type-system-discipline/SKILL.md) | `principle-type-discipline` | [Upstream](../skills/principle-type-system-discipline/SOURCE.md) |

## agent-workflows

| Skill | Previous IDs | Origin |
|---|---|---|
| [`architect`](../skills/architect/SKILL.md) | — | [Upstream](../skills/architect/SOURCE.md) |
| [`figure-it-out`](../skills/figure-it-out/SKILL.md) | — | [Upstream](../skills/figure-it-out/SOURCE.md) |
| [`how`](../skills/how/SKILL.md) | — | [Upstream](../skills/how/SOURCE.md) |
| [`interrogate`](../skills/interrogate/SKILL.md) | — | [Upstream](../skills/interrogate/SOURCE.md) |
| [`recall`](../skills/recall/SKILL.md) | — | [Upstream](../skills/recall/SOURCE.md) |
| [`reflect`](../skills/reflect/SKILL.md) | — | [Upstream](../skills/reflect/SOURCE.md) |
| [`show-me-your-work`](../skills/show-me-your-work/SKILL.md) | — | [Upstream](../skills/show-me-your-work/SOURCE.md) |
| [`teach`](../skills/teach/SKILL.md) | — | [Upstream](../skills/teach/SOURCE.md) |

## product

| Skill | Previous IDs | Origin |
|---|---|---|
| [`brainstorm-ideas-existing`](../skills/brainstorm-ideas-existing/SKILL.md) | — | [Upstream](../skills/brainstorm-ideas-existing/SOURCE.md) |
| [`identify-assumptions-new`](../skills/identify-assumptions-new/SKILL.md) | — | [Upstream](../skills/identify-assumptions-new/SOURCE.md) |
| [`create-prd`](../skills/create-prd/SKILL.md) | — | [Upstream](../skills/create-prd/SOURCE.md) |
| [`domain-modeling`](../skills/domain-modeling/SKILL.md) | — | [Upstream](../skills/domain-modeling/SOURCE.md) |
| [`domain-driven-design`](../skills/domain-driven-design/SKILL.md) | — | [Upstream](../skills/domain-driven-design/SOURCE.md) |
| [`information-architecture`](../skills/information-architecture/SKILL.md) | — | [Upstream](../skills/information-architecture/SOURCE.md) |

## quality

| Skill | Previous IDs | Origin |
|---|---|---|
| [`security-and-hardening`](../skills/security-and-hardening/SKILL.md) | `security-review` | [Upstream](../skills/security-and-hardening/SOURCE.md) |
| [`test-driven-development`](../skills/test-driven-development/SKILL.md) | `tdd-workflow` | [Upstream](../skills/test-driven-development/SOURCE.md) |
| [`reliability-review`](../skills/reliability-review/SKILL.md) | — | Harness-authored |
| [`test-audit`](../skills/test-audit/SKILL.md) | — | Harness-authored |

## operations

| Skill | Previous IDs | Origin |
|---|---|---|
| [`deprecation-and-migration`](../skills/deprecation-and-migration/SKILL.md) | `deprecation-migration` | [Upstream](../skills/deprecation-and-migration/SOURCE.md) |
| [`observability-and-instrumentation`](../skills/observability-and-instrumentation/SKILL.md) | `observability` | [Upstream](../skills/observability-and-instrumentation/SOURCE.md) |
| [`shipping-and-launch`](../skills/shipping-and-launch/SKILL.md) | `shipping-launch` | [Upstream](../skills/shipping-and-launch/SOURCE.md) |

## go-postgres

| Skill | Previous IDs | Origin |
|---|---|---|
| [`golang-patterns`](../skills/golang-patterns/SKILL.md) | — | [Upstream](../skills/golang-patterns/SOURCE.md) |
| [`golang-testing`](../skills/golang-testing/SKILL.md) | — | [Upstream](../skills/golang-testing/SOURCE.md) |
| [`postgres-patterns`](../skills/postgres-patterns/SKILL.md) | — | [Upstream](../skills/postgres-patterns/SOURCE.md) |
