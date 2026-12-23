/** Stateless motor power-factor calculation with loaded and near-zero-load paths. */
import type { LineFrequency, MotorEfficiencyClass } from "./motorEnum";

/** Complete required inputs; passed as a plain object without allocation or delete(). */
export interface MotorPowerFactorInput {
    /** Nominal line-frequency selection; used only when abs(loadFactor) < 0.001. */
    lineFrequency: LineFrequency;
    /** Motor speed, units rpm; used only near zero load. */
    motorRpm: number;
    /** Motor efficiency model; near-zero PREMIUM maps classified pole counts above six to its six-pole curve. */
    efficiencyClass: MotorEfficiencyClass;
    /** Specified efficiency, dimensionless fraction; near-zero SPECIFIED uses it, other classes ignore it. */
    specifiedEfficiency: number;
    /** Motor rated shaft power, units hp. */
    motorRatedPower: number;
    /** Fraction of rated shaft load, dimensionless; abs(value) < 0.001 selects the near-zero path. */
    loadFactor: number;
    /** Motor RMS line current, units A. */
    motorCurrent: number;
    /** Operating motor efficiency, dimensionless fraction; ignored near zero load. */
    motorEfficiency: number;
    /** RMS line-to-line voltage at the operating point, units V. */
    ratedVoltage: number;
}

/**
 * Calculates motor power factor as the ratio of real to apparent electrical power.
 * Both paths use the supplied voltage and current for apparent power.
 * For abs(loadFactor) < 0.001, modeled zero-load loss gives real input power.
 * Otherwise the supplied load and operating efficiency determine real input power.
 * All fields are required. No numerical validation, defaults or clamping are applied.
 * Results can be negative, greater than one or nonfinite.
 * For a physically meaningful near-zero SPECIFIED model, specifiedEfficiency must be positive;
 * negative values propagate the model's error.
 *
 * @param input Complete nameplate and operating data, with per-field units documented above; not modified.
 * @returns Power factor, dimensionless fraction (normally 0-1), not percentage points.
 * The plain input and scalar result require no delete() calls.
 */
export declare function calculateMotorPowerFactor(input: MotorPowerFactorInput): number;

/** Runtime function contributed by the motor power-factor binding. */
export type MotorPowerFactorModule = {
    calculateMotorPowerFactor: typeof calculateMotorPowerFactor;
};
