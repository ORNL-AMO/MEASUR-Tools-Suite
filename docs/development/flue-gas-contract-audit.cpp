/**
 * @file flue-gas-contract-audit.cpp
 * @brief Standalone diagnostic for the flue-gas remediation engineering review.
 * @details Prints current behavior and independently derived combustion references.
 * This is not a pass/fail test or an approved replacement thermodynamic model.
 * See flue-gas-remediation-technical-notes.md for inputs, assumptions, and build instructions.
 */
#include <cmath>
#include <iomanip>
#include <iostream>

#include "databases/solid_liquid_flue_gas_material_data.h"
#include "physics/gas_composition.h"
#include "processHeat/losses/gas_flue_gas_material.h"
#include "processHeat/losses/solid_liquid_flue_gas_material.h"

namespace {
namespace gas = gas_flue_gas_material;
namespace solid = solid_liquid_flue_gas_material;

void emit(const char* case_name, const char* metric, const char* kind, double value, const char* units) {
    std::cout << case_name << ',' << metric << ',' << kind << ',' << std::setprecision(15) << value << ','
              << units << '\n';
}

gas::ProcessHeatProperties methaneProperties(gas_composition::GasComposition composition,
                                             double flue_temperature = 700.0, double air_temperature = 60.0,
                                             double fuel_temperature = 60.0, double moisture = 0.0) {
    return gas::processHeatProperties(composition, flue_temperature, 0.0, air_temperature, fuel_temperature,
                                      60.0, moisture, 0.2);
}

double coalAvailableHeat(double excess_air = 20.0, double carbon_in_ash = 1.0, double ash_temperature = 400.0) {
    return solid::totalHeatLoss(600.0, excess_air, 65.0, 65.0, 0.0077, ash_temperature, carbon_in_ash,
                               70.3, 4.9, 2.2, 1.5, 8.7, 4.9, 7.5, 65.0);
}

// Independent reaction balance: one mole CH4 + 2(1+e) moles O2 + air nitrogen.
// 0.209 is specified for comparison with the current gas energy calculation;
// it is not a decision to retain this dry-air composition in the corrected model.
void methaneReactionReferences() {
    constexpr double oxygen_in_dry_air = 0.209;
    constexpr double excess_air = 0.2;
    constexpr double oxygen_required = 2.0;
    constexpr double carbon_dioxide = 1.0;
    constexpr double water = 2.0;
    const double nitrogen = oxygen_required * (1.0 + excess_air) *
                            (1.0 - oxygen_in_dry_air) / oxygen_in_dry_air;
    const double residual_oxygen = oxygen_required * excess_air;
    const double dry_products = carbon_dioxide + nitrogen + residual_oxygen;
    const double wet_products = dry_products + water;
    emit("G01", "stoich_air", "reaction_reference", oxygen_required / oxygen_in_dry_air,
         "mol_dry_air/mol_CH4");
    emit("G01", "oxygen_wet_molar", "reaction_reference", residual_oxygen / wet_products, "fraction");
    emit("G01", "oxygen_dry_molar", "reaction_reference", residual_oxygen / dry_products, "fraction");

    constexpr double humidity_ratio = 0.015; // lb water/lb dry air; 1.5 percent ratio, not relative humidity.
    constexpr double oxygen_molecular_weight = 32.0;
    constexpr double nitrogen_molecular_weight = 28.016;
    constexpr double water_molecular_weight = 18.016;
    const double dry_air_mass = oxygen_required * (1.0 + excess_air) * oxygen_molecular_weight +
                                nitrogen * nitrogen_molecular_weight;
    const double incoming_water = humidity_ratio * dry_air_mass / water_molecular_weight;
    emit("G08", "oxygen_wet_molar_humid_air", "reaction_reference",
         residual_oxygen / (wet_products + incoming_water), "fraction");
}
} // namespace

int main() {
    std::cout << "case,metric,kind,value,units\n";
    gas_composition::GasComposition methane("methane", 100, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    gas_composition::GasComposition diluted("methane and nitrogen", 50, 0, 50, 0, 0, 0, 0, 0, 0, 0, 0);
    gas_composition::GasComposition carbon_monoxide("carbon monoxide", 0, 0, 0, 0, 0, 0, 0, 100, 0, 0, 0);
    gas_composition::GasComposition hydrogen("hydrogen", 0, 0, 0, 100, 0, 0, 0, 0, 0, 0, 0);
    gas_composition::GasComposition nitrogen("noncombustible nitrogen", 0, 0, 100, 0, 0, 0, 0, 0, 0, 0, 0);
    const auto baseline = methaneProperties(methane);
    const auto nitrogen_dilution = methaneProperties(diluted);

    emit("G01", "available_heat", "observed", baseline.available_heat, "fraction");
    emit("G01", "oxygen_process_result", "observed", baseline.flue_gas_o2, "fraction_current_mass_model_adjusted");
    emit("G01", "oxygen_helper", "observed", methane.o2PercentageFromExcessAir(0.2), "wet_mass_fraction");
    emit("G01", "stoich_air_process", "observed", baseline.stoich_air, "scf_air/scf_fuel");
    methaneReactionReferences();

    emit("G02", "available_heat_wrapper_EA20", "observed", gas::totalHeatLoss(700, 20, 60, methane, 60), "fraction");
    emit("G03", "products_pure", "observed", baseline.total_generated, "lb_products/scf_fuel_approx");
    emit("G03", "products_half_methane_half_nitrogen", "observed", nitrogen_dilution.total_generated,
         "lb_products/scf_fuel_approx");
    emit("G03", "available_heat_nitrogen_dilution", "observed", nitrogen_dilution.available_heat, "fraction");
    emit("G03", "fuel_nitrogen_omitted", "reference_from_current_density", 0.5 * 0.074077, "lb/scf_fuel");
    emit("G04", "dry_CO_available_heat", "observed", methaneProperties(carbon_monoxide).available_heat, "fraction");
    emit("G05", "equal_flue_and_ambient_available_heat", "observed", methaneProperties(methane, 60).available_heat,
         "fraction");
    emit("G06", "stoich_air_composition_member", "observed", methane.stoichometric_air, "mixed_basis_not_air_volume_ratio");
    emit("G06", "specific_gravity", "observed", methane.specific_gravity, "dimensionless");
    emit("G07", "available_heat_fuel_preheated_100F", "observed", methaneProperties(methane, 700, 60, 160).available_heat,
         "fraction");
    emit("G07", "available_heat_air_preheated_100F", "observed", methaneProperties(methane, 700, 160).available_heat,
         "fraction");
    emit("G08", "available_heat_moisture_argument_1point5", "observed", methaneProperties(methane, 700, 60, 60, 1.5).available_heat,
         "fraction_ambiguous_humidity_contract");
    emit("G08", "available_heat_moisture_argument_0point015", "observed", methaneProperties(methane, 700, 60, 60, 0.015).available_heat,
         "fraction_ambiguous_humidity_contract");
    emit("G09", "hydrogen_available_heat", "observed", methaneProperties(hydrogen).available_heat, "fraction");
    emit("G09", "hydrogen_oxygen_helper", "observed", hydrogen.o2PercentageFromExcessAir(0.2), "wet_mass_fraction");
    // Independent reaction: H2 + 0.6 O2 + 0.6*(0.791/0.209) N2 -> H2O + 0.1 O2 + N2.
    const double hydrogen_nitrogen = 0.6 * (0.791 / 0.209);
    emit("G09", "hydrogen_oxygen_wet_molar", "reaction_reference", 0.1 / (1.0 + 0.1 + hydrogen_nitrogen), "fraction");
    emit("G09", "hydrogen_oxygen_dry_molar", "reaction_reference", 0.1 / (0.1 + hydrogen_nitrogen), "fraction");
    emit("G10", "noncombustible_nitrogen_available_heat", "observed", methaneProperties(nitrogen).available_heat, "fraction");

    emit("S01", "stoich_air_carbon", "observed", solid::calculateStoichiometricAir(100, 0, 0, 0, 0, 0, 0), "lb_air/lb_fuel_claimed");
    emit("S01", "stoich_air_hydrogen", "observed", solid::calculateStoichiometricAir(0, 100, 0, 0, 0, 0, 0), "lb_air/lb_fuel_claimed");
    emit("S01", "stoich_air_carbon", "reaction_reference", (32.0 / 12.0) / 0.2315, "lb_air/lb_C");
    emit("S01", "stoich_air_hydrogen", "reaction_reference", 8.0 / 0.2315, "lb_air/lb_H");
    emit("S02", "oxygen_helper_carbon_EA20", "observed", solid::calculateFlueGasO2(0.2, 100, 0, 0, 0, 0, 0, 0, 0), "wet_mass_fraction");
    // One mole C: 1 CO2 + 0.2 O2 + (1.2 * mass N2/O2 * MW O2/MW N2) N2.
    const double nitrogen_per_mole_carbon = 1.2 * (76.85 / 23.15) * 32.0 / 28.016;
    emit("S02", "oxygen_molar_carbon_EA20", "reaction_reference", 0.2 / (1.0 + 0.2 + nitrogen_per_mole_carbon), "fraction");
    emit("S03", "available_heat_carbon", "observed", solid::totalHeatLoss(700, 20, 60, 60, 0, 60, 0, 100, 0, 0, 0, 0, 0, 0), "fraction");
    emit("S03", "available_heat_carbon50_nitrogen50", "observed", solid::totalHeatLoss(700, 20, 60, 60, 0, 60, 0, 50, 0, 0, 0, 0, 0, 50), "fraction");
    emit("S04", "available_heat_legacy_BUG306_inputs", "observed", coalAvailableHeat(), "fraction");
    emit("S04", "available_heat_EA_passed_as_fraction", "observed", coalAvailableHeat(0.2), "fraction");
    emit("S04", "available_heat_carbon_in_ash_passed_as_fraction", "observed", coalAvailableHeat(20, 0.01), "fraction");
    emit("S05", "available_heat_ash400F_converted_to_C", "diagnostic_alternative", coalAvailableHeat(20, 1, (400.0 - 32.0) / 1.8), "fraction");
    const double estimated_excess_air = solid::calculateExcessAirFromFlueGasO2(0.209, 100, 0, 0, 0, 0, 0, 0, 0);
    emit("S06", "estimated_excess_air_target0point209", "observed", estimated_excess_air, "fraction");
    emit("S06", "achieved_oxygen", "observed", solid::calculateFlueGasO2(estimated_excess_air, 100, 0, 0, 0, 0, 0, 0, 0), "wet_mass_fraction");
    for (const auto& material : solid_liquid_flue_gas_material_data::get_default_solid_liquid_flue_gas_materials()) {
        if (material.substance == "Typical Wood") {
            emit("D01", "wood_oxygen", "observed_default", material.oxygen, "mass_percent");
            emit("D01", "wood_nitrogen", "observed_default", material.nitrogen, "mass_percent");
            emit("D01", "wood_ash", "observed_default", material.inert_ash, "mass_percent");
        }
    }
}
