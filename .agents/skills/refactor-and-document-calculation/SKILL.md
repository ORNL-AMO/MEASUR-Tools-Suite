---
name: refactor-and-document-calculation
description: Refactor or split a MEASUR calculation module while keeping C++, tests, WebAssembly bindings, TypeScript declarations, and algorithm documentation synchronized. Use for namespace conversions, binding modernization, or calculation documentation that spans repository layers.
---

# Refactor And Document A Calculation

Preserve calculation behavior and public compatibility unless the user explicitly approves a behavior or breaking API change.

## Ground The Work

1. Read `AGENTS.md`, `ARCHITECTURE.md`, and the applicable style, documentation, TypeScript, and WASM-test guides.
2. Read [the persona workflow](../../README.md) and all five persona files it lists before executing a full cross-layer refactor.
3. Inspect the target across `include/`, `src/`, `bindings-wasm/`, `ts_def/`, `tests/cpp/`, `tests/wasm-mocha/`, legacy `tests/wasm/`, and `docs/dox-content/`.
4. Use the exact canonical example in `AGENTS.md` that matches the binding pattern. Do not infer a pattern from an entire domain directory.
5. Record shared context in the PR description, linked issue, or ignored local notes: GitHub links, compatibility, runtime API contract, formulas, units, package coordination, and validation. The [handoff template](../../templates/refactor-handoff.md) is optional; do not add a tracked handoff by default. References to "handoff" below mean this shared context.

If the public WASM surface, behavior, default data, declarations, or packaging affects AMO-Tools-Desktop, also use `coordinate-suite-desktop-change` and link the Desktop issue.

## Perform The Persona Sequence

Follow the persona responsibilities in this order:

1. Refactor Planner: make the handoff decision-complete before implementation.
2. C++ Namespace Refactorer: update headers, source, Doxygen API comments, and focused C++ tests together.
3. WebAssembly TypeScript Steward: update the binding, declaration, module export, and typed WASM test together.
4. Algorithm Docs Author: write an engineering teaching document that frames the engineering question, presents and interprets the final result first, teaches the decision path and supporting formulas, works a representative example, and explains units, provenance, assumptions, boundaries, and inappropriate uses.
5. Verification Reviewer: compare the integrated diff with the handoff and record what actually passed.

Do not change formulas, constants, parameter order, defaults, sentinel handling, or expected results merely to make the refactor cleaner. When source, tests, and prose disagree, record the conflict and use explicit engineering intent or tested behavior; do not guess.

## Compatibility And Cleanup

- Preserve current C++ and runtime names by default.
- A breaking change requires explicit user approval recorded in the handoff.
- For an approved breaking refactor, remove superseded wrappers, headers, runtime constructors, declarations, and compatibility-only tests rather than retaining an unrequested parallel API.
- Record memory ownership for runtime classes, registered vectors, and nested runtime objects.

## Verification And Handoff

Run the narrowest relevant checks first, then the integrated checks required by `AGENTS.md`. For WASM-facing work, use `npm run verify:wasm` so browser tests use newly built artifacts.

Before finishing:

- Before opening a pull request, complete both stages of the pre-PR internal review gate in [the persona workflow](../../README.md)
  using `.github/skills/measur-code-review/`. Keep exact commits, execution statuses, findings/dispositions, and readiness
  in ignored local reports and the PR description. Record implementation decisions and fixes in the PR description
  or linked issue; do not create evidence-only handoff commits.
- If a tracked handoff is warranted under `AGENTS.md`, keep its lifecycle accurate.
- Keep long investigation history in linked GitHub issues or an appendix.
- Report commands that passed, commands that failed, and commands that could not run.
- Do not describe stale WASM tests as validation of the changed source.
