// AttributeValue.ts

import { GEOperation, SupportedOperation } from "../../Effects/Modifier/GameplayEffectModifier";

export enum CalculateMode {
    Stacking = "叠加计算", // Stacking calculation
    MinValueOnly = "取最小值", // Minimum value only
    MaxValueOnly = "取最大值" // Maximum value only
}

export class AttributeValue {
    public CalculateMode: CalculateMode;
    public SupportedOperation: SupportedOperation;

    public BaseValue: number;
    public CurrentValue: number;

    public MinValue: number;
    public MaxValue: number;
    public Type: number;

    constructor(
        baseValue: number,
        calculateMode: CalculateMode,
        supportedOperation: SupportedOperation,
        minValue: number = Number.MIN_VALUE,
        maxValue: number = Number.MAX_VALUE,
        type: number,
    ) {
        this.BaseValue = type == 2 ? baseValue / 10000 : baseValue;
        this.SupportedOperation = supportedOperation;
        this.CurrentValue = type == 2 ? baseValue / 10000 : baseValue;
        this.CalculateMode = calculateMode;
        this.MinValue = minValue;
        this.MaxValue = maxValue;
        this.Type = type;
    }

    /// <summary>
    /// ignore min and max value, set current value directly
    /// </summary>
    public SetCurrentValue(value: number): void {
        value = this.Type == 2 ? value / 10000 : value;
        this.CurrentValue = value;
    }

    public SetBaseValue(value: number): void {
        value = this.Type == 2 ? value / 10000 : value;
        this.BaseValue = value;
    }

    public SetMinValue(min: number): void {
        this.MinValue = min;
    }

    public SetMaxValue(max: number): void {
        this.MaxValue = max;
    }

    public SetMinMaxValue(min: number, max: number): void {
        this.MinValue = min;
        this.MaxValue = max;
    }

    public IsSupportOperation(operation: GEOperation): boolean {
        // 使用位运算检查支持的操作
        return ((this.SupportedOperation as number) & (1 << operation)) !== 0;
    }
}

export default AttributeValue;