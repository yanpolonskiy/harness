---
name: delete-comment
description: Audit and remove redundant or stale code comments, move workaround excuses into tracked issues, and preserve non-obvious design decisions in ADRs. Use for scoped comment cleanup, a reproducible comment LOC estimate, or a staged ratchet against new prose comments. RU triggers include «удали лишние комментарии из кода» and «разбери комментарии в коде».
---

# Delete comments without deleting knowledge

Classify comments by meaning before editing. A scanner finds candidates; it cannot decide whether a comment is true or useful. Use the requested file, directory, or whole repository as the scope. For an estimate or a read-only audit, report findings without changing files.

## Classify and act

| Category | Evidence and action |
|---|---|
| Tautology | Repeats behavior visible in the code. Remove the prose when it adds no constraint, domain meaning or rationale. |
| Stale | Describes an obsolete implementation. Check the current callers and behavior, then remove the obsolete prose. Preserve any still-valid requirement. |
| Excuse | Justifies a hack or workaround. Find and deduplicate an actual issue describing the failure, impact and exit condition. Link the source location from the issue, then remove the excuse. |
| Decision Record | Explains a non-obvious design choice. Reuse an existing ADR or record the context, alternatives and consequence in a new ADR before shortening/removing the comment. Link relevant paths or symbols from the ADR. |

Do not force a useful comment into a deletion category. Preserve compiler/type/linter/coverage/formatter directives, shebangs and encoding declarations, executable or tool-consumed annotations, public API documentation, legal/license notices, generated material, and intentional structural banners. Do not edit generated output as a shortcut. Keep safety constraints and domain rationale until their replacement is discoverable.

External issues are external writes: prepare a reviewable title, body and destination first. Publish only when the user's authorization and the host's rules permit it. This skill and its hooks do not grant publication permission. If publication needs approval or is unavailable, show the draft and retain the original workaround comment. Never claim a draft is a filed issue.

## Reproducible inventory and estimate

The bundled scanner needs Python 3 and Pygments. Resolve the installed skill directory, including when it is a symlink, and run from the receiving Git root:

```sh
skill=.agents/skills/delete-comment
python3 -m pip install -r "$skill/scripts/requirements.txt"
python3 "$skill/scripts/comments.py" estimate src/billing
python3 "$skill/scripts/comments.py" inventory src/billing
python3 "$skill/scripts/comments.py" check src/billing
```

`estimate` reports reproducible physical comment-line candidates, not an assertion that every line may be deleted. `inventory` supplies locations for semantic review. `check` compares the staged index with HEAD for newly introduced prose comments in the selected paths. Use actual repository paths; omitted paths mean the scanner's repository scope. Report the exact command, revision, dirty/staged state, paths and exclusions with the estimate. Mixed code/comment lines remain code; do not subtract them from code LOC or promise a percentage saving before classification.

## Opt into enforcement in the receiving project

Preserve existing hooks. Add the staged `check` invocation to the project's existing lint ratchet or pre-commit entry only when adopting that policy is in scope. Pin the installed skill/scanner path and make a nonzero result fail the check. Use the scanner in an existing approved CI profile only when that integration is in scope. Do not add hosted runs solely for this skill. Demonstrate rejection of a newly staged prose comment in a disposable receiving repository, then demonstrate that an allowed semantic directive passes. The check is a conservative candidate gate; review useful prose explicitly instead of deleting it to appease a hook.

Hooks must only report or reject. Never remove comments, edit files, file issues, or write ADRs from a hook. The ratchet covers new staged prose, not automatic cleanup of the existing backlog.

## Verify and report

Review the diff for preserved directives, changed line-sensitive tooling and accidental behavior changes. Run the receiving project's required checks. Report removed categories and locations, linked issues/ADRs, preserved candidates and blocked drafts separately from scanner counts.

For example, in an invoicing service, a comment excusing a duplicate-payment retry belongs in an issue with the real reproduction and retirement condition. An idempotency design explanation belongs in the existing ADR. Deleting either before recording it would lose the reason future maintainers need.
