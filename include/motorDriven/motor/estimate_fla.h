#pragma once

/**
 * @ingroup estimate_fla_calculator
 * @file estimate_fla.h
 * @brief Declares the stateless estimated full-load-current calculation.
 */

#include <array>

#include "motorDriven/motor/MotorData.h"

/**
 * @ingroup estimate_fla_calculator
 * @namespace estimate_fla
 * @brief Estimates full-load current at rated voltage and six current anchors at 460 V.
 */
namespace estimate_fla {

/** @brief Inputs used to estimate full-load motor current. */
struct Input {
    double motor_rated_power;                 ///< Motor nameplate power @unitb{\horsepower}.
    double motor_rpm;                         ///< Motor nameplate speed @unitb{\revolution\per\minute}.
    Motor::LineFrequency line_frequency;      ///< Nominal electrical line-frequency selection.
    Motor::EfficiencyClass efficiency_class;  ///< PREMIUM uses the six-pole current model above six poles.
    double specified_efficiency;              ///< Efficiency @unitb{\unitless}; must be > 0 for SPECIFIED, otherwise ignored.
    double rated_voltage;                     ///< Motor nameplate voltage @unitb{\volt}.
};

/** @brief Estimated motor current results. */
struct Result {
    double estimated_fla;  ///< Estimated full-load current @unitb{\ampere}.
    /**
     * Current anchors at 460 V @unitb{\ampere}, ordered as 0, 25, 50, 75, 100, and 125 percent load.
     * The rated-voltage and specified-efficiency adjustments apply only to estimated_fla.
     */
    std::array<double, 6> partial_load_currents;
};

/**
 * @brief Estimates full-load motor current and six partial-load current anchors.
 * @details For PREMIUM motors with eight or more poles, both the FLA and all six anchors use
 * the six-pole model. For SPECIFIED, callers supply an efficiency above zero and at most one.
 * Equal baseline distances select ENERGY_EFFICIENT. The calculator does not validate inputs.
 * @param[in] input Motor nameplate and efficiency-class inputs.
 * @return Estimated full-load current and six 460 V current anchors, all in @unitb{\ampere}.
 */
Result calculate(const Input& input);

} // namespace estimate_fla
