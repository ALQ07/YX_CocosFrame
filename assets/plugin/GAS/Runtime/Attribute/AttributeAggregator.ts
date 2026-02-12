// AttributeAggregator.ts

import { GAttrLib } from "../../GASGen/GAttrLib";
import { ObjectPool } from "../../General/Util/Pool/ObjectPool";
import AbilitySystemComponent from "../Component/AbilitySystemComponent";
import GameplayEffectSpec from "../Effects/GameplayEffectSpec";
import AttributeBasedModCalculation, { AttributeFrom, GEAttributeCaptureType } from "../Effects/Modifier/AttributeBasedModCalculation";
import GameplayEffectModifier, { GEOperation } from "../Effects/Modifier/GameplayEffectModifier";
import AttributeBase from "./AttributeBase";
import { CalculateMode } from "./Value/AttributeValue";

class ModifierSpec {
    public SpecRef: GameplayEffectSpec | null = null;
    public Modifier: GameplayEffectModifier | null = null;

    public Init(spec: GameplayEffectSpec, modifier: GameplayEffectModifier): void {
        this.SpecRef = spec;
        this.Modifier = modifier;
    }

    public Release(): void {
        this.SpecRef = null;
        this.Modifier = null;
    }
}

export class AttributeAggregator {
    public base: AttributeBase;
    public ProcessedAttribute: AttributeBase;
    private Owner: AbilitySystemComponent;
    private ModifierCache: ModifierSpec[] = [];

    constructor(attribute: AttributeBase, owner: AbilitySystemComponent) {
        this.ProcessedAttribute = attribute;
        this.base = this.ProcessedAttribute;
        this.Owner = owner;
    }

    public OnEnable(): void {
        this.ProcessedAttribute.RegisterPostBaseValueChange(this.UpdateCurrentValueWhenBaseValueIsDirty.bind(this));
        this.Owner.GameplayEffectContainer.RegisterOnGameplayEffectContainerIsDirty(this.RefreshModifierCache.bind(this));
    }

    public OnDisable(): void {
        this.ProcessedAttribute.UnregisterPostBaseValueChange(this.UpdateCurrentValueWhenBaseValueIsDirty.bind(this));
        this.Owner.GameplayEffectContainer.UnregisterOnGameplayEffectContainerIsDirty(this.RefreshModifierCache.bind(this));
    }

    public OnDestroy(): void {
        this.ReleaseModifiersCache();
    }

    private RefreshModifierCache(): void {
        const isDirty = this.ModifierCache.length > 0;

        this.UnregisterAttributeChangedListen();
        this.ReleaseModifiersCache();
        const gameplayEffects = this.Owner.GameplayEffectContainer.GameplayEffects();
        for (const geSpec of gameplayEffects) {
            if (geSpec.IsActive) {
                for (const modifier of geSpec.Modifiers) {
                    if (modifier.AttributeName === this.ProcessedAttribute.Name) {
                        const modifierSpec = ObjectPool.Instance.Fetch<ModifierSpec>(ModifierSpec);
                        if (modifierSpec) {
                            modifierSpec?.Init(geSpec, modifier);
                            this.ModifierCache.push(modifierSpec);
                            this.TryRegisterAttributeChangedListen(geSpec, modifier);
                        }
                    }
                }
            }
        }

        if (isDirty || this.ModifierCache.length > 0) {
            this.UpdateCurrentValueWhenModifierIsDirty();
        }
    }

    private ReleaseModifiersCache(): void {
        for (const modifierSpec of this.ModifierCache) {
            modifierSpec.Release();
            ObjectPool.Instance.Recycle(modifierSpec);
        }
        this.ModifierCache.length = 0; // 清空数组
    }

    private CalculateNewValue(): number {
        switch (this.ProcessedAttribute.CalculateMode) {
            case CalculateMode.Stacking: {
                let newValue = this.ProcessedAttribute.BaseValue;
                for (const [index, modifierSpec] of this.ModifierCache.entries()) {
                    let attributeId: number = modifierSpec.Modifier.AttributeId
                    const spec = modifierSpec.SpecRef;
                    const modifier = modifierSpec.Modifier;
                    const calResult = modifier?.calculateMagnitude(spec, modifier)
                    let magnitude = calResult.value || 0;
                    if (spec.StackCount > 1) {
                        magnitude *= spec.StackCount;
                    }
                    if (GAttrLib.getAttributeById(attributeId).valueType == 2 && index == 0) {
                        newValue *= 10000;
                        // magnitude = magnitude / 10000;
                    }
                    if (this.ProcessedAttribute.IsSupportOperation(modifier?.Operation) == false) {
                        throw new Error("Unsupported operation.");
                    }

                    switch (modifier?.Operation) {
                        case GEOperation.Add:
                            newValue += magnitude;
                            break;
                        case GEOperation.Minus:
                            newValue -= magnitude;
                            break;
                        case GEOperation.Multiply:
                            newValue *= magnitude;
                            break;
                        case GEOperation.Divide:
                            newValue /= magnitude;
                            break;
                        case GEOperation.Override:
                            newValue = magnitude;
                            break;
                        default:
                            throw new Error("Invalid operation.");
                    }
                }
                return newValue;
            }
            case CalculateMode.MinValueOnly: {
                let hasOverride = false;
                let min = Number.MAX_VALUE;
                for (const modifierSpec of this.ModifierCache) {
                    const spec = modifierSpec.SpecRef;
                    const modifier = modifierSpec.Modifier;

                    if (!this.ProcessedAttribute.IsSupportOperation(modifier?.Operation)) {
                        throw new Error("Unsupported operation.");
                    }

                    if (modifier?.Operation !== GEOperation.Override) {
                        throw new Error("MinValueOnly mode only supports override operation.");
                    }

                    const magnitude = modifier.calculateMagnitude(spec, modifier);
                    min = Math.min(min, magnitude.value);
                    hasOverride = true;
                }
                return hasOverride ? min : this.ProcessedAttribute.BaseValue;
            }
            case CalculateMode.MaxValueOnly: {
                let hasOverride = false;
                let max = Number.MIN_VALUE;
                for (const modifierSpec of this.ModifierCache) {
                    const spec = modifierSpec.SpecRef;
                    const modifier = modifierSpec.Modifier;

                    if (!modifier || !this.ProcessedAttribute.IsSupportOperation(modifier.Operation)) {
                        throw new Error("Unsupported operation.");
                    }

                    if (modifier.Operation !== GEOperation.Override) {
                        throw new Error("MaxValueOnly mode only supports override operation.");
                    }

                    const magnitude = modifier.calculateMagnitude(spec, modifier);
                    max = Math.max(max, magnitude.value);
                    hasOverride = true;
                }
                return hasOverride ? max : this.ProcessedAttribute.BaseValue;
            }
            default:
                throw new Error("Invalid calculate mode.");
        }
    }

    private UpdateCurrentValueWhenBaseValueIsDirty(attribute: AttributeBase, oldBaseValue: number, newBaseValue: number, data: any): void {
        if (Math.abs(oldBaseValue - newBaseValue) < Number.EPSILON) return;
        let newValue = this.CalculateNewValue();
        if (this.ModifierCache.length === 0) {
            newValue = newBaseValue;
        }
        this.ProcessedAttribute.SetCurrentValue(newValue, data);
    }

    private UpdateCurrentValueWhenModifierIsDirty(): void {
        const newValue = this.CalculateNewValue();
        this.ProcessedAttribute.SetCurrentValue(newValue);
    }

    private UnregisterAttributeChangedListen(): void {
        for (const modifierSpec of this.ModifierCache) {
            if (modifierSpec.SpecRef && modifierSpec.Modifier) {
                this.TryUnregisterAttributeChangedListen(modifierSpec.SpecRef, modifierSpec.Modifier);
            }
        }
    }

    private TryUnregisterAttributeChangedListen(ge: GameplayEffectSpec, modifier: GameplayEffectModifier): void {
        if (modifier.Mmc instanceof AttributeBasedModCalculation && modifier.Mmc.CaptureType === GEAttributeCaptureType.Track) {
            if (modifier.Mmc.AttributeFromType === AttributeFrom.Target) {
                if (ge.Owner && modifier.Mmc.AttributeSetName) {
                    ge.Owner.AttributeSetContainer.Sets[modifier.Mmc.AttributeSetName][modifier.Mmc.AttributeShortName]
                        .unregisterPostCurrentValueChange(this.OnAttributeChanged.bind(this));
                }
            } else {
                if (ge.Source && modifier.Mmc.AttributeSetName) {
                    ge.Source.AttributeSetContainer.Sets[modifier.Mmc.AttributeSetName][modifier.Mmc.AttributeShortName]
                        .unregisterPostCurrentValueChange(this.OnAttributeChanged.bind(this));
                }
            }
        }
    }

    private TryRegisterAttributeChangedListen(ge: GameplayEffectSpec, modifier: GameplayEffectModifier): void {
        if (modifier.Mmc instanceof AttributeBasedModCalculation && modifier.Mmc.CaptureType === GEAttributeCaptureType.Track) {
            if (modifier.Mmc.AttributeFromType === AttributeFrom.Target) {
                if (ge.Owner && modifier.Mmc.AttributeSetName) {
                    ge.Owner.AttributeSetContainer.Sets[modifier.Mmc.AttributeSetName][modifier.Mmc.AttributeShortName]
                        .registerPostCurrentValueChange(this.OnAttributeChanged.bind(this));
                }
            } else {
                if (ge.Source && modifier.Mmc.AttributeSetName) {
                    ge.Source.AttributeSetContainer.Sets[modifier.Mmc.AttributeSetName][modifier.Mmc.AttributeShortName]
                        .registerPostCurrentValueChange(this.OnAttributeChanged.bind(this));
                }
            }
        }
    }

    private OnAttributeChanged(attribute: AttributeBase, oldValue: number, newValue: number): void {
        if (this.IsTrackingAttribute(attribute)) {
            this.UpdateCurrentValueWhenModifierIsDirty();
        }
    }

    private IsTrackingAttribute(attribute: AttributeBase): boolean {
        for (const modifierSpec of this.ModifierCache) {
            if (modifierSpec.Modifier?.Mmc instanceof AttributeBasedModCalculation && modifierSpec.Modifier.Mmc.CaptureType === GEAttributeCaptureType.Track) {
                if (attribute.Name === modifierSpec.Modifier.Mmc.AttributeName) {
                    const geSpec = modifierSpec.SpecRef;
                    if (geSpec) {
                        if ((modifierSpec.Modifier.Mmc.AttributeFromType === AttributeFrom.Target && attribute.Owner === geSpec.Owner) ||
                            (modifierSpec.Modifier.Mmc.AttributeFromType === AttributeFrom.Source && attribute.Owner === geSpec.Source)) {
                            return true;
                        }
                    }
                }
            }
        }
        return false;
    }
}

export default AttributeAggregator;