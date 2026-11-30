# Flue Gas Review: Start Here

Reorganized November 20, 2026. **Engineering acceptance is pending; no calculation
or fuel-data correction has been made.**

Start with [Suite #469: input definitions](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/469)
and [Suite #470: fuel analyses](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/470).
They can be reviewed independently.

## Calculation And Documentation Work — Suite

[Suite #468](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/468) contains these
eight smaller work items. Each issue states one engineering question, its evidence,
what it includes and excludes, its prerequisites and what completion means.

| Suite item | Boundary | Start after |
| --- | --- | --- |
| [1. Input definitions](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/469) | Agree on oxygen, excess-air and air-moisture units; no heat-loss formulas. | Start now |
| [2. Built-in fuel analyses](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/470) | Verify the six source analyses and correct the Suite fuel table; existing Desktop records are separate. | Start now |
| [3. Heating value and reference conditions](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/471) | Agree on fuel heating values and a common energy reference. | After 2 |
| [4. Combustion air and exhaust composition](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/472) | Balance complete combustion and correct oxygen/excess-air conversions; no thermal losses. | After 1 |
| [5. Sensible heat in fuel, air and dry exhaust](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/473) | Correct preheat credits, property conversions and dry-gas losses; exclude water and ash. | After 3 and 4 |
| [6. Water and moisture losses](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/474) | Account for water formation, fuel moisture and incoming vapor; exclude dry-gas and ash losses. | After 3 and 4 |
| [7. Ash and unburned carbon](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/475) | Correct ash sensible loss and unburned-carbon energy, with consistent burned-carbon quantities. | After 2, 3 and 4 |
| [8. Teaching documents and complete Suite results](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/476) | Reproduce complete calculation examples and finish both teaching documents; Desktop adoption is separate. | After 1–7 |

The two initial paths are input definitions → combustion quantities, and fuel
analyses → heating values/reference conditions. Those feed the separate dry-heat,
water and ash reviews. The final Suite item combines the accepted calculations and
teaching examples.

## Application Work — Desktop

[Desktop #9125](https://github.com/ORNL-AMO/AMO-Tools-Desktop/issues/9125) coordinates
engineering acceptance and application delivery. It has two application follow-ups:

| Desktop item | Boundary | Start after |
| --- | --- | --- |
| [#9137: repair stored built-in fuel records](https://github.com/ORNL-AMO/AMO-Tools-Desktop/issues/9137) | Apply accepted analyses safely to identifiable incorrect built-in records; preserve user-defined materials and saved assessment input copies. No source fuel-table or formula changes. | Suite #470 and #471 decisions |
| [#9138: adopt the corrected Suite package](https://github.com/ORNL-AMO/AMO-Tools-Desktop/issues/9138) | Correct application conversions and verify forms, results, reports, unit systems and coordinated package adoption. No new physical assumptions. | Suite #476 and the Desktop material repair |

Suite #470 owns the source fuel analyses; Desktop #9137 owns existing stored records.
Suite #476 owns the teaching documents and complete library examples; Desktop #9138
owns the complete application results.

## How To Review A Smaller Item

1. Open one issue and read its engineering question and boundary.
2. Agree with its proposed physical requirement, provide a correction, or identify
   the source/example needed to decide.
3. Record the accepted requirement, reference example, applicable range and allowable error
   in that issue. Link the accepted outcome from the Desktop coordination index.
4. Developers implement the accepted correction with its own checks and explanation.

Engineering acceptance applies to the disputed assumptions in each item. An
independent fuel-data review does not need to wait for the water-loss review, for
example. Earlier slices update their explanations as they go; the final teaching
document assembles the accepted pieces.

The original six delivery phases still apply within this smaller work list.
Completing individual corrections is separate from authorizing a combined release.

## Existing Work And Supporting Evidence

The combustion review coordinates the existing
[Suite #281 theoretical-air correction](https://github.com/ORNL-AMO/MEASUR-Tools-Suite/issues/281).
Input definitions take account of the existing
[Desktop #9061 wet-basis oxygen help request](https://github.com/ORNL-AMO/AMO-Tools-Desktop/issues/9061).

The [developer evidence](flue-gas-remediation-technical-notes.md) preserves the original
20 findings, units, constants and numerical checks. The
[implementation handoff](flue-gas-remediation-handoff.md) maps those findings to
their issue owners. Neither document is required reading to begin an engineering review.

The earlier eight Desktop review issues were transferred to Suite with their history;
their original issue links redirect to the Suite issues. No engineering decision,
source fuel value, user-defined material or saved assessment input was changed by
this reorganization.
