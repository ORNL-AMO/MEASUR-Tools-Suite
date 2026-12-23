import { assert } from 'chai';
import createModule, {
    type MeasurToolsSuite,
    type OptimalMotorPowerInput,
    type OptimalMotorPowerResult,
    type OptimalMotorPowerModule,
} from 'measur-tools-suite';

describe('OptimalMotorPower stateless WASM API', function () {
    let moduleInstance: MeasurToolsSuite;

    before(async function () {
        moduleInstance = await createModule({ locateFile: (filename: string) => '/base/bin/' + filename });
    });

    function input(): OptimalMotorPowerInput {
        return {
            motorRatedPower: 100, motorRpm: 1780,
            lineFrequency: moduleInstance.LineFrequency.FREQ60,
            efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
            specifiedEfficiency: 0.93, ratedVoltage: 460, fieldVoltage: 460, optimalMotorShaftPower: 75,
        };
    }

    const keys: (keyof OptimalMotorPowerResult)[] = ['power', 'efficiency', 'current', 'powerFactor', 'loadFactor'];

    it('exposes a typed function and plain value objects without runtime constructors', function () {
        const calculator: OptimalMotorPowerModule = moduleInstance;
        const data = input();
        const result: OptimalMotorPowerResult = calculator.calculateOptimalMotorPower(data);
        assert.isFunction(calculator.calculateOptimalMotorPower);
        assert.deepEqual(Object.keys(result).sort(), [...keys].sort());
        assert.strictEqual(Object.getPrototypeOf(result), Object.prototype);
        for (const name of ['OptimalMotorPower', 'OptimalMotorPowerInput', 'OptimalMotorPowerResult']) {
            assert.notProperty(moduleInstance, name);
        }
        assert.notProperty(data, 'delete');
        assert.notProperty(result, 'delete');
    });

    it('recovers the modeled no-load loss when field voltage differs from nameplate voltage', function () {
        const data = { ...input(), optimalMotorShaftPower: 0 };
        for (const fieldVoltage of [440, 460, 480]) {
            const result = moduleInstance.calculateOptimalMotorPower({ ...data, fieldVoltage });
            assert.closeTo(result.power, 1.270647429676897, 1e-12);
            assert.strictEqual(result.loadFactor, 0);
        }
    });

    it('preserves all five captured results, including boundaries and nonfinite arithmetic', function () {
        // Captured from unchanged OptimalMotorPower.cpp at 80c6475 with freshly rebuilt native dependencies.
        // Specified/Standard rows reflect the corrected full-load anchor (issue #208).
        const goldens: { label: string; input: OptimalMotorPowerInput; expected: number[] }[] = [
            { label: 'model-0', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.STANDARD,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 5,
            }, expected: [6.0059541909542782, 0.6210503579294443, 33.733173985266198, 0.23362079919004058, 0.049999999999999996] },
            { label: 'model-1', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.STANDARD,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 75,
            }, expected: [60.282431074268679, 0.9281311155329639, 91.511874791208029, 0.86437062968212619, 0.75] },
            { label: 'model-2', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.STANDARD,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 100,
            }, expected: [80.266917705459079, 0.92939908660434745, 121.63052813530595, 0.86592582049937505, 0.99999999999999989] },
            { label: 'model-3', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.STANDARD,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 125,
            }, expected: [101.34711831497381, 0.92010509573830201, 155.32978633679519, 0.85613717609647233, 1.25] },
            { label: 'model-4', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.STANDARD,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 200,
            }, expected: [172.56151378609243, 0.85039775386798655, 271.28270027548871, 0.83465795790782005, 1.999999999999984] },
            { label: 'model-5', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 5,
            }, expected: [5.0641798011607424, 0.73654572832209875, 35.626785902996154, 0.17097421091310899, 0.049999999999999996] },
            { label: 'model-6', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 75,
            }, expected: [58.830708511102877, 0.95103393135985748, 85.566923791707794, 0.82698245347952171, 0.75000000000000011] },
            { label: 'model-7', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 100,
            }, expected: [78.574810572051476, 0.9494136792298512, 108.88494648139289, 0.86798782991569101, 0.99999999999999989] },
            { label: 'model-8', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 125,
            }, expected: [99.210619409153097, 0.93991954243757936, 133.11927104712686, 0.89642790151926444, 1.25] },
            { label: 'model-9', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 200,
            }, expected: [167.24405672124848, 0.88025654879788018, 208.79067758890221, 0.96346895412415801, 2.0000000000000031] },
            { label: 'model-10', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.PREMIUM,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 5,
            }, expected: [4.9926574893293765, 0.7470971137058755, 32.747532503103606, 0.20005061347076861, 0.050000000000000003] },
            { label: 'model-11', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.PREMIUM,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 75,
            }, expected: [58.414765252906477, 0.95780578348239032, 88.838011372826003, 0.86280072936443097, 0.75000000000000011] },
            { label: 'model-12', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.PREMIUM,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 100,
            }, expected: [78.194807486161096, 0.95402754221503383, 118.07663504242322, 0.86896171547528989, 0.99999999999999989] },
            { label: 'model-13', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.PREMIUM,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 125,
            }, expected: [98.730817533034724, 0.94448726679285444, 150.79124273885458, 0.85913875254811556, 1.2499999999999998] },
            { label: 'model-14', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.PREMIUM,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 200,
            }, expected: [165.21946293185948, 0.89304878527378651, 263.35615642578904, 0.8231982282237752, 2.000000000000032] },
            { label: 'model-15', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.SPECIFIED,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 5,
            }, expected: [5.9943611150214142, 0.62225146740874571, 36.480672318907786, 0.19764152856998474, 0.050000000000000003] },
            { label: 'model-16', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.SPECIFIED,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 75,
            }, expected: [60.243479977110312, 0.92873120910774687, 87.617752459667273, 0.82702012447276174, 0.75000000000000011] },
            { label: 'model-17', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.SPECIFIED,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 100,
            }, expected: [80.215053763442995, 0.92999999999997518, 111.49465079069711, 0.86536630821425908, 0.99999999999999967] },
            { label: 'model-18', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.SPECIFIED,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 125,
            }, expected: [101.28163353969761, 0.92070000000000429, 136.30981249963665, 0.89372048429909923, 1.2500000000000002] },
            { label: 'model-19', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.SPECIFIED,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 200,
            }, expected: [172.45001429660709, 0.85094758806664228, 213.79487650396422, 0.9702062693222806, 1.9999999999999933] },
            { label: 'model-20', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.STANDARD,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 5,
            }, expected: [6.0059541909542782, 0.6210503579294443, 33.733173985266198, 0.23362079919004058, 0.049999999999999996] },
            { label: 'model-21', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.STANDARD,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 75,
            }, expected: [60.282431074268679, 0.9281311155329639, 91.511874791208029, 0.86437062968212619, 0.75] },
            { label: 'model-22', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.STANDARD,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 100,
            }, expected: [80.266917705459079, 0.92939908660434745, 121.63052813530595, 0.86592582049937505, 0.99999999999999989] },
            { label: 'model-23', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.STANDARD,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 125,
            }, expected: [101.34711831497381, 0.92010509573830201, 155.32978633679519, 0.85613717609647233, 1.25] },
            { label: 'model-24', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.STANDARD,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 200,
            }, expected: [172.56151378609243, 0.85039775386798655, 271.28270027548871, 0.83465795790782005, 1.999999999999984] },
            { label: 'model-25', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 5,
            }, expected: [5.0641798011607424, 0.73654572832209875, 35.626785902996154, 0.17097421091310899, 0.049999999999999996] },
            { label: 'model-26', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 75,
            }, expected: [58.830708511102877, 0.95103393135985748, 85.566923791707794, 0.82698245347952171, 0.75000000000000011] },
            { label: 'model-27', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 100,
            }, expected: [78.574810572051476, 0.9494136792298512, 108.88494648139289, 0.86798782991569101, 0.99999999999999989] },
            { label: 'model-28', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 125,
            }, expected: [99.210619409153097, 0.93991954243757936, 133.11927104712686, 0.89642790151926444, 1.25] },
            { label: 'model-29', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 200,
            }, expected: [167.24405672124848, 0.88025654879788018, 208.79067758890221, 0.96346895412415801, 2.0000000000000031] },
            { label: 'model-30', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.PREMIUM,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 5,
            }, expected: [4.9926574893293765, 0.7470971137058755, 32.747532503103606, 0.20005061347076861, 0.050000000000000003] },
            { label: 'model-31', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.PREMIUM,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 75,
            }, expected: [58.414765252906477, 0.95780578348239032, 88.838011372826003, 0.86280072936443097, 0.75000000000000011] },
            { label: 'model-32', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.PREMIUM,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 100,
            }, expected: [78.194807486161096, 0.95402754221503383, 118.07663504242322, 0.86896171547528989, 0.99999999999999989] },
            { label: 'model-33', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.PREMIUM,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 125,
            }, expected: [98.730817533034724, 0.94448726679285444, 150.79124273885458, 0.85913875254811556, 1.2499999999999998] },
            { label: 'model-34', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.PREMIUM,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 440, optimalMotorShaftPower: 200,
            }, expected: [165.21946293185948, 0.89304878527378651, 263.35615642578904, 0.8231982282237752, 2.000000000000032] },
            { label: 'model-35', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.SPECIFIED,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 5,
            }, expected: [5.9943611150214142, 0.62225146740874571, 36.480672318907786, 0.19764152856998474, 0.050000000000000003] },
            { label: 'model-36', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.SPECIFIED,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 75,
            }, expected: [60.243479977110312, 0.92873120910774687, 87.617752459667273, 0.82702012447276174, 0.75000000000000011] },
            { label: 'model-37', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.SPECIFIED,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 100,
            }, expected: [80.215053763442995, 0.92999999999997518, 111.49465079069711, 0.86536630821425908, 0.99999999999999967] },
            { label: 'model-38', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.SPECIFIED,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 125,
            }, expected: [101.28163353969761, 0.92070000000000429, 136.30981249963665, 0.89372048429909923, 1.2500000000000002] },
            { label: 'model-39', input: { motorRatedPower: 100, motorRpm: 1480,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.SPECIFIED,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 200,
            }, expected: [172.45001429660709, 0.85094758806664228, 213.79487650396422, 0.9702062693222806, 1.9999999999999933] },
            { label: 'example-40', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 460, optimalMotorShaftPower: 75,
            }, expected: [58.830708511102877, 0.95103393135985748, 87.468410987079082, 0.84417868597153456, 0.75000000000000011] },
            { label: 'small-two-pole-41', input: { motorRatedPower: 5, motorRpm: 3550,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.PREMIUM,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 230, fieldVoltage: 220, optimalMotorShaftPower: 3,
            }, expected: [2.513519553474683, 0.89038495718332278, 7.7409335478548149, 0.85212953958021043, 0.59999999999999998] },
            { label: 'large-six-pole-42', input: { motorRatedPower: 600, motorRpm: 1180,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.PREMIUM,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 575, fieldVoltage: 600, optimalMotorShaftPower: 590,
            }, expected: [458.66090461341133, 0.95961979644175188, 511.43671665024669, 0.86295458826825888, 0.98333333333333339] },
            { label: '50hz-six-pole-43', input: { motorRatedPower: 50, motorRpm: 980,
                lineFrequency: moduleInstance.LineFrequency.FREQ50, efficiencyClass: moduleInstance.MotorEfficiencyClass.PREMIUM,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 400, fieldVoltage: 380, optimalMotorShaftPower: 25,
            }, expected: [19.814325573885945, 0.94123819306671452, 40.067048645802565, 0.75135938846585648, 0.5] },
            { label: 'zero-target-44', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 460, optimalMotorShaftPower: 0,
            }, expected: [1.2706474296768975, 0, 33.330823927033883, 0.047847643525498577, 0] },
            { label: 'negative-target-45', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 460, optimalMotorShaftPower: -1,
            }, expected: [-Infinity, NaN, -Infinity, NaN, -Infinity] },
            { label: 'zero-field-voltage-46', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 0, optimalMotorShaftPower: 75,
            }, expected: [NaN, NaN, NaN, NaN, NaN] },
            { label: 'zero-rated-voltage-47', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 0, fieldVoltage: 460, optimalMotorShaftPower: 75,
            }, expected: [NaN, NaN, NaN, NaN, NaN] },
            { label: 'threshold-48', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 1,
            }, expected: [2.0293539039736666, 0.36760468370709593, 34.911324020552492, 0.069918098187046376, 0.0099999999999999985] },
            { label: 'threshold-49', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 1.0000000000000002,
            }, expected: [2.0293539039736666, 0.36760468370709598, 34.911324020552492, 0.069918098187046376, 0.01] },
            { label: 'threshold-50', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 1.0000000000000004,
            }, expected: [2.029353903973667, 0.36760468370709604, 34.911324020552492, 0.06991809818704639, 0.010000000000000004] },
            { label: 'threshold-51', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 25.000000000000011,
            }, expected: [20.238309287096129, 0.92151966527614926, 43.670328546049078, 0.55742430958808764, 0.25000000000000006] },
            { label: 'threshold-52', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 25.000000000000014,
            }, expected: [20.238309287096129, 0.92151966527614926, 43.670328546049078, 0.55742430958808764, 0.25000000000000006] },
            { label: 'threshold-53', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 25.000000000000018,
            }, expected: [20.238309287096133, 0.92151966527614926, 43.670328546049085, 0.55742430958808764, 0.25000000000000011] },
            { label: 'threshold-54', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 25.999999999999996,
            }, expected: [21.010212443805901, 0.92317010367585339, 44.440392662340145, 0.56865739530817039, 0.26000000000000001] },
            { label: 'threshold-55', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 26,
            }, expected: [21.010212443805905, 0.92317010367585339, 44.440392662340152, 0.56865739530817039, 0.26000000000000006] },
            { label: 'threshold-56', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 26.000000000000004,
            }, expected: [21.010212443805905, 0.92317010367585339, 44.440392662340152, 0.56865739530817039, 0.26000000000000006] },
            { label: 'threshold-57', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 100.00000000000006,
            }, expected: [78.574810572051518, 0.9494136792298512, 108.88494648139293, 0.86798782991569112, 1.0000000000000004] },
            { label: 'threshold-58', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 100.00000000000007,
            }, expected: [78.574810572051533, 0.9494136792298512, 108.88494648139296, 0.86798782991569101, 1.0000000000000007] },
            { label: 'threshold-59', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 100.00000000000009,
            }, expected: [78.574810572051547, 0.9494136792298512, 108.88494648139297, 0.86798782991569112, 1.0000000000000009] },
            { label: 'threshold-60', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 125.00000000000009,
            }, expected: [99.210619409153153, 0.93991954243757925, 133.11927104712692, 0.89642790151926455, 1.2500000000000007] },
            { label: 'threshold-61', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 125.0000000000001,
            }, expected: [99.210619409153168, 0.93991954243757925, 133.11927104712694, 0.89642790151926455, 1.2500000000000009] },
            { label: 'threshold-62', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 125.00000000000011,
            }, expected: [99.210619409153182, 0.93991954243757925, 133.11927104712697, 0.89642790151926444, 1.2500000000000011] },
            { label: 'threshold-63', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 126.00000000000007,
            }, expected: [100.06216891159545, 0.93937600016490908, 134.10566771162084, 0.89747201377668628, 1.2600000000000007] },
            { label: 'threshold-64', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 126.00000000000009,
            }, expected: [100.06216891159546, 0.93937600016490908, 134.10566771162087, 0.89747201377668617, 1.2600000000000009] },
            { label: 'threshold-65', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 126.0000000000001,
            }, expected: [100.06216891159548, 0.93937600016490908, 134.1056677116209, 0.89747201377668628, 1.2600000000000011] },
            { label: 'threshold-66', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 150.00000000000009,
            }, expected: [121.29403882048062, 0.92255152098295556, 158.12599214696183, 0.92264435537128153, 1.5000000000000007] },
            { label: 'threshold-67', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 150.00000000000011,
            }, expected: [121.29403882048067, 0.92255152098295556, 158.12599214696192, 0.92264435537128142, 1.5000000000000011] },
            { label: 'threshold-68', input: { motorRatedPower: 100, motorRpm: 1780,
                lineFrequency: moduleInstance.LineFrequency.FREQ60, efficiencyClass: moduleInstance.MotorEfficiencyClass.ENERGY_EFFICIENT,
                specifiedEfficiency: 0.93000000000000005, ratedVoltage: 460, fieldVoltage: 480, optimalMotorShaftPower: 150.00000000000014,
            }, expected: [121.29403882048068, 0.92255152098295556, 158.12599214696192, 0.92264435537128153, 1.5000000000000013] },
        ];
        for (const golden of goldens) {
            const actual = moduleInstance.calculateOptimalMotorPower(golden.input);
            keys.forEach((key, index) => {
                const expected = golden.expected[index];
                const label = golden.label + ': ' + key;
                if (Number.isNaN(expected)) {
                    assert.isNaN(actual[key], label);
                } else if (!Number.isFinite(expected)) {
                    assert.strictEqual(actual[key], expected, label);
                } else {
                    assert.approximately(actual[key], expected, Math.max(1e-9, Math.abs(expected) * 1e-11), label);
                }
            });
        }
    });

    it('does not mutate inputs or retain state between calls', function () {
        const data = input();
        const snapshot = { ...data };
        const first = moduleInstance.calculateOptimalMotorPower(data);
        moduleInstance.calculateOptimalMotorPower({ ...data, fieldVoltage: 480, optimalMotorShaftPower: 120 });
        assert.deepEqual(moduleInstance.calculateOptimalMotorPower(data), first);
        assert.deepEqual(data, snapshot);
        assert.deepEqual(moduleInstance.calculateOptimalMotorPower({ ...data, specifiedEfficiency: -1 }), first);
    });
});
