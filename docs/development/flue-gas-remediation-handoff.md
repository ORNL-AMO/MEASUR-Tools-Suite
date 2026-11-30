# Flue Gas Remediation Handoff

## Workflow Metadata

- Lifecycle: active.
- Status: Phase 1 review packet prepared; engineering acceptance pending. Phases 2-6 not started.
- Audience: engineering review uses physical quantities and numbered decisions;
  code-level contracts stay in developer notes and are not engineering sign-off questions.
- Owner: development agent prepares evidence; engineering accepts calculation semantics.
- Created: 2026-11-18. Last updated: 2026-11-20.
- Suite issue: https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/468.
- Desktop issue: https://github.com/ORNL-AMO/AMO-Tools-Desktop/issues/9125 (product/engineering record).
- Suite PR / Desktop PR: not created.
- Non-coder engineering review: [Phase 1 review](flue-gas-remediation-phase-1.md).
- Detailed contracts, findings, references and reproduction: [developer evidence](flue-gas-remediation-technical-notes.md).

## Smaller Work Items And Repository Ownership

Suite #468 owns the calculation, source-data and teaching-document work. It is a
child of Desktop #9125, which coordinates engineering acceptance and application
delivery. The original eight Desktop review issues were transferred to Suite;
old issue URLs redirect and accepted decisions remain pending.

| Owner | Boundary and original findings |
| --- | --- |
| [Suite #469](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/469) | Oxygen/EA/humidity input meanings and units (E01/E02 definitions; F08/F19 contract). No thermal model selection. |
| [Suite #470](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/470) | Verify six source fuel analyses and correct Suite's source table (E06; F01). No existing Desktop record repair. |
| [Suite #471](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/471) | Fuel HHV, reference energy/volume conditions and supported approximation (E07 and E04 reference; F14/F08). |
| [Suite #472](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/472) | Complete-combustion products, air requirements, oxygen inversion, argument routing (F02-F05 quantities; F15 air; F16; E01 calculation/E05 air/E08 O2). Reuses #281. |
| [Suite #473](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/473) | Fuel/dry-air/dry-exhaust sensible heat, Cp/SG/density conversion (F06/F07/F09/F15 SG; F17 equal-temperature case; E04/E05 dry properties). |
| [Suite #474](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/474) | Water energy accounting, humidity allowance and saturation properties (F11 moisture/F12/F13/F17 zero-water; E02 allowance/E04 water/E05 steam/E08 condensation). |
| [Suite #475](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/475) | Ash temperature, residue/carbon basis and unburned-carbon mass/energy correction (F10/F11 ash and scaling; E03). Refines #472's complete-combustion assumption. |
| [Suite #476](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/476) | Integrated teaching documents and full Suite reference checks (F08 completeness/F18/F20; E09 developer verification). No Desktop adoption or final release authorization. |
| [Desktop #9137](https://github.com/ORNL-AMO/AMO-Tools-Desktop/issues/9137) | Idempotent repair of eligible stored defaults, preserving IDs/custom/edited/ambiguous records and saved snapshots (E06 application). |
| [Desktop #9138](https://github.com/ORNL-AMO/AMO-Tools-Desktop/issues/9138) | Adapter conversions, application results/reports, exact beta/final adoption and runtime/data verification (F19 application and cross-layer integration). |

Accept engineering ranges, reference examples and tolerances in each physical
slice (E08/E10 as applicable); #476 and #9138 check their integration. Engineering
acceptance is per affected item, not an unnecessary gate on independent reviews.
Reviewers do not need to decide programming mechanics.

## Target Module

- Domain: gas and solid/liquid process-heating flue-gas material calculations.
- Current modules: `processHeat/losses/gas_flue_gas_material`, `solid_liquid_flue_gas_material`;
  supporting `physics/gas_composition`, `gas_constants`, `processHeat/process_heat` and material databases.
- Layers: public headers, sources, matching bindings, TypeScript declarations,
  native/WASM tests, calculator and database `.dox` pages.
- Consumers: exhaust air heating, cascade recovery, steam flue recovery; Desktop
  process-heating adapters, PHAST/calculators/Steam/Treasure Hunt, materials and persistence.
- Nearby binding pattern: [dryer operating cost](../../bindings-wasm/compressedAir/dryer_operating_cost.cpp)
  for value-object semantics; preserve established target module boundaries.

## Current Public API And Runtime Contract

See the [contract matrix](flue-gas-remediation-technical-notes.md#2-current-public-contract-and-proposed-direction)
for before/proposed units, defaults, binding kinds and cleanup. Existing runtime
functions, class methods, vectors, constructors and result fields remain.
`GasCompositions` and registered vectors require `delete()`; plain result/material
value objects do not. C++ default arguments are not proof of JavaScript defaults.

## Proposed Namespace API

No namespace/module redesign. Preserve C++/WASM names, argument order, signatures
and result shapes. Legacy `totalHeatLoss` and `density` names require accurate
documentation, not a breaking rename. Existing composition fractions/percent
conventions must be inspected per function rather than standardized indiscriminately.

## Compatibility Decision

- User approved coordinated correctness/data/documentation work and an engineering
  gate, not any specific disputed replacement formula.
- Breaking names/signatures/shapes: not approved and not planned.
- Behavior changes: implement only the relevant accepted engineering decisions; record expected old/new
  numbers and downstream effect. Preserve saved assessment input shapes/snapshots.
- Approved default repair policy: idempotent exact-known-default matching, retained IDs,
  no custom/edited/ambiguous record overwrite, no store reset or global-flag reset.
- Migration: explain changed semantics/results in development/release records;
  no migration history in engineering `.dox` narratives.

## Touched Layers

Phase 1 adds this handoff, a plain-language engineering review, separate developer
evidence, and a standalone diagnostic source. Production source, bindings, declarations, tests, defaults,
package versions and Desktop files remain unchanged.

Later phases follow the documented sequence: C++/tests, bindings/types/WASM tests,
algorithm teaching pages, integrated/downstream validation, then required reviews.

## Desktop Impact

- Current inspected Desktop source: process-heating adapter divides gas O2/EA once,
  leaves humidity unchanged; solid/liquid inverse/forward humidity conversion differs.
- Moisture modal returns `humidityRatio * 100`, supporting the proposed mass-ratio
  percentage contract. This does not itself approve the corrected thermodynamics.
- Trace reports/results, Imperial/Metric conversions, stored material initialization,
  backups/import/reset and saved input copies on the actual integration branch.
- Related product intent: [wet-basis help #9061](https://github.com/ORNL-AMO/AMO-Tools-Desktop/issues/9061)
  remains open with engineering verification incomplete.
- Runtime/package and repaired-record validation has not been performed.

## Formulas And Units

- Engineering question: fuel-HHV fraction remaining after the accepted combustion
  exhaust/ash/carbon losses, with inlet enthalpy credits; not overall furnace efficiency.
- Teaching order: result/interpretation, measurement basis, physical balance, supporting
  equations/constants, worked example, limits; developer API details secondary.
- Oxygen proposal: wet molar ratio and consistent analytical inverse; fraction scales
  unchanged. Humidity proposal: percent of water/dry-air mass ratio, not relative humidity.
- Common fuel bases proposed: Btu/scf fuel for gas; Btu/lb analyzed fuel for solid/liquid.
- Constants, source references, current numbers and independent reaction examples are
  in the detailed packet; unknown fit provenance and material analyses stay unresolved.
- Full accepted gas/solid AH targets, reference state, Cp method, validity ranges,
  tolerances and invalid-input behavior require engineering acceptance (E01-E08/E10).
  E09 is development verification, not an engineering decision.

## Package And Release Coordination

- Classifications: behavioral, default data, declaration/documentation corrections;
  packaging only if a demonstrated issue requires it.
- Beta/final versions: not produced for this work.
- Desktop root/process-flow pins at inspection: both `1.2.6`.
- Release readiness: not ready; engineering contract and implementation phases remain.
- Publication: issues authorized/created; no PR, merge or package publication performed.

## Validation

- Reproducible diagnostic compiled with Clang C++20 and `-Wall -Wextra`, then ran;
  see the detailed packet for the command and scenario definitions. Nine reaction
  references also agreed with an independent rational-arithmetic calculation to 1e-12.
- Focused native tests rebuilt with repository Catch and matching calculation sources:
  14 assertions / 5 cases passed on 2026-11-18.
- `npm run check:docs` and whitespace checks passed, including the new untracked files.
- 2026-11-20 reorganization: documentation/issue ownership changed only. Verify the
  native issue hierarchy, dependency links, Markdown links and new-file whitespace;
  do not report prior numerical checks as newly rerun calculation validation.
- Still needed later: full native/WASM, physical-reference acceptance, Desktop tests and
  migrations, Doxygen/render verification and package evidence.
- Prior environment limit: missing `bibtex` prevented a clean Doxygen check; this packet
  does not claim to resolve that or validate rendered teaching pages.

## Internal Review

- Intended candidate: Phase 1 evidence only on the existing `flue-gas-docs` branch;
  no PR preparation/publication performed.
- Ensure source observations and alternatives are clearly separated; do not describe
  open product issues, historical values or baseline tests as engineering sign-off.
- Follow the repository's two-stage review gate on the actual committed candidate
  before any PR is opened; no review readiness is claimed here.

## Open Questions Or Blockers

- Engineering decisions E01-E08/E10, original material/correlation sources, and full
  independently accepted available-heat examples are outstanding.
- E09 (JavaScript defaults and cleanup) is a Phase 3 developer verification task;
  do not ask engineering reviewers to accept programming details.
- Phase 1 engineering acceptance is incomplete. Record the accepted specification
  in the affected child issue before its disputed calculation changes. Independent
  reviews may proceed without waiting for acceptance of unrelated topics.
