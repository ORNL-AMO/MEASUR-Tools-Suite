import { assert } from 'chai';
import createModule, {
    type DryerType,
    type DryerOperatingCostInput,
    type DryerOperatingCostResult,
    type MeasurToolsSuite,
} from 'measur-tools-suite';

describe('Dryer Operating Cost V2', function () {
    let moduleInstance: MeasurToolsSuite;

    before(async function () {
        moduleInstance = await createModule({
            locateFile: (filename: string) => '/base/bin/' + filename
        });
    });

    function workbookInput(
        dryerType: DryerType,
        purgeRate: number,
        designDDCPercentage: number,
        regenerationCycleLength: number,
        heatingHoursPerDay: number
    ): DryerOperatingCostInput {
        return {
            dryerType,
            flowRate: 1752,
            pressure: 50,
            temperature: 100,
            annualOperatingHours: 8736,
            costOfElectricity: 0.08,
            costOfCompressedAir: 0.2,
            costOfCoolingWater: 0.25,
            heaterPower: 0,
            heatingHoursPerDay,
            purgeRate,
            purgeFlowRate: 0,
            designDDCPercentage,
            regenerationCycleLength,
            motorPower: 0,
            purgeInputMode: moduleInstance.PurgeInputMode.PercentOfDryerCapacity,
        };
    }

    // Keep the original workbook fixture unchanged as a regression for existing outputs.
    function validateOutput(actual: DryerOperatingCostResult, expected: Pick<DryerOperatingCostResult,
        'waterRemoved' | 'totalCostPerYear' | 'heaterPower' | 'heatingHoursPerDay' | 'purgeRate' |
        'designDDCPercentage' | 'purgeFlowRate' | 'motorPower' | 'regenerationCycleLength'>): void {
        assert.approximately(actual.waterRemoved, expected.waterRemoved, 0.01, 'waterRemoved');
        assert.approximately(actual.totalCostPerYear, expected.totalCostPerYear, 0.02, 'totalCostPerYear');
        assert.approximately(actual.heaterPower, expected.heaterPower, 0.001, 'heaterPower');
        assert.approximately(actual.heatingHoursPerDay, expected.heatingHoursPerDay, 0.001, 'heatingHoursPerDay');
        assert.approximately(actual.purgeRate, expected.purgeRate, 0.001, 'purgeRate');
        assert.approximately(actual.designDDCPercentage, expected.designDDCPercentage, 0.001, 'designDDCPercentage');
        assert.approximately(actual.purgeFlowRate, expected.purgeFlowRate, 0.001, 'purgeFlowRate');
        assert.approximately(actual.motorPower, expected.motorPower, 0.001, 'motorPower');
        assert.approximately(actual.regenerationCycleLength, expected.regenerationCycleLength, 0.001, 'regenerationCycleLength');
        assert.closeTo(actual.totalCostPerYear,
            actual.electricityCostPerYear + actual.coolingWaterCostPerYear + actual.purgeAirCostPerYear,
            1e-8, 'utility costs reconcile to the existing total');
    }

    function calculate(input: DryerOperatingCostInput): DryerOperatingCostResult {
        return moduleInstance.calculateDryerOperatingCost(input);
    }

    it('matches the v2 workbook fixture for all dryer types', function () {
        validateOutput(calculate(workbookInput(moduleInstance.DryerType.Heatless, 15, 16.33, 4, 0)), {
            waterRemoved: 73.4048,
            totalCostPerYear: 60020.8602,
            heaterPower: 0,
            heatingHoursPerDay: 0,
            purgeRate: 15,
            designDDCPercentage: 16.33,
            purgeFlowRate: 465.8912,
            motorPower: 0,
            regenerationCycleLength: 4,
        });

        validateOutput(calculate(workbookInput(moduleInstance.DryerType.HeatedExternally, 7, 16.33, 4, 18)), {
            waterRemoved: 73.4048,
            totalCostPerYear: 38227.1610,
            heaterPower: 19.3755,
            heatingHoursPerDay: 18,
            purgeRate: 7,
            designDDCPercentage: 16.33,
            purgeFlowRate: 217.6046,
            motorPower: 0,
            regenerationCycleLength: 4,
        });

        validateOutput(calculate(workbookInput(moduleInstance.DryerType.BlowerPurgeWithSweep, 7, 16.33, 4, 18)), {
            waterRemoved: 73.4048,
            totalCostPerYear: 51488.3255,
            heaterPower: 69.1983,
            heatingHoursPerDay: 18,
            purgeRate: 7,
            designDDCPercentage: 16.33,
            purgeFlowRate: 217.6046,
            motorPower: 15.6328,
            regenerationCycleLength: 4,
        });

        validateOutput(calculate(workbookInput(moduleInstance.DryerType.BlowerPurgeWithoutSweep, 0, 16.33, 4, 18)), {
            waterRemoved: 73.4048,
            totalCostPerYear: 47203.6804,
            heaterPower: 69.1983,
            heatingHoursPerDay: 18,
            purgeRate: 0,
            designDDCPercentage: 16.33,
            purgeFlowRate: 0,
            motorPower: 20.8437,
            regenerationCycleLength: 4,
        });

        validateOutput(calculate(workbookInput(moduleInstance.DryerType.HeatOfCompressionHC, 2, 16.33, 4, 3)), {
            waterRemoved: 73.4048,
            totalCostPerYear: 3336.4933,
            heaterPower: 3.0501,
            heatingHoursPerDay: 3,
            purgeRate: 2,
            designDDCPercentage: 16.33,
            purgeFlowRate: 62.1727,
            motorPower: 0,
            regenerationCycleLength: 4,
        });

        validateOutput(calculate(workbookInput(moduleInstance.DryerType.HeatOfCompressionSP, 0, 4, 2, 0)), {
            waterRemoved: 73.4048,
            totalCostPerYear: 69.888,
            heaterPower: 0,
            heatingHoursPerDay: 0,
            purgeRate: 0,
            designDDCPercentage: 4,
            purgeFlowRate: 0,
            motorPower: 0,
            regenerationCycleLength: 2,
        });

        validateOutput(calculate(workbookInput(moduleInstance.DryerType.Refrigerated, 0, 0, 0, 0)), {
            waterRemoved: 64.0029,
            totalCostPerYear: 8639.0886,
            heaterPower: 0,
            heatingHoursPerDay: 0,
            purgeRate: 0,
            designDDCPercentage: 0,
            purgeFlowRate: 0,
            motorPower: 13.0526,
            regenerationCycleLength: 0,
        });
    });

    it('supports direct purge flow and manual sizing overrides', function () {
        const percentageInput = workbookInput(moduleInstance.DryerType.HeatedExternally, 7, 16.33, 4, 18);
        const percentageResult = calculate(percentageInput);
        const purgeFlowRate = percentageResult.purgeFlowRate;
        const percentageTotal = percentageResult.totalCostPerYear;

        const directInput: DryerOperatingCostInput = {
            ...percentageInput,
            purgeInputMode: moduleInstance.PurgeInputMode.DirectFlow,
            purgeRate: 0,
            purgeFlowRate,
            heaterPower: 15,
        };
        const directResult = calculate(directInput);
        assert.approximately(directResult.purgeRate, 7, 0.001);
        assert.strictEqual(directResult.heaterPower, 15);
        assert.notStrictEqual(directResult.totalCostPerYear, percentageTotal);
        assert.strictEqual(directResult.purgeAirConsumptionPerYear, percentageResult.purgeAirConsumptionPerYear);
        assert.strictEqual(directResult.purgeAirCostPerYear, percentageResult.purgeAirCostPerYear);

        const motorInput = workbookInput(moduleInstance.DryerType.BlowerPurgeWithoutSweep, 0, 16.33, 4, 18);
        motorInput.motorPower = 10;
        const motorResult = calculate(motorInput);
        assert.strictEqual(motorResult.motorPower, 10);
    });

    it('exposes annual utility costs and consumption for all seven dryer types', function () {
        const types = moduleInstance.DryerType;
        // 1,000 hours; 12 kW heater for 12 hr/day; 10 HP motor; 100 SCFM direct purge.
        const cases = [
            { type: types.Heatless, electricity: 100, water: 0, air: 6000000 },
            { type: types.HeatedExternally, electricity: 6100, water: 0, air: 6000000 },
            { type: types.BlowerPurgeWithSweep, electricity: 13557, water: 0, air: 1500000 },
            { type: types.BlowerPurgeWithoutSweep, electricity: 13557, water: 0, air: 0 },
            { type: types.HeatOfCompressionHC, electricity: 970.4572098475967, water: 0, air: 2250000 },
            { type: types.HeatOfCompressionSP, electricity: 100, water: 0, air: 0 },
            { type: types.Refrigerated, electricity: 7457, water: 480000, air: 0 },
        ];
        for (const expected of cases) {
            const input: DryerOperatingCostInput = {
                ...workbookInput(expected.type, 7, 16.33, 4, 12),
                flowRate: 1000,
                annualOperatingHours: 1000,
                heaterPower: 12,
                motorPower: 10,
                purgeInputMode: moduleInstance.PurgeInputMode.DirectFlow,
                purgeFlowRate: 100,
                costOfElectricity: 0.1,
                costOfCompressedAir: 1,
                costOfCoolingWater: 0.5,
            };
            const result = calculate(input);
            assert.closeTo(result.electricityConsumptionPerYear, expected.electricity, 1e-8);
            assert.closeTo(result.coolingWaterConsumptionPerYear, expected.water, 1e-8);
            assert.closeTo(result.purgeAirConsumptionPerYear, expected.air, 1e-8);
            assert.closeTo(result.electricityCostPerYear, expected.electricity * 0.1, 1e-8);
            assert.closeTo(result.coolingWaterCostPerYear, expected.water * 0.5 / 1000, 1e-8);
            assert.closeTo(result.purgeAirCostPerYear, expected.air / 1000, 1e-8);
            assert.closeTo(result.totalCostPerYear,
                result.electricityCostPerYear + result.coolingWaterCostPerYear + result.purgeAirCostPerYear, 1e-8);

            const free = calculate({ ...input, costOfElectricity: 0, costOfCompressedAir: 0, costOfCoolingWater: 0 });
            assert.strictEqual(free.electricityConsumptionPerYear, result.electricityConsumptionPerYear);
            assert.strictEqual(free.coolingWaterConsumptionPerYear, result.coolingWaterConsumptionPerYear);
            assert.strictEqual(free.purgeAirConsumptionPerYear, result.purgeAirConsumptionPerYear);
            assert.strictEqual(free.electricityCostPerYear, 0);
            assert.strictEqual(free.coolingWaterCostPerYear, 0);
            assert.strictEqual(free.purgeAirCostPerYear, 0);
            assert.strictEqual(free.totalCostPerYear, 0);

            for (const hours of [0, 500]) {
                const scaled = calculate({ ...input, annualOperatingHours: hours });
                assert.closeTo(scaled.electricityConsumptionPerYear, expected.electricity * hours / 1000, 1e-8);
                assert.closeTo(scaled.coolingWaterConsumptionPerYear, expected.water * hours / 1000, 1e-8);
                assert.closeTo(scaled.purgeAirConsumptionPerYear, expected.air * hours / 1000, 1e-8);
                assert.closeTo(scaled.electricityCostPerYear, result.electricityCostPerYear * hours / 1000, 1e-8);
                assert.closeTo(scaled.coolingWaterCostPerYear, result.coolingWaterCostPerYear * hours / 1000, 1e-8);
                assert.closeTo(scaled.purgeAirCostPerYear, result.purgeAirCostPerYear * hours / 1000, 1e-8);
            }
        }
    });

    it('retains the purge-air minimum without counting purge production as dryer electricity', function () {
        const input: DryerOperatingCostInput = {
            ...workbookInput(moduleInstance.DryerType.Heatless, 15, 16.33, 4, 0),
            annualOperatingHours: 1000,
            purgeInputMode: moduleInstance.PurgeInputMode.DirectFlow,
            purgeFlowRate: 100,
            costOfCompressedAir: 0,
        };
        const result = calculate(input);
        assert.closeTo(result.purgeAirCostPerYear, 1472.9876543209878, 1e-8);
        assert.strictEqual(result.purgeAirConsumptionPerYear, 6000000);
        assert.strictEqual(result.electricityConsumptionPerYear, 100);
        assert.strictEqual(result.electricityCostPerYear, 8);
    });
});
