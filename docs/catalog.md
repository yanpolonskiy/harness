# Managed catalog pilot

The catalog is a read-only inventory and planning layer. The planner itself does not install plugins, change prompt routing or run verification. Version 0.6.0-catalog.3 identifies this catalog snapshot, **not** a new published plugin release. `catalog/manifest.json` records every file in every current skill, pinned Git blob SHA, public baseline revision and provenance reference. The upstream references and license files are required; harness-authored entries have no declared license. Null source revisions indicate a source note without an independently pinned upstream commit, or harness-authored content; exact distributed bytes are still pinned by each file hash.

## Receiving project

Write `.agent-harness/profile.json` in a receiving project's root (example below). Unmanaged skills and project instruction files outside the selected paths remain overlays; there is no automatic project deletion or overwrite.

```json
{
  "schemaVersion": 1,
  "catalogVersion": "0.6.0-catalog.3",
  "runtime": "codex",
  "packs": ["core"],
  "skills": ["benchmark-checklist"]
}
```

Runtime skill directories: Codex `.agents/skills`, Claude `.claude/skills`, Cursor `.cursor/skills`. This pilot does not install or activate hooks, verify installed plugins or guarantee that a runtime loads skills from every supported directory. Cursor hook capability is specifically unverified. For Codex/Claude consult the existing installer instructions. A symlink in a planned path is reported as unsafe rather than followed.

From the harness repository root, `node scripts/catalog.mjs inventory` prints the verified manifest, `node scripts/catalog.mjs validate` confirms exact source bytes and full file inventory, and `node scripts/catalog.mjs plan --project /path/to/receiving/project` prints the selected file actions. This can run against a separate repository without network or dependency installation.

The optional receiving-project `.agent-harness/catalog-lock.json` is a prior reviewed ownership record, not a certificate. Format: schemaVersion 1, catalogVersion string, runtime string, and files object mapping managed relative paths to their last installed Git blob SHA. No command currently creates, changes or trusts a lock to authorize writes. Do not construct it by declaring existing unmanaged files as managed.

| Action | Meaning |
| --- | --- |
| would-create | Target absent, no ownership history |
| would-update-managed | Local file matches prior lock but differs from desired bytes |
| unchanged | Already matches desired and prior lock |
| unmanaged-identical | Bytes match but no ownership; requires explicit adoption decision later |
| blocked-unmanaged-different | Existing overlay conflicts; no overwrite |
| blocked-managed-drift / blocked-managed-missing | Prior managed path edited or deleted; no overwrite |
| blocked-unsafe-path | Symlink or unexpected file type encountered |
| retain-unselected | Prior ownership outside current selection; no deletion |

Plan exits nonzero if any blocked action is found. Both inventory and plan are read-only; a success means a valid plan, not completed installation or runtime verification. An eventual apply operation must use rechecked bytes, reviewed ownership and safe filesystem operations rather than trusting a stale plan.

Aliases are optional per entry, resolve only to canonical IDs, and must not collide with any other alias or canonical ID. Packs contain canonical IDs only.

For source changes, deliberately update the pinned references and blob hashes together; run `node scripts/catalog.mjs validate` and `node --test tests/catalog.test.mjs`. The validator is a baseline check in the current verification policy.

## Product and architecture pack

The optional `product` pack adds discovery (triad ideation and assumption validation), decision-ready PRDs, information architecture, domain vocabulary/ADRs and DDD. The engineering pack also gains C4 architecture documentation and evidence-led module deepening. Import sources and licenses are pinned per skill. These are instructions and document templates, not proof of product metrics or implemented architecture. The architecture review helper uses offline artifacts and only authorized evidence.
