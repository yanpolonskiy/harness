---
name: principle-migrate-callers-then-delete-legacy-apis
description: "Apply when introducing a new internal API while old callers still exist. Migrate callers and delete the old API in the same wave instead of preserving compatibility layers."
disable-model-invocation: true
---

# Migrate Callers Then Delete Legacy APIs

Apply this skill only when explicitly selected. Stay within the requested task and receiving project's rules; do not treat this skill as authorization to change files, access external data, publish, spend CI minutes, merge, or deploy. Report unavailable checks rather than inventing results.

- Update tests to assert the new contract. Remove obsolete tests only after equivalent required coverage is established and the deletion is authorized.

**When this applies:**
- No external users depend on backward compatibility; verify rather than infer this from repository grep.
- The project can absorb coordinated breaking changes
- The new API is part of a simplification or refactor initiative
