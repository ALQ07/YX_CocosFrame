// AttributeBase.ts
import AbilitySystemComponent from "../Component/AbilitySystemComponent";
import GameplayEffectSpec from "../Effects/GameplayEffectSpec";
import { GEOperation, SupportedOperation } from "../Effects/Modifier/GameplayEffectModifier";
import AttributeValue, { CalculateMode } from "./Value/AttributeValue";


export type PreBaseValueChangeListener = (attribute: AttributeBase, value: number) => number;
export type PostBaseValueChangeListener = (attribute: AttributeBase, oldValue: number, newValue: number, data: any) => void;
export type PreCurrentValueChangeListener = (attribute: AttributeBase, value: number) => void;
export type PostCurrentValueChangeListener = (attribute: AttributeBase, oldValue: number, newValue: number, data: any) => void;

export class AttributeBase {
    public readonly Name: string;
    // public readonly SetName: string;
    // public readonly ShortName: string;
    public readonly Id: number;
    public readonly type: number;

    private onPostCurrentValueChange: PostCurrentValueChangeListener | null = null;
    private onPostBaseValueChange: PostBaseValueChangeListener | null = null;
    private onPreCurrentValueChange: PreCurrentValueChangeListener | null = null;
    private onPreBaseValueChange: PreBaseValueChangeListener | null = null;
    private preBaseValueChangeListeners: PreBaseValueChangeListener[] | null = null;

    private value: AttributeValue;
    private _owner: AbilitySystemComponent | null = null;

    constructor(id: number, attrName: string, type: number, initialValue: number = 0,
        calculateMode: CalculateMode = CalculateMode.Stacking,
        supportedOperation = 31,
        minValue: number = Number.MIN_SAFE_INTEGER, maxValue: number = Number.MAX_SAFE_INTEGER) {
        // this.SetName = attrSetName;
        // this.Name = `${attrSetName}.${attrName}`;
        this.Name = attrName;
        this.Id = id;
        this.type = type;
        this.value = new AttributeValue(initialValue, calculateMode, supportedOperation, minValue, maxValue, type);
    }
    public get Owner(): AbilitySystemComponent | null {
        return this._owner;
    }

    public get Value(): AttributeValue {
        return this.value;
    }

    public get BaseValue(): number {
        return this.value.BaseValue;
    }

    public get CurrentValue(): number {
        return this.value.CurrentValue;
    }

    public get MinValue(): number {
        return this.value.MinValue;
    }

    public get MaxValue(): number {
        return this.value.MaxValue;
    }

    public get CalculateMode(): CalculateMode {
        return this.value.CalculateMode;
    }

    public get SupportedOperation(): SupportedOperation {
        return this.value.SupportedOperation;
    }

    public SetOwner(owner: AbilitySystemComponent): void {
        this._owner = owner;
    }

    public SetMinValue(min: number): void {
        this.value.SetMinValue(min);
    }

    public SetMaxValue(max: number): void {
        this.value.SetMaxValue(max);
    }

    public SetMinMaxValue(min: number, max: number): void {
        this.value.SetMinValue(min);
        this.value.SetMaxValue(max);
    }

    public IsSupportOperation(operation: GEOperation | null = null): boolean {
        // if (!operation) return false;
        return this.value.IsSupportOperation(operation);
    }

    public Init(baseValue: number): void {
        this.SetBaseValue(baseValue);
        this.SetCurrentValue(baseValue);
        // this.SetMaxValue(baseValue);
    }

    public SetCurrentValue(value: number, data: { isCrit: boolean, isDeadly: boolean, stackCount: number, geSpec: GameplayEffectSpec } = { isCrit: false, isDeadly: false, stackCount: 1, geSpec: null }): void {
        value = Math.max(this.value.MinValue, Math.min(value, this.value.MaxValue));

        this.onPreCurrentValueChange?.(this, value);

        const oldValue = this.CurrentValue;
        this.value.SetCurrentValue(value);

        if (Math.abs(oldValue - value) > Number.EPSILON) {
            this.onPostCurrentValueChange?.(this, oldValue, value, data);
        }
    }

    public SetBaseValue(value: number, data: { isCrit: boolean, isDeadly: boolean, stackCount: number, geSpec: GameplayEffectSpec } = { isCrit: false, isDeadly: false, stackCount: 0, geSpec: null }): void {
        value = Math.max(this.value.MinValue, Math.min(value, this.value.MaxValue));
        if (this.onPreBaseValueChange) {
            value = this.InvokePreBaseValueChangeListeners(value);
        }
        const oldValue = this.value.BaseValue;
        this.value.SetBaseValue(value);

        if (Math.abs(oldValue - value) > Number.EPSILON) {
            this.onPostBaseValueChange?.(this, oldValue, value, data);
        }
    }

    public SetCurrentValueWithoutEvent(value: number): void {
        this.value.SetCurrentValue(value);
    }

    public SetBaseValueWithoutEvent(value: number): void {
        this.value.SetBaseValue(value);
    }

    public RegisterPreBaseValueChange(func: PreBaseValueChangeListener): void {
        this.onPreBaseValueChange = func;
        this.preBaseValueChangeListeners = this.onPreBaseValueChange ? [this.onPreBaseValueChange] : null;
    }

    public RegisterPostBaseValueChange(action: PostBaseValueChangeListener): void {
        this.onPostBaseValueChange = action;
    }

    public RegisterPreCurrentValueChange(action: PreCurrentValueChangeListener): void {
        this.onPreCurrentValueChange = action;
    }

    public RegisterPostCurrentValueChange(action: PostCurrentValueChangeListener): void {

        this.onPostCurrentValueChange = (a, b, c, d) => {
            action(a, b, c, d);
        };
    }

    public UnregisterPreBaseValueChange(func: PreBaseValueChangeListener): void {
        if (this.onPreBaseValueChange === func) {
            this.onPreBaseValueChange = null;
        }
    }

    public UnregisterPostBaseValueChange(action: PostBaseValueChangeListener): void {
        if (this.onPostBaseValueChange === action) {
            this.onPostBaseValueChange = null;
        }
    }

    public UnregisterPreCurrentValueChange(action: PreCurrentValueChangeListener): void {
        if (this.onPreCurrentValueChange === action) {
            this.onPreCurrentValueChange = null;
        }
    }

    public UnregisterPostCurrentValueChange(action: PostCurrentValueChangeListener): void {
        if (this.onPostCurrentValueChange === action) {
            this.onPostCurrentValueChange = null;
        }
    }

    public Dispose(): void {
        this.onPreBaseValueChange = null;
        this.onPostBaseValueChange = null;
        this.onPreCurrentValueChange = null;
        this.onPostCurrentValueChange = null;
    }

    private InvokePreBaseValueChangeListeners(value: number): number {
        if (!this.preBaseValueChangeListeners) return value;

        for (const listener of this.preBaseValueChangeListeners) {
            value = listener(this, value);
        }
        return value;
    }
}

export default AttributeBase;