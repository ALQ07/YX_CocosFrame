// StackModCalculation.ts

import GameplayEffectSpec from "../GameplayEffectSpec";
import { StackingType } from "../GameplayEffectStacking";
import ModifierMagnitudeCalculation from "./ModifierMagnitudeCalculation";


/**
 * StackModCalculation: 计算堆叠的修改
 */
export class StackModCalculation extends ModifierMagnitudeCalculation {
    public k: number = 1; // 系数(k)
    public b: number = 0; // 常量(b)

    constructor() {
        super();
    }

    public override calculateMagnitude(spec: GameplayEffectSpec, modifierMagnitude: number): number {
        if (spec.Stacking?.StackingType === StackingType.None) return 0;

        const stackCount = spec.StackCount;
        return stackCount * this.k + this.b; // 计算公式
    }
}

export default StackModCalculation;