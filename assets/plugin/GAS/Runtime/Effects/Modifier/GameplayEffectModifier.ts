// GameplayEffectModifier.ts


import { FightFormula } from "../../../../Fighting/FightFormula";
import { GAttrLib } from "../../../GASGen/GAttrLib";
import AttributeBase from "../../Attribute/AttributeBase";
import AttributeValue from "../../Attribute/Value/AttributeValue";
import AbilitySystemComponent from "../../Component/AbilitySystemComponent";
import GameplayEffectSpec from "../GameplayEffectSpec";
import ModifierMagnitudeCalculation from "./ModifierMagnitudeCalculation";

export enum GEOperation {
    Add = 0,        // 加
    Minus = 3,     // 减
    Multiply = 1,   // 乘
    Divide = 4,     // 除
    Override = 2    // 替
}

export enum SupportedOperation {
    None = 0,
    Add = 1 << GEOperation.Add,
    Minus = 1 << GEOperation.Minus,
    Multiply = 1 << GEOperation.Multiply,
    Divide = 1 << GEOperation.Divide,
    Override = 1 << GEOperation.Override,
    All = Add | Minus | Multiply | Divide | Override
}

export interface FormulaInfo {
    type: number;
    arg: any;
    snapshotAttrs: number[];
}

export interface FormulaCalculateArg {
    area: {
        [key: string]: number[];
    },
    extra: {
        [key: string]: number[];
    },
    all: {
        [key: string]: number[][];
    }
    param: number[],
}

export interface CalculateResult {
    value: number;
    isCrit?: boolean; //是否暴击
    StackCount?: number; //堆叠层数
    isDeadly?: boolean; //是否触发弓箭手致死射击
    geSpec?: GameplayEffectSpec; //游戏效果
}

export class GameplayEffectModifier {
    private static readonly LABEL_WIDTH: number = 70;
    public AttributeId: number;
    public AttributeName: string; // 修改属性
    public AttributeSetName: string; // Hidden
    public AttributeShortName: string; // Hidden
    public ModifierMagnitude: number; // 运算参数
    public Operation: GEOperation; // 运算法则
    public Mmc: FormulaInfo | null; // 参数修饰

    private Source: AbilitySystemComponent;
    private Target: AbilitySystemComponent;
    constructor(
        attributeId: number,
        modiferMagnitude: number,
        operation: GEOperation,
        mmc: FormulaInfo | null = null
    ) {
        this.AttributeId = attributeId;
        this.AttributeName = GAttrLib.getAttributeById(attributeId).name;
        const splits = this.AttributeName.split('.');
        this.AttributeSetName = splits[0];
        this.AttributeShortName = splits[1];
        this.ModifierMagnitude = modiferMagnitude;
        this.Operation = operation;
        this.Mmc = mmc;
    }

    select(num: number) {
        switch (num) {
            case 0: return GEOperation.Add;
            case 3: return GEOperation.Minus;
            case 1: return GEOperation.Multiply;
            case 4: return GEOperation.Divide;
            case 2: return GEOperation.Override;
        }
    }
    public get _AttributeValue(): AttributeValue {
        const attrInfo = GAttrLib.getAttributeByName(this.AttributeName);
        return new AttributeBase(attrInfo.id, attrInfo.name, attrInfo.valueType, attrInfo.defaultValue).Value;
    }

    public get _AttributeBase(): AttributeBase {
        const attrInfo = GAttrLib.getAttributeByName(this.AttributeName);
        return new AttributeBase(attrInfo.id, attrInfo.name, attrInfo.valueType, attrInfo.defaultValue);
    }

    public calculateMagnitude(spec: GameplayEffectSpec | null = null, modifier: GameplayEffectModifier): CalculateResult {
        return this.Mmc == null ? { value: this.ModifierMagnitude, isCrit: false } : this.calculateMagnitudeFor(spec);
    }

    public setModiferMagnitude(value: number): void {
        this.ModifierMagnitude = value;
    }

    public calculateMagnitudeFor(spec: GameplayEffectSpec): CalculateResult {
        if (this.Mmc.type == 1) {
            this.Source = spec?.Source;
            this.Target = spec?.Owner;
            return { value: this.executeFormula(this.Mmc.arg, this), isCrit: false }
        }
        return FightFormula.calculate(this.Mmc, spec);
    }



    private executeFormula(formula: string | ModifierMagnitudeCalculation, context: any): number {
        const func = new Function(`return ${formula as string}`);
        let val = func.call(this);
        return val;
    }
    // private onAttributeChanged(): void {
    //     const split = this.attributeName.split('.');
    //     this.attributeSetName = split[0];
    //     this.attributeShortName = split[1];

    //     if (ReflectionHelper.getAttribute(this.attributeName)?.calculateMode !== 'Stacking') {
    //         this.operation = GEOperation.Override;
    //     }
    // }
}

export default GameplayEffectModifier;