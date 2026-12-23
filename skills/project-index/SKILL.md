---
name: project-index
description: Write a repository README, maintain llms.txt and llms-full.txt, or produce a verified project map for agents.
---

# Maintain entry points from one source

Identify the audience and inspect the actual entry points, supported versions, sample configuration, tests and license. Run the shortest documented path in a clean local fixture. Record prerequisites, commands, observable success, cleanup and common failure recovery. In a README, start with the problem and a small working example. Link to ownership, contribution and operational details where they live.

For llms.txt use a single project heading, a short blockquote summary, critical constraints and grouped Markdown links with a sentence explaining when to follow each. Put optional references last. For llms-full.txt expand only approved public text in index order with source headings. Exclude secrets, private logs, generated dumps and third-party text without redistribution rights.

Resolve links from the output directory, check each target and compare the index with actual commands and public interfaces. Keep hand-written material outside generated ranges. On refresh, show drift and stale references. Never infer a license or fabricate installation results.

Choose a README outline that matches the artifact. For a library show supported versions, install, import, smallest call, return value and errors. For a CLI show input, exact command, stdout, exit status, side effects and recovery. For a service show local prerequisites, configuration without secrets, startup, health probe and teardown. For a collection use a short decision table of tasks, entry points and limitations.
