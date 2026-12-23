/** Stateless motor shaft-power and operating-point estimation from measured electrical power or current. */
import type { LineFrequency, LoadEstimationMethod, MotorEfficiencyClass } from "./motorEnum";

/** Complete required inputs, passed as a plain object without allocation or delete(). */
export interface MotorShaftPowerInput {
    /** Nameplate shaft power, units hp. */
    motorRatedPower: number;
    /** Measured real electrical input, units kW; ignored in CURRENT mode. */
    motorMeasuredPower: number;
    /** Nameplate speed, units rpm. */
    motorRpm: number;
    /** Nominal electrical line-frequency selection. */
    lineFrequency: LineFrequency;
    /** Efficiency model. PREMIUM uses the six-pole current model above six poles. */
    efficiencyClass: MotorEfficiencyClass;
    /** Efficiency, dimensionless fraction; used for SPECIFIED only. */
    specifiedEfficiency: number;
    /** Nameplate line-to-line voltage, units V. */
    ratedVoltage: number;
    /** Supplied full-load current, units A; zero does not select an estimated value. */
    fullLoadAmps: number;
    /** Measured operating line-to-line voltage, units V. */
    fieldVoltage: number;
    /** POWER selects measured kW; otherwise uses measured current. */
    loadEstimationMethod: LoadEstimationMethod;
    /** Measured line current, units A; ignored in POWER mode. */
    fieldCurrent: number;
}

/** Plain operating-point result; no delete() calls are required. */
export interface MotorShaftPowerResult {
    /** Mechanical motor output, units hp. */
    shaftPower: number;
    /** Operating line current, units A. */
    current: number;
    /** Real-to-apparent electrical power ratio, dimensionless fraction. */
    powerFactor: number;
    /** Mechanical-output to real-input efficiency, dimensionless fraction. */
    efficiency: number;
    /** Real electrical input, units kW. */
    power: number;
    /** Independently estimated full-load current, units A; distinct from supplied FLA. */
    estimatedFLA: number;
    /** Fraction of rated shaft load, dimensionless. The 150% search limit does not cap the result. */
    loadFactor: number;
}

/**
 * Estimates shaft power using 1% load steps. POWER preserves measured kW and CURRENT preserves amps.
 * At or below the voltage-adjusted no-load current, CURRENT returns zero shaft power, load and
 * efficiency and uses the adjusted no-load power factor with measured amps to calculate input kW.
 * Above this threshold but below the nameplate-voltage no-load current, CURRENT searches using
 * voltage-adjusted currents. Otherwise it selects the pair at nameplate voltage.
 * All eleven fields are required, including the inactive measurement. Callers validate inputs.
 * Invalid inputs can produce nonfinite results or dependency errors.
 *
 * @param input Complete motor and operating data, with units documented per field; not modified.
 * @returns Plain result: shaft hp, electrical kW, current/estimated FLA in A, and dimensionless fractions.
 * Neither the input nor result requires delete().
 */
export declare function calculateMotorShaftPower(input: MotorShaftPowerInput): MotorShaftPowerResult;

/** Runtime function contributed by the motor shaft-power binding. */
export type MotorShaftPowerModule = {
    calculateMotorShaftPower: typeof calculateMotorShaftPower;
};
