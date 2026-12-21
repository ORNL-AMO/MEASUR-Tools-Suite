# Dryer Utility Breakdown Handoff

## Scope and compatibility

This additive output change supports [Desktop issue #4218](https://github.com/ORNL-AMO/AMO-Tools-Desktop/issues/4218)
and [Desktop PR #9060](https://github.com/ORNL-AMO/AMO-Tools-Desktop/pull/9060).
The existing `calculateDryerOperatingCost(input)` call, input object, runtime enums,
resolved sizing, and existing cost formulas are preserved. New result members are
appended to the C++ aggregate and exposed through its existing value-object binding.
Native consumers must rebuild against the updated header and library.

The user authorized the backend breakdown and consumption outputs first. Desktop
adoption and revised purge-air pricing remain follow-up work. No Suite release or
package version change is included here.

## Runtime contract

All six fields belong to `DryerOperatingCostResult`. They are returned as ordinary
numbers in a plain JavaScript object; neither the result nor its fields require
`delete()`.

| Surface | Before | After | Embind kind | Units/defaults | Ownership and cleanup | Compatibility |
| --- | --- | --- | --- | --- | --- | --- |
| `electricityCostPerYear` | Absent | Heater + motor + controls cost | `value_object` field | $/year; excludes purge production | Plain value; no cleanup | Additive |
| `coolingWaterCostPerYear` | Absent | Cooling-water cost | `value_object` field | $/year; zero for desiccant dryers | Plain value; no cleanup | Additive |
| `purgeAirCostPerYear` | Absent | Purge-air cost, retaining minimum air rate | `value_object` field | $/year; zero for types without purge | Plain value; no cleanup | Additive |
| `electricityConsumptionPerYear` | Absent | Heater + motor + controls energy | `value_object` field | kWh/year; excludes purge production | Plain value; no cleanup | Additive |
| `coolingWaterConsumptionPerYear` | Absent | Cooling-water use | `value_object` field | U.S. gallons/year; zero for desiccant dryers | Plain value; no cleanup | Additive |
| `purgeAirConsumptionPerYear` | Absent | Duty-adjusted purge-air use | `value_object` field | Standard cubic feet/year, not thousands; zero for types without purge | Plain value; no cleanup | Additive |

The original total remains the original sum of heater, motor, purge, controls,
and cooling-water costs, with its original arithmetic order. The three new cost
components reconcile to that total within floating-point rounding. Physical
consumption is calculated independently of rates, including zero rates.

## Engineering decisions pending

The [engineering follow-up](https://github.com/ORNL-AMO/AMO-Tools-Desktop/issues/4218#issuecomment-7925002262)
requests confirmation of the specific-power/control-adjustment equation and
whether the existing electricity-equivalent purge-air minimum should apply to
purchased-air and/or electricity-based pricing. This change preserves that minimum
and does not introduce a new pricing mode or infer compressor electricity use.

The formulas, units, duty factors, and worked example are documented in
[the dryer algorithm](../dox-content/calculators/compressedAir/dryer_operating_cost_calculator.dox).

## Desktop adoption

The inspected Desktop feature head was `bb50bfc4815cd24a70f64beb80db4fc01db57a04`.
Its wrapper is `src/app/tools-suite-api/compressed-air-dryer-suite-api.service.ts`;
the app output model and empty-output factory also need the six new fields.
Keep the adapter boundary and convert cooling water and purge air to the selected
display units. Condensate removal is distinct from cooling-water consumption.

Use the Boiler Blowdown mixed-opportunity pattern to populate utility-specific
results and `mixedIndividualResults` in `opportunity-summary.service.ts`. Preserve
the parent monetary total without adding different physical units together or
counting purge production twice. Trace cards, reports, copy tables, PowerPoint,
exports, saved opportunities, and unit changes.

Before downstream validation, complete the applicable Suite pre-PR review and
record the exact published beta in the linked Desktop work. Update both Desktop
dependency pins and lockfiles together, then validate its adapter, application,
and web/Electron WASM loading. No downstream validation is claimed by this backend
change.
