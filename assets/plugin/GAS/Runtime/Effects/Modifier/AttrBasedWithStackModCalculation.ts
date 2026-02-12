// AttrBasedWithStackModCalculation.ts

import GameplayEffectSpec from "../GameplayEffectSpec";
import { StackingType } from "../GameplayEffectStacking";
import AttributeBasedModCalculation from "./AttributeBasedModCalculation";


export enum StackMagnitudeOperation {
    Add,
    Multiply
}

/**
 * 基于属性混合GE堆栈的MMC
 */
export class AttrBasedWithStackModCalculation extends AttributeBasedModCalculation {
    public sK: number = 1; // 系数(sK)
    public sB: number = 0; // 常量(sB)
    public stackMagnitudeOperation: StackMagnitudeOperation;

    constructor() {
        super();
        this.stackMagnitudeOperation = StackMagnitudeOperation.Add; // Default value
    }

    public get finalFormulae(): string {
        const formulae = this.stackMagnitudeOperation === StackMagnitudeOperation.Add
            ? `(${this.AttributeName} * ${this.K} + ${this.B}) + (StackCount * ${this.sK} + ${this.sB})`
            : `(${this.AttributeName} * ${this.K} + ${this.B}) * (StackCount * ${this.sK} + ${this.sB})`;

        return `<size=15><b><color=green>${formulae}</color></b></size>`;
    }

    public override calculateMagnitude(spec: GameplayEffectSpec, modifierMagnitude: number): number {
        const attrMagnitude = this.calculateMagnitude(spec, modifierMagnitude);

        if (spec.Stacking?.StackingType === StackingType.None) return attrMagnitude;

        const stackMagnitude = spec.StackCount * this.sK + this.sB;

        return this.stackMagnitudeOperation === StackMagnitudeOperation.Add
            ? attrMagnitude + stackMagnitude
            : attrMagnitude * stackMagnitude;
    }
}

export default AttrBasedWithStackModCalculation;