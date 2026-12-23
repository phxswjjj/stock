---
name: formal-verify-stock
description: Check explicit properties of Stock domain code using bounded exhaustive enumeration or a suitable verifier. Use when asked for formal verification of portfolio calculations or other precisely scoped invariants.
---

# Formal verification for Stock

State the property, input domain, assumptions, and whether the result is bounded or universal before reporting a result.

## Portfolio calculations

Run from the repository root after installing the locked dependencies:

    node .agents/skills/formal-verify-stock/scripts/check-item.cjs

The checker loads the actual Item subclasses from src/app/portfolio/summary/item.ts through TypeScript transpilation. It exhaustively checks integer prices and costs from -20 through 20, plus null cost, for TWSE, OTC and ETF items. It checks difference, missing and zero cost handling, and the rounded return's error bound. A failing case prints the class and inputs.

For changed rules, update the property specification and checker deliberately. Review the expected behavior with the user's requirements. Extend the domain to include relevant fractional values if needed and account for floating-point arithmetic. Passing this finite domain does not prove the property for all JavaScript numbers.

## Other properties

Identify a small state space and a precise invariant. Prefer an existing model checker or proof tool when the property requires unbounded reasoning. Connect the model to the implementation and document any abstraction. Produce a counterexample for failures and distinguish model results from implementation guarantees. Do not silently treat sampled tests as exhaustive proof.

