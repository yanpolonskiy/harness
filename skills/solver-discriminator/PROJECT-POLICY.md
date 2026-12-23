# Portable protocol and project policy

The method is standalone. A project may define its own report destinations, decision record, reviewer-role selection, approval boundaries, accepted verification commands, and language. Treat those instructions as context for the common brief. Never hard-code a particular project's directories, identifiers, model names, or publication process in this shared skill. When project policy is stricter, follow it. Local policy cannot grant authority outside the user's request or override the separation between A and B.

## Shared brief and output

The same object is given to both agents:

```json
{
  "question": "Which data import design prevents duplicate records?",
  "inScope": ["Import API and persistence behavior"],
  "outOfScope": ["Production rollout"],
  "sources": ["spec/import.md", "src/import.ts", "tests/import.test.ts"],
  "rules": ["Use only authorized primary evidence", "Do not modify product files"],
  "authority": "The requester decides behavior changes; the implementer handles accepted mechanics",
  "projectPolicy": ["Use the project's established review process if present"]
}
```

`projectPolicy` is optional; it can name approved report locations, a project review method, model-selection/routing policy, decision register or stricter checks. Include only rules and source pointers, not previous findings, recommendations, credentials or hidden personal data. The mechanical validator rejects unknown top-level fields to reduce accidental leakage but cannot inspect the meaning of prose.

A completed A report is an object with `status: "completed"`, `findings`, `choices`, and `unknowns`. Each finding contains `id`, `severity`, `evidence`, `fact`, `consequence`, `uncertainty`, and `alternatives`. Every alternative has `option` and `tradeoff`. Each choice contains `id`, `question`, `decisionOwner`, and `alternatives`; every choice alternative also has `advantage` and `failureScenarios`. The container may include `fewerAlternativesReason` when fewer than three alternatives are genuinely feasible; each choice alternative may include `fewerFailureScenariosReason` when fewer than three scenarios genuinely exist. These excuses must be judged by the coordinator and B, not accepted by a count alone. Lists may be empty when there are no findings or no central choice; describe uncertainty in `unknowns`. Do not include unnecessary sensitive output.

Example with no findings:

```json
{"status":"completed","findings":[],"choices":[],"unknowns":["No independent runtime reproduction was available"]}
```

B receives the same common object plus the completed A report. B's report must reference A's IDs, independent evidence, verdicts, strongest counterarguments, synthesis or fourth option, missed findings and decision authority. B and synthesis are evaluated by the reviewer, not by a structural checker.

The helper prints JSON to stdout and does not write reports, spawn agents, follow source references, or perform commits. Use A and B outputs in separate clean contexts. Without the helper, the same structure and workflow apply manually.
