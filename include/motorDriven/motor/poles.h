#pragma once

/**
 * @ingroup poles_calculator
 * @file poles.h
 * @brief Declares motor pole-count classification from nameplate speed and line frequency.
 * @details Both the speed bands and the fallback use the selected line frequency.
 * @see @ref poles_calculator for formulas, speed bands, and assumptions.
 */

#include "motorDriven/motor/MotorData.h"

/**
 * @ingroup poles_calculator
 * @namespace poles
 * @brief Classifies an AC motor's pole count from its nameplate speed and line frequency.
 */
namespace poles {

/**
 * @brief Calculates the motor pole count.
 * @param[in] motor_rpm Nameplate speed @unitb{\revolutionsPerMinute}. The caller must supply a positive speed.
 * @param[in] line_frequency Nominal supply frequency (50 or 60) @unitb{\hertz}.
 * @return Even pole count from 2 through 12 @unitb{\unitless}.
 */
int calculate(double motor_rpm, Motor::LineFrequency line_frequency);

} // namespace poles
