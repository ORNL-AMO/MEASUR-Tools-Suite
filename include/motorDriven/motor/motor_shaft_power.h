#pragma once

/**
 * @ingroup motor_shaft_power_calculator
 * @file motor_shaft_power.h
 * @brief Declares motor shaft-power estimation from measured electrical power or current.
 */

#include "motorDriven/motor/MotorData.h"

/**
 * @ingroup motor_shaft_power_calculator
 * @namespace motor_shaft_power
 * @brief Stateless motor operating-point and mechanical shaft-power estimation.
 */
namespace motor_shaft_power {

/** @brief Complete required motor nameplate and measured operating data. */
struct Input {
    double motor_rated_power;                 ///< Nameplate shaft power @unitb{\horsepower}.
    double motor_measured_power;              ///< Measured real electrical input @unitb{\kilo\watt}; ignored in CURRENT mode.
    double motor_rpm;                         ///< Nameplate speed @unitb{\revolution\per\minute}.
    Motor::LineFrequency line_frequency;      ///< Nominal electrical line-frequency selection.
    Motor::EfficiencyClass efficiency_class;  ///< Efficiency model; current-model PREMIUM supports 2/4/6 poles.
    double specified_efficiency;              ///< Efficiency fraction @unitb{\unitless}; used for SPECIFIED only.
    double rated_voltage;                     ///< Nameplate line-to-line voltage @unitb{\volt}.
    double full_load_amps;                    ///< Supplied full-load current @unitb{\ampere}; zero is not an estimation sentinel.
    double field_voltage;                     ///< Measured operating line-to-line voltage @unitb{\volt}.
    Motor::LoadEstimationMethod load_estimation_method; ///< POWER selects measured kW; otherwise uses measured current.
    double field_current;                     ///< Measured line current @unitb{\ampere}; ignored in POWER mode.
};

/** @brief Estimated operating point; all members are plain values without cleanup. */
struct Result {
    double shaft_power;    ///< Mechanical motor output @unitb{\horsepower}.
    double current;        ///< Operating line current @unitb{\ampere}.
    double power_factor;   ///< Real-to-apparent electrical power ratio @unitb{\unitless}.
    double efficiency;     ///< Mechanical-output to real-input efficiency fraction @unitb{\unitless}.
    double power;          ///< Real electrical input @unitb{\kilo\watt}.
    double estimated_fla;  ///< Independently estimated full-load current @unitb{\ampere}, not the supplied FLA.
    double load_factor;    ///< Interpolated fraction of rated shaft load @unitb{\unitless}.
};

/**
 * @brief Estimates motor shaft power and the corresponding electrical operating point.
 * @details At or below the voltage-adjusted no-load current, CURRENT returns zero shaft power,
 * load and efficiency. It uses measured amps and the adjusted no-load power factor for input kW.
 * Above that threshold but below the nameplate-voltage no-load current, it searches using
 * voltage-adjusted currents. Otherwise it selects the pair at nameplate voltage.
 * Both methods use 1% load steps. The 150% search limit does not cap the interpolated result.
 * Callers validate inputs. Invalid inputs can produce nonfinite results or dependency errors.
 * @param[in] input Complete motor and operating data with units documented per member; not modified.
 * @return Shaft power in hp, electrical input in kW, current/estimated FLA in A, and fractional results.
 * @see @ref motor_shaft_power_calculator for formulas, worked examples and model limits.
 */
Result calculate(const Input& input);

} // namespace motor_shaft_power
