# Refactor Handoff

Optional working template. Prefer the PR description, linked issue, or ignored local notes; using this template does not require committing a handoff file. Follow [AGENTS.md](../../AGENTS.md#agent-operating-principles) for the limited cases that warrant a tracked handoff.

## Workflow Metadata

- Lifecycle: active | completed | archived
- Status:
- Owner:
- Created:
- Last updated:
- Suite issue:
- Suite PR:
- Desktop issue:
- Desktop PR:

## Target Module

- Domain/path:
- Logical module:
- Current files:
- Nearby examples:

## Current Public API

- C++ symbols:
- Embind runtime names:
- TypeScript declarations:
- Test-visible behavior:

## Runtime API Contract

| Surface | Before | After | Embind kind | Units/defaults | Ownership and cleanup | Compatibility |
| --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |  |

## Proposed Namespace API

- Namespace:
- Functions:
- Structs/value objects:
- Enums:
- Runtime names to preserve:

## Compatibility Decision

- Default: preserve public compatibility.
- Decision:
- Migration notes needed:
- User approval for breaking changes:
- Removed legacy surfaces:
- Behavior change approved:

## Touched Layers

- Headers/source:
- C++ tests:
- WebAssembly bindings:
- TypeScript declarations:
- WASM Mocha tests:
- Algorithm docs:

## Desktop Impact

- Wrapper or helper changes:
- Enum, unit, percentage, or nullable conversion changes:
- App models, reports, exports, or saved-data changes:
- Process-flow package changes:
- Web/Electron WASM loading changes:
- Downstream verification:

## Formulas And Units

- Engineering question and why the result matters:
- Teaching sequence or decision path:
- Final result formula:
- Supporting formulas:
- Constants:
- Units:
- Formula provenance:
- Golden inputs and expected results:
- Worked example and interpretation:
- Valid ranges, boundaries, fallbacks, and inappropriate uses:
- SME decisions required:
- Unclear or unverified items:

## Package And Release Coordination

- Change classification: additive API | breaking API | behavioral | default data | declaration-only | packaging
- Beta package version:
- Final package version:
- Desktop root dependency:
- Desktop process-flow dependency:
- Release readiness:
- Release blockers:

## Validation

- Commands run:
- Commands still needed:
- Known environment limits:

## Internal Review

- Intended PR base and candidate scope:
- Durable implementation decisions or fixes from review:
- Checks required after fixes:
- Remaining P3 findings, questions, or validation gaps:
- Execution evidence: <!-- Exact commits, both reviewers/readiness results, and full findings live in ignored local reports before publication and the PR description afterward. -->

Do not create tracked handoff updates solely to stamp exact reviewed-head SHAs or review execution statuses: that changes the candidate and invalidates its reviews. Capture durable fixes before the final candidate is committed, and follow the [two-stage PR workflow](../../docs/development/pr-workflow.md).

## Open Questions Or Blockers

-

Keep this handoff concise. Put extended investigation and review history in linked GitHub issues or a clearly labeled appendix.
