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
    Motor::EfficiencyClass efficiency_class;  ///< Motor efficiency-class selection; PREMIUM supports 2, 4, or 6 poles.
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
 * @details PREMIUM requires a speed/frequency pair classified as 2, 4, or 6 poles.
 * SPECIFIED requires positive specified_efficiency; equal baseline distances select ENERGY_EFFICIENT.
 * These preconditions are not validated by the retained empirical calculation.
 * @param[in] input Motor nameplate and efficiency-class inputs.
 * @return Estimated full-load current and six 460 V current anchors, all in @unitb{\ampere}.
 */
Result calculate(const Input& input);

} // namespace estimate_fla
