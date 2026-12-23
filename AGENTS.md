# Maintaining Agent Harness

Follow the [evidence policy](hooks/evidence.md) in all work. Link every factual claim to the exact source you inspected, including verification and deployment reports. Mark unverified claims explicitly.

Each skill lives in skills/<name>/SKILL.md and can be installed independently. Use English for the frontmatter, instructions, examples, bundled scripts, and templates. Keep the README pack counts, routing examples, and manifest in sync with skill names. Run `node scripts/render-skill-catalog.mjs` after changes to the manifest; the generated source and skill indexes are checked in the suite. Run node --test tests/*.test.mjs from this directory. Test CLI changes from a separate receiving project, including skill directories installed as symlinks.

For each new original skill, write a description that identifies the user's task. Register its English and Russian triggers in `hooks/skill-routing.json` and add a realistic matching request and a close nonmatch to the routing tests. The catalog coverage test checks all original skill directories. Imported skills carry a SOURCE.md and use their upstream descriptions.

When a source project adopts a reusable improvement, name a task in a second project and the failure or design choice the improvement addresses. Extend an existing skill or check where it fits. Use executable checks for deterministic rules and skills for decisions that depend on context. Link the accepted source revision, exercise a representative case outside the source project, and publish the harness change independently. Keep local product settings and private user data in the source project.

Use the versioned verification policy for changes to this repository. Run `node skills/plan-verification/scripts/verify.mjs run --base <integration-ref>` and add `--release` for a release candidate. Keep every required check. If a check fails or cannot run, report that outcome.
