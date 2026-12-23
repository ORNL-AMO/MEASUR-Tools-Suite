#pragma once

/**
 * @ingroup motor_power_factor_calculator
 * @file motor_power_factor.h
 * @brief Declares the stateless motor power-factor calculation.
 */

#include "motorDriven/motor/MotorData.h"

/**
 * @ingroup motor_power_factor_calculator
 * @namespace motor_power_factor
 * @brief Estimates fractional motor power factor from real and apparent electrical power.
 */
namespace motor_power_factor {

/** @brief Complete motor model and operating inputs; no defaults are applied. */
struct Input {
    Motor::LineFrequency line_frequency;      ///< Nominal line frequency; used only near zero load.
    double motor_rpm;                         ///< Motor speed @unitb{\revolution\per\minute}; used only near zero load.
    Motor::EfficiencyClass efficiency_class;  ///< Efficiency model selection; used only near zero load.
    double specified_efficiency;              ///< Specified efficiency fraction @unitb{\unitless}; model input near zero load.
    double motor_rated_power;                 ///< Rated shaft power @unitb{\horsepower}.
    double load_factor;                       ///< Fraction of rated shaft load @unitb{\unitless}.
    double motor_current;                     ///< Motor line current @unitb{\ampere}.
    double motor_efficiency;                  ///< Operating efficiency fraction @unitb{\unitless}; ignored near zero load.
    double rated_voltage;                     ///< RMS line-to-line voltage at the operating point @unitb{\volt}.
};

/**
 * @brief Calculates the real-to-apparent electrical power ratio as a fraction.
 * @details Both paths use the supplied voltage and current for apparent power.
 * For abs(load_factor) < 0.001, modeled zero-load loss gives real input power.
 * Otherwise the supplied load and operating efficiency determine real input power.
 * Inputs are unvalidated. Results can be signed, greater than one or nonfinite.
 * The near-zero efficiency model requires valid motor characteristics. PREMIUM uses 2/4/6-pole
 * curves, mapping higher classified pole counts to the six-pole curve. SPECIFIED needs positive
 * specified efficiency for a physically meaningful result.
 * @param[in] input Complete motor and operating data; not modified.
 * @return Motor power factor as a dimensionless fraction, not percentage points.
 * @throws std::runtime_error In the near-zero branch when SPECIFIED has negative specified efficiency,
 * as propagated from the motor-efficiency model.
 * @see @ref motor_power_factor_calculator
 */
double calculate(const Input& input);

} // namespace motor_power_factor
