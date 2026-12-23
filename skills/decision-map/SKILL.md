---
name: decision-map
description: Map unresolved decisions or split an accepted plan into independently verifiable vertical tickets with dependencies.
---

# Decisions and work in dependency order

Start from the user outcome. Draw one node for each open decision, unknown or deliverable. For every dependency write what fact or artifact it supplies. Distinguish a preference from a real blocker. Collapse duplicate questions. A cycle needs a smaller experiment or a shared contract before either side starts.

While exploring, resolve the highest-impact unblocked question first. Record the answer and evidence, then revisit downstream nodes and retire invalid assumptions. Stop at decisions reserved to the owner.

When slicing, make the first ticket prove a thin end-to-end outcome through the real integration boundary. Each ticket needs an actor, result, scope exclusions, accepted inputs, blockers by ID, owner, observable acceptance example, failure example and test command. Keep independent slices separate. Recheck that a topological execution order exists and every requirement has a home. Return drafts unless publication is authorized.

When updating an existing map, read its identifier, status and linked decisions first. Reconcile closed nodes with shipped evidence. For an authorized tracker import create nodes first, capture assigned IDs, then wire dependencies. Resume by stable IDs after partial failure. Never recreate an ambiguous node on a blind retry.

Keep three lists visible: ready work, unresolved discoveries and exclusions. Mark human decisions separately from tasks an agent can finish alone. Before claiming a node check the current assignee and active branches. Agree the first slice, order and exclusions with the requester. Use native blocking relations when available, otherwise make dependencies navigable by stable links.
