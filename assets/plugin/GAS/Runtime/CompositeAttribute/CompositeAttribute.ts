// CompositeAttribute.ts

import AttributeBase from "../Attribute/AttributeBase";
import AbilitySystemComponent from "../Component/AbilitySystemComponent";


/**
 * Composite Attribute
 * <para>
 * Calculation formula:
 *     Final Value = (Base Value + Base Additive Value) * (1 + Additive Bonus) * Multiplicative Bonus * (1 - Max Value Penalty)
 * </para>
 */
export class CompositeAttribute {
    public value: number;
    public minValue: number;
    public maxValue: number;

    private onPreValueChange: ((compositeAttribute: CompositeAttribute, oldValue: number, newValue: number) => number) | null = null;
    private onPostValueChange: ((compositeAttribute: CompositeAttribute, oldValue: number, newValue: number) => void) | null = null;

    public owner: AbilitySystemComponent | null = null;

    public base: AttributeBase;
    public baseAdditiveBonus: AttributeBase | null;
    public additiveBonus: AttributeBase | null;
    public multiplicativeBonus: AttributeBase | null;
    public maxValuePenalty: AttributeBase | null;

    constructor(
        base: AttributeBase,
        baseAdditiveBonus: AttributeBase | null = null,
        additiveBonus: AttributeBase | null = null,
        multiplicativeBonus: AttributeBase | null = null,
        maxValuePenalty: AttributeBase | null = null,
        minValue: number = Number.MIN_VALUE,
        maxValue: number = Number.MAX_VALUE
    ) {
        this.base = base;
        this.baseAdditiveBonus = baseAdditiveBonus;
        this.additiveBonus = additiveBonus;
        this.multiplicativeBonus = multiplicativeBonus;
        this.maxValuePenalty = maxValuePenalty;

        this.minValue = minValue;
        this.maxValue = maxValue;

        this.value = this.calculateValue();

        this.registerAttributeChangedListen();
    }

    public dispose(): void {
        this.onPreValueChange = null;
        this.onPostValueChange = null;
        this.unRegisterAttributeChangedListen();
    }

    public setOwner(owner: AbilitySystemComponent): void {
        this.owner = owner;

        this.base.SetOwner(owner);
        this.baseAdditiveBonus?.SetOwner(owner);
        this.additiveBonus?.SetOwner(owner);
        this.multiplicativeBonus?.SetOwner(owner);
        this.maxValuePenalty?.SetOwner(owner);
    }

    public init(baseValue: number): void {
        this.base.Init(baseValue);
    }

    public setBaseValue(baseValue: number): void {
        this.base.SetBaseValue(baseValue);
    }

    public setMinValue(minValue: number): void {
        this.minValue = minValue;
        this.value = this.calculateValue();
    }

    public setMaxValue(maxValue: number): void {
        this.maxValue = maxValue;
        this.value = this.calculateValue();
    }

    public setMinMaxValue(minValue: number, maxValue: number): void {
        this.minValue = minValue;
        this.maxValue = maxValue;
        this.value = this.calculateValue();
    }

    public setPreValueChangeCallback(action: (compositeAttribute: CompositeAttribute, oldValue: number, newValue: number) => number): void {
        this.onPreValueChange = action;
    }

    public registerPostValueChange(action: (compositeAttribute: CompositeAttribute, oldValue: number, newValue: number) => void): void {
        this.onPostValueChange = action;
    }

    public unregisterPostValueChange(action: (compositeAttribute: CompositeAttribute, oldValue: number, newValue: number) => void): void {
        this.onPostValueChange = null; // Assuming single callback for simplicity
    }

    private registerAttributeChangedListen(): void {
        this.base.RegisterPostCurrentValueChange(this.onAttributeChanged.bind(this));
        this.baseAdditiveBonus?.RegisterPostCurrentValueChange(this.onAttributeChanged.bind(this));
        this.additiveBonus?.RegisterPostCurrentValueChange(this.onAttributeChanged.bind(this));
        this.multiplicativeBonus?.RegisterPostCurrentValueChange(this.onAttributeChanged.bind(this));
        this.maxValuePenalty?.RegisterPostCurrentValueChange(this.onAttributeChanged.bind(this));
    }

    private unRegisterAttributeChangedListen(): void {
        this.base.UnregisterPostCurrentValueChange(this.onAttributeChanged.bind(this));
        this.baseAdditiveBonus?.UnregisterPostCurrentValueChange(this.onAttributeChanged.bind(this));
        this.additiveBonus?.UnregisterPostCurrentValueChange(this.onAttributeChanged.bind(this));
        this.multiplicativeBonus?.UnregisterPostCurrentValueChange(this.onAttributeChanged.bind(this));
        this.maxValuePenalty?.UnregisterPostCurrentValueChange(this.onAttributeChanged.bind(this));
    }

    private onAttributeChanged(attribute: AttributeBase, attrOldValue: number, attrNewValue: number): void {
        const oldValue = this.value;
        let newValue = this.calculateValue();

        newValue = Math.max(this.minValue, Math.min(newValue, this.maxValue));
        if (this.onPreValueChange) {
            newValue = this.onPreValueChange(this, oldValue, newValue);
        }

        if (Math.abs(oldValue - newValue) < 0.000001) {
            return;
        }

        this.value = newValue;
        this.onPostValueChange?.(this, oldValue, newValue);
    }

    private calculateValue(): number {
        return CompositeAttribute.calculateTotalValue(this.base, this.baseAdditiveBonus, this.additiveBonus, this.multiplicativeBonus, this.maxValuePenalty);
    }

    public static calculateTotalValue(
        base: AttributeBase,
        baseAdditiveBonus: AttributeBase | null = null,
        additiveBonus: AttributeBase | null = null,
        multiplicativeBonus: AttributeBase | null = null,
        maxValuePenalty: AttributeBase | null = null
    ): number {
        let totalValue = base.CurrentValue;

        if (baseAdditiveBonus) {
            totalValue += baseAdditiveBonus.CurrentValue;
        }

        if (totalValue !== 0) {
            if (additiveBonus) {
                totalValue *= (1 + additiveBonus.CurrentValue);
            }

            if (multiplicativeBonus) {
                totalValue *= multiplicativeBonus.CurrentValue;
            }

            if (maxValuePenalty) {
                totalValue *= (1 - maxValuePenalty.CurrentValue);
            }
        }

        return totalValue;
    }
}

export default CompositeAttribute;