# Optional agent adapters

Skills work without hooks. These adapters route user prompts to installed skills
and add a brief preflight to agent launches. Codex also records start/stop metadata. They require Node.js 22+, Git, and a POSIX
shell (`/bin/sh`, including Git Bash on Windows). Install from a local clone of
Agent Harness, using the receiving project's Git root:

```sh
node /path/to/agent-harness/adapters/install.mjs codex /path/to/project
node /path/to/agent-harness/adapters/install.mjs claude /path/to/project
```

Choose either command or both. The installer copies self-contained scripts into
`.codex/agent-harness/` or `.claude/agent-harness/`, then merges the matching hook
entries into `.codex/hooks.json` or `.claude/settings.json`. Existing settings and
hook entries are preserved. Repeating installation does not duplicate entries.
Invalid configuration, symlinks, and different existing script copies are refused
before writes. To update a script, back up and remove its old installed copy, then
rerun installation. JSON formatting is normalized; keep your configuration in Git
or make a backup first. Installation does not change `config.toml` or set trust.

The JSON files in `codex/` and `claude/` are the exact configuration templates.
`codex/config.toml` is an optional model/concurrency example: review values against
your runtime's available models, and merge individual settings manually if wanted.
Do not replace an existing TOML file or add a second `[agents]` table.

| Runtime | Event | Tools or result |
|---|---|---|
| Codex and Claude Code | `UserPromptSubmit` | Add matching installed skill instructions to model context |
| Codex | `PreToolUse` | `spawn_agent`, `collaboration.spawn_agent`, `followup_task`, `collaboration.followup_task`, `collaborationspawn_agent`, `collaborationfollowup_task` |
| Codex | `SubagentStart`, `SubagentStop` | Append metadata to `work/codex-agents.jsonl` |
| Claude Code | `PreToolUse` | `Agent`, legacy `Task` |

Restart/reload the agent as needed after changing hooks. In Codex, review the
project hooks through `/hooks` and grant trust yourself. Actual hook availability
varies by runtime; a passing command test does not prove that an app intercepts
agent calls. Until that is confirmed, explicitly run the preflight before each
launch or contextual follow-up:

```sh
cd /path/to/project
node .codex/agent-harness/agent-gate.mjs work/briefs/task.md
# For Claude use .claude/agent-harness/agent-gate.mjs instead.
```

A missing brief returns exit code 2. A ready brief starts with
`Context: work/context/task.md`, and that context file exists. A reviewer may use
`Context: none, reviewer`. Relative brief paths are relative to the hook event's
`cwd`: use the project root there, or use an absolute brief path when the agent
works from a subdirectory. Hook commands resolve installed scripts and lifecycle
journal paths from the current Git root, including calls from its subdirectories.

The Codex journal stores only timestamp, session/agent identity, model, event and
`tokens: null`; unknown token usage stays unknown. It never reads transcripts or
copies messages. Failed telemetry does not block work.

To remove an adapter, delete only the matching entries shown in its JSON template
from your configuration, then remove that runtime's `agent-harness/` directory.
Keep unrelated hooks and settings.

Run the addressable installation and command tests from the Agent Harness root:

```sh
node --test tests/router.test.mjs tests/adapters.test.mjs
```

## Automatic prompt routing

The shared [router](../hooks/skill-router.mjs) receives the submitted prompt and
adds ordered source pointers and, when they fit the output budget, full
instructions from matching, actually installed skills as
`hookSpecificOutput.additionalContext`. It does not execute a native Skill tool
call. User instructions and project rules still govern the work; context injection
does not guarantee that the model follows a method or delegates independently.

The routing catalog covers these methods.

| Skill | Example request |
|---|---|
| `agent-brief` | Prepare a task brief for an implementer |
| `agent-task` | Fix the bug in the login handler |
| `agent-decision` | Record the accepted architecture decision |
| `agent-review` | Perform an independent code review |
| `agent-handoff` | Prepare a session handoff |
| `solver-discriminator` | Compare the architecture alternatives |
| `extract-design-language` | Extract the design language from these screenshots. |
| `refine-design` | Refine the mockup without changing the layout. |
| `critique-interface` | Critique the checkout flow. |
| `harden-interface` | Check the form for network failures and retries. |
| `improve-ui` | Audit the settings screen for design system drift. |
| `web-design-guidelines` | Review UI code against the Web Interface Guidelines. |
| `art-direct-interface` | Build a distinctive festival lineup screen |
| `carry-approved-design` | Carry the approved design into the working screen without losing its composition. |
| `design-dense-workflows` | Optimize the staff queue for repeated operations using realistic populated data. |
| `verify-preview-parity` | Check that the announcement preview matches the published card and detail view across themes. |
| `plan-verification` | Plan the required verification checks for these changes. |
| `delete-comment` | Audit code comments in the payments module. |

Use `extract-design-language` to decide what to borrow from a reference and
`refine-design` to change one part of an existing composition. For an existing UI,
`critique-interface` follows a user's task and `harden-interface` checks recovery
and boundary states. The two routed imports serve narrower requests.
`improve-ui` investigates drift from local design rules without changing product
code. `web-design-guidelines` checks code against the bundled Vercel guidelines.

For new layouts, `art-direct-interface` explores a visual
direction, `carry-approved-design` preserves an already approved composition during
implementation, `design-dense-workflows` improves repeated operational work on
populated screens, and `verify-preview-parity` compares an editor preview with its
actual audience-facing representations. Generic performance work, draft image
generation, and questions about saved designs do not activate these methods.

`plan-verification` selects the receiving repository's mandatory check floor and
adds risk-driven coverage. Its bundled CLI is separate from the prompt router:
routing instructions does not run checks or enforce their results. It can also be
used without adapters. The verification policy belongs to the receiving repository;
failures, skipped checks, and blocked prerequisites must not be reported as passes.

The [matcher](../hooks/skill-intents.mjs) preserves action order and applies negation before reading installed skills. An explicit skill mentioned as an alternative to avoid is skipped. A question can request a check plan only when the catalog explicitly allows that wording. A request to simulate a network failure or check whether a preview matches a published result uses a narrow scenario rule. Conditional approval still prevents routing.

English and Russian intent patterns are explicit in
[skill-routing.json](../hooks/skill-routing.json). Routing is conservative: generic
mentions of design, code, screens, or tasks do not activate a skill. Questions
about a skill, quoted examples, fenced code and prohibitions are excluded. Explicit
`$agent-review`, `/agent-review`, and `/agent-harness:agent-review` forms also work;
the `agent-harness:` namespace is preserved and checked before canonical-name
matching. Commands addressed to another plugin remain that plugin's commands and
do not activate our same-name skill. Inline code containing just an explicit skill
name also works when used as a request. This is a local context router; it does not
verify that a plugin command is enabled in the host.

Separate actions receive their matching skills in request order, with duplicate
skills removed. Match positions in the submitted text determine that order, so
comma-separated actions and ordinary conjunctions do not depend on catalog order.
Catalog order breaks ties at the same position. Explanatory questions, including
polite requests to explain how a method works, are excluded before intent matching.
A narrow declarative `questionAny` exception for `plan-verification` accepts
current-change questions such as “Which checks should I run for this diff?” and
“Что прогнать перед пушем этой ветки?”. It activates only the declared method;
definitions and questions about what a skill does remain excluded.
Conditional sentences and action lists starting with a prohibition are skipped as
a unit rather than turned into unconditional requests by splitting conjunctions.
This is a small rule-based router, not a general language parser: unlisted
phrasings may need an explicit skill name. Negative stylistic descriptions can
still request design work; an instruction not to change a layout does not route
to design when the requested work is an API fix.

Every response starts with the selected `SKILL.md` paths in request order. The
complete serialized UTF-8 hook output is capped at 8,000 bytes. When full skill
bodies exceed that budget, the router returns the complete ordered pointer list
and an instruction to read every selected file in full. It never includes partial
excerpts. If unusually long paths alone exceed the budget, it emits no routing
context rather than truncate the source list. This bound also applies to native
plugin hooks; loading large skill files then remains an action for the agent.

Intent filtering happens before skill discovery or Git calls. With no candidate
intent, skill directories are not inspected. Candidate discovery reads a bounded
frontmatter prefix, and full contents are loaded only for matching skills. Missing,
unreadable, oversized files (over 128 KiB), or frontmatter extending past 4 KiB are
skipped. Invalid events/input or a broken catalog never block a user prompt and do
not copy the submitted prompt into diagnostics or a journal.

## Independent installation and plugin locations

Install any subset of the skills separately; the adapter does not copy them or
refer to missing methods. It discovers installed `SKILL.md` files, follows skill
directory symlinks, and recognizes a single namespace directory level. Project
installations take priority over global installations:

- Codex: `.agents/skills`, `.codex/skills`, then `.claude/skills`.
- Claude Code: `.claude/skills`, then `.agents/skills`.
- Extra project-relative skill roots registered below.
- For Claude plugin hooks: `${CLAUDE_PLUGIN_ROOT}/skills`, when that documented
  runtime environment variable is provided.
- The corresponding directories under the user's home (project adapter modes only).

The receiving Git root is found from the hook event's `cwd`, so hooks also work
when submitted from a repository subdirectory. Outside Git, the router uses the
hook `cwd`. Source paths in injected context are relative to that root, including
paths to global or separately registered installations. No checkout path is baked
into the router, catalog or installed hook commands.

The native package hook invokes the router with `plugin` instead of `codex` or
`claude`. This mode works in both Codex and Claude and resolves skills exclusively
from the installed package's own `skills/` directory, relative to the router file.
Project, home, and registered roots are ignored in this mode so an unrelated
same-name installation cannot replace this package's instructions.

Plugin cache layouts and runtime activation differ. Project adapters do not scan
arbitrary caches. For other adapter layouts, register the actual skill directory using a relative path from
the receiving Git root (repeat the flag for multiple locations):

```sh
node /path/to/agent-harness/adapters/install.mjs codex /path/to/project \
  --skills-dir ../agent-harness/skills
```

This merges unique roots into `.codex/agent-harness/skill-roots.json` (or `.claude/`
for the Claude adapter). The directory must exist at installation time; missing
locations later are skipped. Existing user settings and roots are preserved.
Absolute registered paths are rejected. Only register skill sources you trust.
If a plugin or its cache moves, update the registered relative root.

To inspect the installed hook contract directly from the receiving project root:

```sh
node .codex/agent-harness/skill-router.mjs codex <<'JSON'
{"hook_event_name":"UserPromptSubmit","prompt":"$agent-review"}
JSON
```

An installed matching skill produces documented JSON context with a source pointer; an absent skill or
unrelated prompt produces no stdout. For Claude, change the script directory to
`.claude/` and the final argument to `claude`.

## Extending the convention

The catalog declares `namespace: "agent-harness"`. Add a route to
`hooks/skill-routing.json` with a canonical `skill` frontmatter name,
nonempty `any` array of Unicode, case-insensitive regular expressions, and optional
`exclude` array. A `questionAny` array may declare narrowly scoped current-task
questions that can bypass the explanatory guard for that route only; do not use
it for generic definitions or questions about a skill. Put specialized routes ahead of broad ones. No JavaScript edit is
needed. Include positive requests in both supported languages and negative cases
in `tests/router.test.mjs`, then run the targeted command above. Install the entire
skill directory so its relative references remain available.

The installer copies the catalog beside the shared router. Existing different
copies are refused rather than overwritten: back up and remove old adapter copies
before updating. Keep customized catalogs and merge your additions when upgrading.

## Runtime contract and trust limits

The implementation follows the current official
[Codex hooks contract](https://learn.chatgpt.com/docs/hooks) and
[Claude Code hooks contract](https://code.claude.com/docs/en/hooks):
`UserPromptSubmit` has `prompt` and common `cwd` input, no event matcher, and accepts
`hookSpecificOutput` with `hookEventName: "UserPromptSubmit"` and an
`additionalContext` string on exit code 0. The router's own byte cap and whole-file fallback keep hook output bounded. The
shared native handler sets the Codex additional context threshold to 5,000 tokens.
The shared manifest also passes Claude Code validation. The documented
[`CLAUDE_PLUGIN_ROOT`](https://code.claude.com/docs/en/plugins/manifest-reference)
locates the native hook command; plugin mode discovers the bundle itself through
`import.meta.url` and does not trust that environment variable for skill identity.

Hook registration still requires the installed runtime to support the event and
trust/enable the local configuration. Codex users grant trust through `/hooks`;
this installer never grants it. Native plugin installation and a separate project
adapter are alternative activation paths: avoid enabling both for the same router,
or context may be injected twice. Tests run actual hook commands in temporary
receiving Git repositories; they establish executable behavior and JSON shape,
not automatic interception or instruction compliance in every hosted app.

### Codex with opaque delegation messages

Codex CLI 0.177.4 can send the tool namespace without a separator and hide the message. Follow [the per-call preparation procedure](../skills/agent-brief/SKILL.md) before delegating. The hook consumes a short-lived record in the project work directory keyed by the session, action and exact recipient. It stores a relative brief path only. Preparation requires the Codex thread environment and a writable work directory. Plaintext hooks still check every visible brief reference. After upgrades, refresh the installed gate as well as the managed skill. Back up the old script and compare it with its pinned source before replacing an unmodified copy through the installer.
