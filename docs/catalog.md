# Managed catalog

The catalog provides a read-only inventory and planner plus an explicitly approved managed skill-file installer. Neither planning nor applying installs plugins, changes prompt routing, activates hooks, or verifies the receiving application. Version 0.7.0-catalog.1 identifies this catalog snapshot, **not** a new published plugin release. `catalog/manifest.json` records every file in every current skill, pinned Git blob SHA, public baseline revision and provenance reference. The upstream references and license files are required; harness-authored entries have no declared license. Null source revisions indicate a source note without an independently pinned upstream commit, or harness-authored content; exact distributed bytes are still pinned by each file hash.

## Receiving project

Write `.agent-harness/profile.json` in a receiving project's root (example below). Unmanaged skills and project instruction files outside the selected paths remain overlays; there is no automatic project deletion or overwrite.

```json
{
  "schemaVersion": 1,
  "catalogVersion": "0.7.0-catalog.1",
  "runtime": "codex",
  "packs": ["core"],
  "skills": ["benchmark-checklist"]
}
```

Runtime skill directories: Codex `.agents/skills`, Claude `.claude/skills`, Cursor `.cursor/skills`. This installer does not install or activate hooks, verify installed plugins or guarantee that a runtime loads skills from every supported directory. Cursor hook capability is specifically unverified. For Codex/Claude consult the existing installer instructions. A symlink in a planned path is reported as unsafe rather than followed.

From the harness repository root, `node scripts/catalog.mjs inventory` prints the verified manifest, `node scripts/catalog.mjs validate` confirms exact source bytes and full file inventory, and `node scripts/catalog.mjs plan --project /path/to/receiving/project` prints the selected file actions. This can run against a separate repository without network or dependency installation.

The receiving-project `.agent-harness/catalog-lock.json` is a local ownership record, not a certificate. Format: schemaVersion 1, catalogVersion string, runtime string, and files object mapping managed relative paths to their last installed Git blob SHA. Apply writes it only after selected files are installed and verified; unselected ownership is retained. Do not construct or modify it to declare existing unmanaged files as managed.

| Action | Meaning |
| --- | --- |
| would-create | Target absent, no ownership history |
| would-update-managed | Local file matches prior lock but differs from desired bytes |
| unchanged | Already matches desired and prior lock |
| unmanaged-identical | Bytes match but no ownership; apply refuses rather than adopting |
| blocked-unmanaged-different | Existing overlay conflicts; no overwrite |
| blocked-managed-drift / blocked-managed-missing | Prior managed path edited or deleted; no overwrite |
| blocked-unsafe-path | Symlink or unexpected file type encountered |
| retain-unselected | Prior ownership outside current selection; no deletion |

Plan exits nonzero if any blocked action is found. Both inventory and plan are read-only; a success means a valid plan, not completed installation or runtime verification. The CLI plan includes a SHA-256 `planDigest` bound to the resolved project directory, exact manifest/profile/lock bytes and ordered operations. The `mode: "read-only"` field remains unchanged.

## Apply a reviewed plan

From the trusted local harness checkout, in a separate receiving repository:

```sh
node scripts/catalog.mjs plan --project /path/to/receiving/project
# Inspect every operation and record the exact planDigest shown by the planner.
node scripts/catalog.mjs apply --project /path/to/receiving/project --expect-plan <reviewed-sha256>
node scripts/catalog.mjs plan --project /path/to/receiving/project
```

Do not pass a fresh unreviewed digest automatically: a changed plan needs review. Apply rejects stale digests, source validation failures, every blocked action and unmanaged-identical paths (adoption is not implemented). If adopting an existing identical directory is necessary, first arrange a reviewed migration of that local copy; do not fabricate a lock. Local edits and missing managed files must be resolved before applying. New files are created only at absent paths; updates replace only files whose bytes match the prior lock. Unselected files and overlays are never deleted. The lock is updated last and a second unchanged apply is idempotent. New files are ordinary non-executable data files; invoke bundled scripts via their documented interpreter. Existing managed file mode bits are preserved.

For a version upgrade, explicitly select the new catalog version in the same runtime profile, re-plan, inspect the operations and apply the reviewed digest. This operation does not update the project profile, install dependencies, run hooks, change Git refs, commit, push or deploy.

## Safety and recovery limits

Use a trusted local filesystem and keep the receiving repository quiescent during apply. An exclusive `.agent-harness/catalog-apply.lock` directory coordinates cooperating apply processes. The installer checks path segments for symlinks/unexpected types, validates observed bytes before writing, creates via no-overwrite hard links, replaces managed files atomically with complete sibling files, and rolls back ordinary I/O errors when the written content is still unchanged. Newly created empty directories are cleaned after rollback. A rollback that cannot be completed leaves the mutex and reports the affected path; it will not overwrite a concurrent edit.

This is not a multi-file filesystem transaction. There is no claim of crash/power-loss durability, persistent rollback journal, or protection against a hostile concurrent process swapping parents between checks. A crash, interrupted write, or filesystem error may leave installed bytes and the old ownership record inconsistent. Do not force recovery, remove the mutex automatically, or delete unknown temporary files. Stop other writers, inspect the profile, lock, target paths and reported evidence; restore the exact previous bytes from a trusted backup or review a manual migration. Remove a leftover empty mutex only after explicitly confirming no apply is running and resolving inconsistencies, then re-plan. A failed or interrupted apply is not proof of a successful install.

Aliases are optional per entry, resolve only to canonical IDs, and must not collide with any other alias or canonical ID. Packs contain canonical IDs only.

For source changes, deliberately update the pinned references and blob hashes together; run `node scripts/catalog.mjs validate`, `node scripts/render-skill-catalog.mjs` and `node --test tests/catalog.test.mjs tests/catalog-docs.test.mjs`. The validator is a baseline check in the current verification policy.
