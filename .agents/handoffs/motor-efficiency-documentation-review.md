# Motor Efficiency Documentation Review

- Lifecycle: completed for Suite implementation; Desktop package adoption remains unverified.
- Created and last updated: 2026-12-21.
- Suite issue and review attachments: https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/208#issuecomment-6670150206
- Related Desktop coordination issue: https://github.com/ORNL-AMO/AMO-Tools-Desktop/issues/8961
- Publication and execution evidence: the documentation-review PR linked to Suite issue #208.

## Scope and approved behavior

The review covers `motorDriven/motor/motor_efficiency` across its C++ header/source,
binding, TypeScript declaration, native/WASM tests, and calculation `.dox` page.
The existing stateless API and ownership contract remain unchanged:
`motor_efficiency::calculate(Input)` returns efficiency and zero-load loss in C++;
`calculateMotorEfficiency(MotorEfficiencyInput)` accepts a plain object and returns
a numeric efficiency fraction in WASM. Neither WASM value requires `delete()`.

The user approved correcting the Specified/Standard baseline's 100-percent anchor
and explicitly declined new Suite-side input validation. The old anchor used the
scaled 125-percent efficiency, returning `0.99 * specified_efficiency` at full load.
The corrected anchor uses the scaled 100-percent value, returning the entered
efficiency. The correction also changes the interpolating polynomial and overload
quadratic for that baseline, including dependent shaft-power and optimal-power
results. The 125-percent anchor, low-load losses, coefficient tables, thresholds,
and existing negative-specified-efficiency exception remain unchanged.

## Documentation and engineering contract

- Speed is nameplate rpm; rated shaft power is hp; efficiency and load are fractions;
  motor power loss is input minus shaft output, in kW.
- The page includes all 120 coefficient rows at source precision and full-load,
  low-load, and Specified examples. MEASUR help attributes the curves to actual
  purchasable motors and the original MotorMaster database; original regression
  details remain unavailable. The 125 hp boundary and 0.99 factor are model assumptions.
- Positive power/speed, nonnegative load, and Specified efficiency in `(0, 1]` are
  caller responsibilities, not newly enforced library validation.
- Premium rated power of at least 5 hp is a recommended limitation. Smaller retained
  4-/6-pole curves can return negative efficiency; no refit or minimum check is added.
- Pole fallback, Premium mapping to 6 poles for higher pole cases, exact branch
  thresholds, and overload extrapolation remain explicit.

## Downstream and remaining verification

Desktop `PumpsSuiteApiService.nema()` and `.motorEfficiency()`, motor performance,
inventory, and indirect power calculations can consume changed Specified results.
Preserve the existing percentage/fraction conversions when adopting the package.
No Desktop source, dependency pins, saved-data shape, or WASM loading path changes
are included. There is no new breaking API migration in this change.

Native and freshly rebuilt/staged WASM regression checks cover the corrected
anchor and affected dependent outputs. Exact commands and results belong in the
PR review records and ignored local reports. Full Doxygen bibliography verification
requires `bibtex`; Desktop runtime and exact-package adoption require downstream
verification. UI validation and Premium coefficient replacement remain outside scope.
