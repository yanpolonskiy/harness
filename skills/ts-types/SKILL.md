---
name: ts-types
description: Review TypeScript inference, generic utilities, discriminated unions, branded identifiers and runtime boundaries.
---

# Prove a type contract at its call sites

Start with a valid call, an invalid call and the actual value at runtime. Prefer inference from a real input. For example, a selector with T and K extends keyof T should return T[K]. Check optional keys, readonly inputs and unions. Use mapped types for key transformations, template literals for constrained names and conditional infer for extraction. Decide explicitly whether a conditional should distribute over a union. Bound recursive path types with a leaf case.

Distinguish IDs at the validated construction boundary. Carry the remaining requirements in a builder's generic state and expose completion only when none remain. Narrow unknown input with runtime validation before refining it. Check exhaustiveness by passing the residual value to a never parameter. Type assertions, non-null assertions and explicit generic arguments need a reason and a matching runtime invariant.

Compile positive examples and negative examples with a targeted @ts-expect-error. Confirm that removing the restriction breaks the negative test. Exercise parsing and any key transformation separately at runtime. Avoid leaking any through public return types. Report the first failing call and the narrowest fix.
