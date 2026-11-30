# Flue Gas Remediation: Developer Evidence And Contract Notes

Status: **prepared for engineering review; not an accepted replacement calculation specification**.
Last updated: 2026-11-20 (issue organization only; numerical evidence is from 2026-11-18).

- [Suite tracking issue #468](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/468)
- [Desktop product/engineering record #9125](https://github.com/ORNL-AMO/AMO-Tools-Desktop/issues/9125)
- [Engineering review in plain language](flue-gas-remediation-phase-1.md)
- [Implementation handoff](flue-gas-remediation-handoff.md)
- [Reproducible diagnostic](flue-gas-contract-audit.cpp)

This packet distinguishes observed implementation behavior, independently derived
reference relationships, and proposed engineering decisions. Current regression
values are evidence of existing behavior, not engineering acceptance. No production
calculation, declaration, material default, or Desktop record is changed in Phase 1.

The engineering review is now divided into eight Suite sub-issues under Suite #468,
with separate stored-material repair and application adoption under Desktop #9125.
Use the [short issue index](flue-gas-remediation-phase-1.md) and
[ownership mapping](flue-gas-remediation-handoff.md#smaller-work-items-and-repository-ownership)
to find the relevant slice. F/E identifiers below preserve audit traceability;
they are not an additional review list for engineers.

## Scope And Accepted Project Decisions

The user approved a coordinated Suite/Desktop remediation, preservation of public
names/signatures/result shapes, an engineering gate before disputed behavior changes,
and targeted repair of identifiable incorrect built-in material records. Preserve
record IDs, custom/modified/ambiguous materials, and saved assessment input snapshots.

The delivery sequence is engineering contract; native calculations/data; WASM/types;
teaching documents; Desktop adapters/data repair; integrated review/release. No API
redesign, broad namespace refactor, or new thermodynamic-library dependency is planned.
This document does not authorize an unreviewed change of calling convention merely
because an existing comment uses the wrong units.

The source comparison starts at Suite `6cdc87cbe596b110eadeb6da68352a8219bfc52f`
and Desktop `153b777d8a9b04f8d249f26a6138a4fc4e80712d`. Desktop's root and
process-flow Suite dependencies are both `1.2.6`; inspected Desktop source is not
proof that a freshly installed package or a running application has been verified.

## 1. Findings And Disposition Register

Classification: **C** = confirmed source/documentation conflict or defect;
**E** = engineering model/contract decision required; **D** = documentation work.
Decision IDs below identify the required engineering disposition.

| ID | Classification | Finding and evidence | Required action / phase |
| --- | --- | --- | --- |
| F01 | C/E | Default solid/liquid rows retained their numeric order when constituent positions changed in `7aaecd2`. See material mapping below. | Verify source data, accept replacement tuples and migration fingerprints (E06); native/data + Desktop. |
| F02 | C/E | Both oxygen helpers divide oxygen mass by total wet product mass. Solid/liquid prose claims a conversion to volume percentage that is absent. | Accept wet molar basis and consistent inverse (E01); native + WASM + Desktop. |
| F03 | C | Gas `totalHeatLoss` routes excess-air percentage / 100 into the oxygen parameter and uses the zero-excess-air selection path. | Supply the intended arguments explicitly; preserve signature and percent input; native + WASM. |
| F04 | C/E | Solid/liquid stoichiometric air always returns `333.333`; formula below the return is unreachable. Existing [#281](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/281) is open. | Accept units/reference calculation and validate downstream heat recovery (E05); native + consumers. |
| F05 | C/E | Energy balances omit fuel N2; gas energy products also omit input SO2 although the composition accepts it. Gas oxygen helper includes fuel N2 but leaves SO2 zero. | Close supported-species balances or explicitly document accepted exclusions (E01/E04); native + consumers. |
| F06 | C/E | Gas air-Cp slope uses a different interval from the evaluated endpoints; intercept subtracts slope / temperature. | Replace with accepted interval enthalpy method (E04/E05); native. |
| F07 | C/E | Gas fuel sensible heat uses mass-specific product Cp and is added to volumetric fuel HHV without a fuel mass/volume conversion. | Use fuel-mixture properties on the common fuel basis (E04); native. |
| F08 | C/D | Available heat is a fraction; function names/comments claim heat-loss rate or percentage. Many result fields incorrectly contain `/hour`. | Preserve names; correct meaning/units in headers, declarations, calculator and database pages. |
| F09 | C/D | Gas Cp equations mix molar and mass forms; shared correlation comments say Fahrenheit although calculators supply Rankine. Solid/liquid air Cp is labeled mass-specific despite density division. | Separate molar/mass/volume Cp, absolute temperature, coefficient units and fuel basis (E05). |
| F10 | C/E | Ash input is documented Fahrenheit but code applies Celsius-to-Fahrenheit conversion. | Retain Fahrenheit public input and remove unintended conversion if accepted (E03). |
| F11 | C/E/D | Solid/liquid prose omits percent conversions; `x_fuel` is total analysis / 100, not a dry fraction. Moisture term is called a loss but added to input heat using exhaust temperature. | Correct scaling explanations; decide moisture balance/reference (E04). |
| F12 | C/E | Gas humidity correction omits scaling, uses an unexplained `0.009` baseline, and changes water mass without updating volume for partial pressure. Prose additionally omits excess-air multiplier/threshold. | Accept humidity mass-ratio contract and complete mass/mole/enthalpy treatment (E02/E04). |
| F13 | E | Saturated-vapor correlations have no established validity/accuracy or common enthalpy reference. Gas and solid/liquid superheat intervals differ. | Accept reference state and benchmark correlations before final AH values (E04/E05). |
| F14 | E | Elemental heating-value sum is presented as general fuel HHV, without compound/oxygenated-fuel limitations. | Accept retained approximation limits or an explicitly reviewed replacement (E07). |
| F15 | C/E | Gas composition stoichiometric-air property differs by factor 32 from gas process result; specific gravity combines an inconsistent apparent reference-air molar mass. | Accept consistent property definitions/reference conditions and trace other users (E05). |
| F16 | C/E/D | Oxygen inverse returns last iterate after 100 steps without success indication; gas rounding adjustment changes oxygen independently of exact balance. | Accept analytical inverse/precision and invalid-target handling (E01/E08). |
| F17 | C/E | Dry CO gas and equal exhaust/ambient temperatures produce nonfinite AH. Zero/invalid compositions and noncombustible-only mixtures have no consistent public contract. | Accept supported domain/failure policy and remove avoidable singularities (E08). |
| F18 | D | No reproducible worked examples, decision narrative, source/validity register, or complete limits. | Rewrite both teaching pages after accepted contracts/numerics; update supporting pages. |
| F19 | C/E | Desktop inverse oxygen path divides humidity by 100; forward path does not. Both modify input objects in place. | Centralize conversion at adapter boundary without modifying caller input (E02); Desktop. |
| F20 | C/E | C++ default arguments are marked optional in TypeScript, but bindings expose raw fixed-arity functions without explicit default wrappers. | Verify actual JS behavior against a rebuilt module; preserve intended optional usage compatibly (E09); WASM/types. |

Primary implementation: [gas calculator](../../src/processHeat/losses/gas_flue_gas_material.cpp),
[solid/liquid calculator](../../src/processHeat/losses/solid_liquid_flue_gas_material.cpp),
[gas composition](../../src/physics/gas_composition.cpp), and
[gas constants](../../include/physics/gas_constants.h).

## 2. Current Public Contract And Proposed Direction

All corrections in this section are proposals until the referenced decision is
accepted. Numbers called percentages in existing comments are not automatically
percentages at runtime. Ratios of mass or volume require the denominator to be named.

| Public surface | Observed contract | Proposed meaning / decision | Kind and ownership |
| --- | --- | --- | --- |
| `GasCompositions` constructor | Eleven composition percentages are normalized by their sum to volume fractions. | Retain positive-total volume analysis; validate supported composition/domain (E08). | Runtime class; caller calls `delete()`. |
| `GasCompositions.calculateO2` / `calculateExcessAir` | EA and O2 numerically use fractions, despite percentage descriptions; O2 is wet mass-based. | Retain fraction scale; use accepted wet molar forward/inverse relation (E01). | Instance functions; numeric return, no separate cleanup. |
| `gasFlueGasMaterialProcessHeatProperties` | Temperatures Fahrenheit. O2 fraction; nonzero EA fraction takes precedence; zero EA selects O2 path. Humidity treatment is ambiguous. | Preserve argument order, Fahrenheit, fraction scales and selection rule; adopt E01/E02 humidity/oxygen meanings. Document explicit zero-EA case with zero O2. | Free function; `ProcessHeatProperties` value object, no `delete()`. |
| Result `availableHeat` | AH ratio, not Btu/hr and not multiplied by 100. | Dimensionless fraction relative to accepted HHV basis; presentation percent = 100 * AH. Do not call overall furnace efficiency. | Numeric field. |
| Result `excessAir`, `flueGasO2` | Fractions; O2 may be rounded/adjusted. | EA fraction; wet molar O2 fraction with full calculation precision (E01). | Numeric fields. |
| Result `specificHeat` | Product mass-weighted Cp in Btu/(lb product * Fahrenheit interval). | Preserve mass-specific meaning; specify evaluation/interval method (E04/E05). | Numeric field. |
| Result `stoichAir` | Dry air volume ratio, scf dry air/scf fuel, using 0.209 O2. | Same quantity with approved common reference conditions (E05). | Numeric field. |
| Result `density` | Binding exposes `total_generated`: approximate product mass per standard fuel volume, not mass flow or product spatial density. | Retain field name; document lb products/scf fuel and reference conditions (E05). | Numeric field. |
| C++ `heat_value_fuel` | Btu/scf fuel, volume-weighted constituent HHV; not exposed in `ProcessHeatProperties` binding. | Document actual C++ quantity; do not add a new runtime field as part of cleanup. | C++-only numeric member. |
| `gasFlueGasMaterialTotalHeatLoss` | Percent EA argument is misrouted as fraction O2; return is AH fraction. | Retain percent EA input and AH fraction output; fix routing; explicit ambient 60 F and zero humidity defaults. | Free function; numeric result. |
| `solidLiquidFlueGasMaterialTotalHeatLoss` | EA and carbon-in-ash are divided by 100. Composition normalized by sum. Humidity divided by 100. Ash temperature converted as if Celsius. | Retain EA/carbon-in-ash percentage scales and Fahrenheit public temperatures; accept E02/E03/E04/E07 details. Return AH fraction. | Free function; numeric result. |
| `calculateFlueGasO2` / `calculateExcessAirFromFlueGasO2` | EA/O2 fractions; compositions normalized; humidity divided by 100. | Retain fraction scales and percent-of-mass-ratio humidity input; correct O2 basis (E01/E02). | Free functions; numeric results. |
| `calculateHeatingValueFuel` | Elemental sum Btu/lb normalized analyzed fuel. | Retain signature and mass basis; qualify model applicability (E07). | Free function; numeric result. |
| `calculateStoichiometricAir` | Constant placeholder despite lb air/lb fuel description. | Implement lb dry air/lb analyzed fuel on accepted chemistry/reference basis (E05). | Free function; numeric result. |
| Material getters | Plain material value objects in registered vectors; gas `heatingValue` is mass-based although labeled volumetric. | Preserve shapes, correct units/data after verification (E05/E06). | Caller deletes registered vector; plain values need no `delete()`. |

Gas property C++ defaults are ambient 60 F, humidity 0, and EA 0; solid/liquid AH
defaults ambient to 60 F. Actual JavaScript optional-argument support remains
unverified until Phase 3. Neither the current audit executable nor a C++ default
argument demonstrates that JavaScript can omit an argument.

## 3. Material Mapping Evidence

Before `7aaecd2`, `SolidLiquidFlueGasMaterial` accepted
`C, H, S, ash, O, moisture, N`. The new structure accepts
`C, H, S, O, N, moisture, ash`. These same numeric rows therefore changed meaning:

| Material | Historical O / N / ash, mass % | Current O / N / ash, mass % |
| --- | --- | --- |
| Typical Bituminous Coal - US | 7.5 / 1.5 / 8.7 | 8.7 / 7.5 / 1.5 |
| Typical Anthracite - US | 2.1 / 0.8 / 9.8 | 9.8 / 2.1 / 0.8 |
| Typical Lignite - US | 14.2 / 0.8 / 8.3 | 8.3 / 14.2 / 0.8 |
| Fuel Oil #2 | 0 / 0.1 / 0 | 0 / 0 / 0.1 |
| Fuel Oil #6 | 0 / 0 / 0.2 | 0.2 / 0 / 0 |
| Typical Wood | 39.5 / 0.2 / 3.1 | 3.1 / 39.5 / 0.2 |

These are verified historical interpretations, **not independently sourced replacement
fuel analyses**. Original laboratory/table provenance, analysis basis, and accepted
replacement tuples remain outstanding (E06). Database tests currently duplicate the
current tuples and do not establish their engineering validity.

Reproduce the history comparison with:

```sh
git show 7aaecd2^:include/processHeat/losses/solid_liquid_flue_gas_material.h
git show 7aaecd2^:include/databases/SolidLiquidFlueGasMaterialData.h
git show 7aaecd2:include/databases/solid_liquid_flue_gas_material_data.h
```

## 4. Engineering Decision Proposals

Engineering decisions E01-E08 and E10 start **pending**. Record acceptance or a
concrete replacement in the owning child issue, link the outcome from Desktop #9125
and this handoff, and only then change the affected disputed behavior. Independent
topics need not wait for the entire audit. E09 is a developer verification task for Phase 3, not a
question for engineering reviewers or an additional Phase 1 engineering gate.
The following are recommendations for review, not permission to guess missing data.

| Decision | Recommendation for engineering review | Required acceptance evidence |
| --- | --- | --- |
| E01: oxygen and inverse | Wet molar/volume fraction, consistent with existing Desktop #9061 intent. Preserve fraction API scales. Compute balanced products including fuel inerts and incoming humidity; use full precision internally. For a complete-combustion model linear in EA, prefer analytical inversion over 100 one-percent iteration steps. | Accept oxygen basis, dry-reading conversion guidance, species treatment, inverse equation, rounding removal, and G01/S02 reference values on the selected air basis. |
| E02: humidity | Public percent-of-humidity-ratio: input 1.5 means W = 0.015 lb water/lb dry air, not 1.5% RH or water volume fraction. Convert once, use all actual dry combustion air, and include the water in both mass and mole balances. Retire the unexplained baseline subtraction unless documented provenance justifies it. | Confirm against UI moisture-modal output and existing caller intent; approve zero humidity and threshold behavior plus wet-product reference case G08. |
| E03: ash temperature/carbon | Preserve documented Fahrenheit input; use Fahrenheit temperature differences without an additional C-to-F conversion. Define whether carbon percentage is per total residue or per inert ash, and use that definition consistently in burned-carbon and ash balances. | Accept a coal example showing residue mass, carbon loss and ash sensible heat independently; specify whether carbon loss changes oxygen demand/product CO2. |
| E04: energy and water reference | Use one explicit reference state tied to the accepted HHV source, with dry species sensible enthalpy, fuel-mixture sensible enthalpy, liquid fuel-moisture input, and humid-air vapor input treated separately. Normalize gas energy per standard fuel volume and solid/liquid energy per mass analyzed fuel. Calculate interval enthalpies from accepted Cp integrals/means rather than mixing incompatible endpoints. | Accept reference temperature/pressure, HHV water phase, liquid/vapor datum conversion, integration/mean method, full numerical AH examples, and preheat credits. T0 = 60 F is the recommended candidate for the existing gas HHV data, subject to source confirmation. |
| E05: constants and gas properties | Separate molar/mass/volumetric properties and explicit standard conditions. Correct factor-32 gas air-property defect; use gas SG = mixture molecular mass / reference-air molecular mass at matching conditions. Preserve existing correlation coefficients until benchmarking supports changes. | Accept air composition, molecular weights, reference-air molecular mass, standard molar volume/densities, Rankine offset choice, Cp/saturation range and error limits; resolve #281 units in each consumer. |
| E06: defaults and migration | Verify source analyses, then approve explicit named replacement tuples. Desktop repair matches default flag, identity, and complete known incorrect tuple; preserves IDs and input snapshots; skips custom/edited/ambiguous records and is idempotent. | Source citation or explicit engineering adoption for each tuple; enumerate shipped faulty versions/fingerprints. Accept handling of existing assessments whose stored inputs retain old values. |
| E07: heating value | Retain the current elemental-sum model only with an explicit approximation label and accepted fuel/domain limitations. A more general oxygenated-fuel HHV method needs its own accepted formula and references. Do not silently introduce Dulong or measured-HHV inputs into unchanged signatures. | Accept supported fuel families, comparison against measured/source HHV, approximation error budget, and what happens outside the approved domain. |
| E08: boundaries and accuracy | Reject nonfinite inputs, negative composition/humidity/oxygen, nonpositive analysis total, noncombustible-only fuel, nonpositive absolute temperature, unsupported fuel-rich EA and unattainable O2 targets. Negative Fahrenheit temperatures alone are not invalid. Candidate failure result: quiet NaN in existing numeric outputs; adapters show a validation error rather than an apparent result. Eliminate singularities for otherwise supported zero-water and equal-temperature cases. Do not clamp AH to 0..1: external preheat can exceed 1 on a fuel-HHV denominator. | Accept exact supported domain, numeric failure convention and Desktop handling. Approve analytical-inverse limits or an explicitly reported solver-failure policy. Decide zero HHV, fuel-supplied excess oxygen, and below-dew-point applicability. |
| E09: runtime defaults (developer task) | Retain intended optional argument support through explicit compatible wrappers if rebuilt WASM does not supply it; keep full-arity calls unchanged. | Developer verification in Phase 3: rebuilt module tests for omitted/full arguments and ownership; no signature/name removals. No engineering review of binding mechanics required. |
| E10: tolerances and release impact | Separate roundoff tolerance from engineering model accuracy. Candidate algebraic reference tolerance: absolute 1e-10 for dimensionless mole ratios. Candidate C++/WASM parity: abs 1e-9 for fractions, relative 1e-8 for dimensional values. Model-vs-authoritative-data tolerance must be accepted per correlation/domain, not copied from regression epsilon. | Accept tolerances, unrounded reference results and representative impact on AH/fuel use/reporting; approve changed baselines with physical explanations. |

### Reference relationships supporting the proposals

Use a named fuel basis. For mass-based products, the proposed wet oxygen fraction is
`y_O2 = (m_O2 / MW_O2) / sum(m_i / MW_i)`. Dry oxygen excludes water from that
denominator. A dry analyzer reading requires
`y_O2,wet = y_O2,dry * (1 - y_H2O,wet)` with water established on the same balance;
the current API has no dry/wet selector, so do not add an automatic guess.

If the accepted complete-combustion product balance has
`n_O2 = nu_O2 * e` and `n_wet = P0 + A * e`, then
`e = y_O2 * P0 / (nu_O2 - y_O2 * A)` on the supported domain.
`P0` is wet product moles at stoichiometry and `A` is added wet product moles per
unit EA, including incoming air water. Both use the same fuel basis. This algebra
does not validate the underlying species/enthalpy model or oxygen-rich-fuel handling.

For a common HHV reference, the proposed accounting structure is
`AH = (HHV + inlet enthalpy credits - exhaust enthalpy - ash/carbon losses) / HHV`.
Every term in the numerator must share Btu/scf fuel or Btu/lb analyzed fuel. Water
reference phases must match the HHV definition: incoming vapor carries its own
enthalpy, whereas formation water and incoming liquid moisture require distinct
accounting. Full numerical AH targets remain pending E03/E04/E05/E07; existing
AH regression values must not be presented as independently validated examples.

The shared seed coefficients are derivable from dry methane combustion with 21%
oxygen: `A_st = 2 / 0.21 = 9.5238095`, dry stoichiometric products
`P0,dry = A_st - 1 = 8.5238095`, hence
`e = 8.5238095*y / (2 - 9.5238095*y)`. This is not a general wet-oxygen or
mass-fraction inverse. A formula's derivation is stronger provenance than naming
its numbers "empirical factors", but does not make it valid for every fuel.

## 5. Constants And Provenance Register

| Values / family | Established interpretation | Outstanding item |
| --- | --- | --- |
| `8.52381`, `9.52381`, `2` | Rounded dry-methane/21%-O2 inverse coefficients, derivation above. | Do not reuse as the corrected general inverse without E01. |
| `0.209`; `20.7/78.3/1.0`; `76.85/23.15`; `0.231` | Different air volume/mass assumptions; the mixture with 1% water is not dry air. | Select consistent conventions (E05). |
| `378.2` | Standard molar volume used for Cp-to-volume conversion, scf/lbmol. | Establish T/P definition and compatibility with constituent densities. |
| `0.0026365` | Reciprocal-volume-like conversion from lb/lbmol-fuel to lb/scf-fuel; reciprocal is about 379.29 scf/lbmol. | Does not equal 1/378.2; do not describe as lb/MMBtu conversion. |
| `0.022722`, `0.055506` | Approximately inverse CO2/H2O molecular weights, lbmol/lb; convert raw lb product/lbmol fuel to mole/volume ratios. | Correct mislabeled ft3/lb factors; reconcile precision with molecular weights. |
| `0.075`, `0.0763`, `0.0744`, `0.0846`, constituent density table | Mass per volume values, not dimensionless coefficients. | Establish standard conditions, gas identity and rounding acceptance (E05). |
| `1096.7`, `29.926`, `0.013`; `36.009`, `81.054` | Saturated-vapor enthalpy/temperature fits; callers pass water mole fraction, implying a fixed total-pressure conversion. | Original fit source, dimensionless pressure normalization before log/power, reference state, valid range and errors remain unknown. Header psia descriptions conflict with callers. |
| `460` versus shared `459.67` | Legacy rounded versus exact Fahrenheit-to-Rankine offset. | Accept whether to preserve rounded behavior; fix reference text either way. |
| `0.01788166862315`, `0.0000016704748` | Volumetric air-Cp intercept/slope inferred from dimensional use with air density division. | Source and accepted temperature range; units are Btu/(scf F) and Btu/(scf F2). |
| `0.24`, `0.25` | Fuel/ash mass-specific Cp assumptions, Btu/(lb F). | Source and fuel/temperature applicability. |
| `14100`, `61100`, `3980`, `14093` | Elemental combustion-energy approximations, Btu/lb corresponding element. | Explain rounded differences, source conditions and applicability to compound fuel HHV (E07). |
| `0.009` | Humidity baseline/threshold of unresolved original meaning. | No accepted provenance; requires E02, not a guessed physical label. |
| `100`, `1.8`, `32`, `32/12`, molecular weights | Different roles: percent scaling, C-to-F conversion, and chemical mass ratios. | Name each use; do not label every `100` a percentage-output conversion or every `32` a molecular weight. |
| `100 iterations`, `0.01`, `0.02`, `1000` | Iteration cap, fractional step, relative error threshold and oxygen fraction rounding scale. | Current 0.02 is relative error, not 2 percentage points; E01/E08 determine replacement. |

Authoritative references reviewed for this packet:

- [ASHRAE Fundamentals, Chapter 28, Combustion and Fuels](https://handbook.ashrae.org/Handbooks/F25/IP/F25_Ch28/F25_Ch28_ip.aspx):
  reference for reaction bookkeeping, distinct mass/volume air conventions,
  heating-value bases, and flue-gas heat-balance terminology. It is a candidate
  source match for several stored values, not proof of the legacy fits' origin.
- [DOE/IHEA process-heating sourcebook, third edition](https://www.energy.gov/sites/prod/files/2016/04/f30/Improving%20Process%20Heating%20System%20Performance%20A%20Sourcebook%20for%20Industry%20Third%20Edition_0.pdf):
  engineering context and interpretation of available-heat comparisons.
- [IAPWS IF97 release](https://iapws.org/technical-guidance/release/IF97-Rev):
  candidate independent benchmark for water/steam properties. No numerical IF97
  comparison or approval of the legacy saturation fits is claimed in this phase.
- [Desktop #9061](https://github.com/ORNL-AMO/AMO-Tools-Desktop/issues/9061):
  existing product intent for wet molar oxygen; this issue is open and its
  engineering verification checkbox is not complete. It is not a completed sign-off.

## 6. Reproducible Numerical Evidence

Compile from the repository root; executable and output stay outside the checkout:

```sh
clang++ -std=c++20 -Iinclude \
  docs/development/flue-gas-contract-audit.cpp \
  src/processHeat/losses/gas_flue_gas_material.cpp \
  src/processHeat/losses/solid_liquid_flue_gas_material.cpp \
  src/physics/gas_composition.cpp src/processHeat/process_heat.cpp \
  -o /private/tmp/flue-gas-contract-audit
/private/tmp/flue-gas-contract-audit
```

The program prints CSV, including nonfinite results. It intentionally does not
assert that legacy results should remain unchanged. Diagnostic alternatives are not
approved fixes. Use unrounded output for review; the table below rounds for reading.

| Case | Inputs and comparison | Current / independently derived result | Interpretation |
| --- | --- | --- | --- |
| G01 | Pure methane; EA 0.20; exhaust 700 F; air/fuel/ambient 60 F; humidity 0. Dry air explicitly 0.209 O2 for comparison. | Current AH 0.7410973694; current helper wet mass O2 0.0367278333; adjusted process O2 0.037. Reaction wet molar O2 0.0320429283; dry molar O2 0.0381560931; stoich dry-air ratio 9.5693779904. | Independent reaction reference isolates mass/wet/dry differences; it does not validate current AH. |
| G02 | Same methane/temperatures, percent-EA wrapper input 20. | Wrapper AH -0.1390193224 versus direct EA path 0.7410973694. | Wrong argument routing; no engineering basis to treat 20% EA as 20% O2. |
| G03 | Replace methane with 50/50 vol% methane/N2; same EA and temperatures. | AH remains 0.7410973694; products halve from 0.9206648000 to 0.4603324000 approximate lb/scf fuel. Fuel N2 contribution 0.0370385 lb/scf fuel is absent using current N2 density. | Confirmed missing sensible-loss contribution; density-derived mass is a compatibility diagnostic, not a new standard-state approval. |
| G04 | Pure CO; same temperatures and EA; zero inlet water/humidity. | AH NaN. | Zero water leads to log(0) then a nonfinite water heat term despite zero water mass. |
| G05 | Methane; exhaust/air/fuel/ambient all 60 F; EA 0.20. | AH NaN. | Air-Cp coefficient division by zero; physical/condensation applicability still needs E08. |
| G06 | Pure methane composition versus process stoich air. | Composition member 306.2200957; process result 9.5693780; ratio 32. Specific gravity 0.5943242442. | Factor-32 inconsistency confirmed; SG reference conditions require E05. |
| G07 | Methane case G01; preheat only fuel by 100 F, then only air by 100 F. | AH 0.7677847891 and 0.7640806685 respectively. | Baseline evidence for E04; neither is an accepted physical target. |
| G08 | Methane G01 with humidity argument 1.5 versus 0.015. | Current AH -0.6567944581 versus 0.7354720501. Independent wet-molar O2 for W=0.015 is 0.0313502421 on the stated air basis. | Exposes percentage/ratio ambiguity; reference adds inlet water from actual dry-air mass. |
| G09 | Pure hydrogen; G01 temperatures/EA and 0.209 O2 dry air. | Current AH 0.7108637068 and O2 helper mass fraction 0.0375882959. Reaction wet molar O2 0.0296664301 and dry molar O2 0.0421796165. | Reaction H2 + 0.6 O2 + N2 produces 1 H2O + 0.1 O2 + N2 per mole fuel; AH remains a baseline only. |
| G10 | Pure nitrogen with G01 temperatures/EA. | AH NaN. | Noncombustible-only input requires explicit E08 handling; not an accepted fuel case. |
| S01 | Pure carbon versus pure hydrogen; stoichiometric-air helper. | Both current returns 333.333. Independent approximate references 11.5190785 lb air/lb C and 34.5572354 lb air/lb H using atomic C=12, H=1 and dry-air mass O2=0.2315. | Deliberately specified legacy atomic approximations for comparison; final references must use accepted consistent molecular weights. |
| S02 | Pure C; EA 0.20; no fuel/air moisture; air mass N2/O2=76.85/23.15. | Current O2 mass fraction 0.0359803779; reaction molar reference 0.0347821920 using MW N2=28.016 and O2=32. | Demonstrates mass/molar distinction using the calculator's stated air mass convention. |
| S03 | Pure C versus 50/50 mass C/N2; exhaust 700 F; inlet/reference 60 F; EA input 20; no ash or moisture. | AH remains 0.8249872435. | Missing fuel-N2 exhaust enthalpy. |
| S04 | Exact BUG306 regression vector: 600 F exhaust; EA 20%; air/fuel/ambient 65 F; humidity argument 0.0077; ash 400; carbon-in-ash 1%; C/H/S/ash/O/moisture/N = 70.3/4.9/2.2/1.5/8.7/4.9/7.5. | Current AH 0.8260623346. Passing EA as 0.2 instead gives 0.8454808886; independently passing carbon-in-ash as 0.01 gives 0.8262233973. | Legacy regression fixture only; do not confuse it with a source-verified coal analysis or accepted ash convention. |
| S05 | Same S04 but replace ash input 400 with (400-32)/1.8. | AH 0.8261639218. | Diagnostic reveals current C-to-F conversion; not an approved call-site workaround. |
| S06 | Pure C, no humidity; inverse target 0.209. | Returns EA 68.4688989; forward helper returns 0.2278827975 (about 9.03% relative error). | Stops at iteration cap outside stated 2% relative tolerance; not a supported corrected-domain example. |
| D01 | Current Typical Wood default. | O/N/ash = 3.1/39.5/0.2 mass %. | Compare history table; source acceptance remains pending. |

A full physically accepted AH reference for gas and one verified solid/liquid fuel,
with unrounded intermediates and individual heat contributions, is an explicit
Phase 1 exit requirement. It is **not yet available**: E03-E07 control those values.
Do not obtain it by copying the current C++/WASM expected results.

## 7. Desktop And Integrated Consumer Map

At the inspected Desktop commit:

| Consumer | Observed mapping / risk | Verification required later |
| --- | --- | --- |
| `process-heating-api.service.ts::flueGasLossesByVolume` | Divides displayed O2 and EA by 100, passes humidity unchanged, returns AH and fraction oxygen/EA fields. | Verify supported selection paths, percent display, wet basis, humidity and no double conversion. |
| Same service `flueGasLossesByMass` | Passes displayed EA, carbon-in-ash and humidity unchanged to Suite. | Preserve percent conventions; Fahrenheit/Metric adapter preparation and accepted ash interpretation. |
| Same service `flueGasByMassCalculateExcessAir` / `flueGasByMassCalculateO2` | Both mutate inputs and divide composition/EA/O2; only inverse divides humidity by 100. | Compare forward/inverse on identical inputs; confirm no persistent mutation or asymmetric humidity. |
| Moisture modal `FlueGasLossesMoistureComponent` | Returns psychrometric `humidityRatio * 100`. | Evidence for E02 percent-of-mass-ratio contract, not relative humidity. |
| `ToolsSuiteApiService` material insertion + IndexedDB | Copies named values, calculates heating value and marks defaults; initialization flag prevents normal reseeding. | Explicit repair needed for existing users; new installs/reset must seed accepted defaults. |
| PHAST, standalone flue gas, Steam stack loss, Treasure Hunt reuse | Shared calculations may propagate corrected AH into fuel use, savings and reports. | Compare accepted examples end to end in Imperial and Metric; preserve saved input snapshots. |
| Suite air-heating, cascade, water-heating and air/water-cooling consumers | Use stoich air, Cp, AH and generated mass with additional conversion assumptions. | Trace dimensional bases before updating expectations; a corrected upstream result does not prove downstream formulas correct. |
| Root/process-flow packages | Both pinned to Suite 1.2.6. | Use exact beta/final versions and npm-generated aligned manifests/lockfiles. |

Public GitHub work also references rebuilt process-heating screens not present in
the inspected checkout. Re-scan the actual implementation branch at integration;
do not claim those consumers were verified from this older local snapshot.

### Default repair acceptance scenarios

Match only accepted known faulty built-in tuples, not a material name alone. Preserve
database IDs and mark successful repair separately from the global initialization
flag. Mark a migration complete only after all intended updates succeed; retry after
interruption without duplicate records. Verify custom records with identical names,
edited defaults, ambiguous tuples, repeated startup, new install, reset/reseed,
backup/import, and independent saved-assessment snapshots. Never infer that a saved
assessment should adopt new composition values because it retains a default's name.

## 8. Validation And Phase 1 Exit Checklist

- [ ] E01-E08 and E10 accepted or replaced in their owning review slices, with outcomes linked from Desktop #9125; E09 remains a developer task under Suite #476.
- [ ] Verified source analyses and allowed migration fingerprints recorded.
- [ ] Full gas and solid/liquid AH references supplied with physical interpretation and accepted error budget.
- [ ] Supported temperature/pressure/fuel domain and nonfinite/failure policy recorded.
- [ ] Finding register and runtime matrix updated with accepted dispositions.

Phase 1 verification is limited to reproducible native diagnostics, existing focused
native tests, source/history/caller inspection, and Markdown links/whitespace. It is
not a fresh WASM, Desktop runtime, model-accuracy, or release validation.

Verification performed on 2026-11-18:

- Standalone diagnostic compiled with Clang C++20, `-Wall -Wextra`, and ran successfully.
- Nine independent reaction-reference values were cross-checked with rational
  arithmetic to absolute 1e-12; this checks the stated algebra, not model acceptance.
- The two existing flue-gas native test files were rebuilt with the repository's
  Catch implementation and matching calculation sources: 14 assertions / 5 cases passed.
- `npm run check:docs` passed. Whitespace checks include the new untracked files.
- Full native suite, rebuilt WASM, Desktop runtime, correlation accuracy, and accepted
  available-heat reference checks have not been performed in Phase 1.

For implementation phases, build/run relevant and then full native tests;
`npm run verify:wasm` must build/stage fresh runtime files before browser tests.
Run `npm run check:docs`, Doxygen/render checks, and `git diff --check` for the
teaching rewrite. The prior Doxygen attempt produced HTML but reported missing
`bibtex`; repair that prerequisite before claiming a clean generated-document check.

Before PR publication follow the repository's self-review and fresh independent
review workflow, using the exact final comparison. No PR, commit, merge or package
publication is performed merely by preparing this engineering packet.
