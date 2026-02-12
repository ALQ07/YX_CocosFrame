// AbilitySystemComponent.ts
import { UnitType } from "../../../FightUtils";
import { GAbilityLib } from "../../GASGen/GAbilityLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import AbilityAsset from "../Ability/AbilityAsset";
import AbilityContainer from "../Ability/AbilityContainer";
import { AbilitySpec } from "../Ability/AbilitySpec";
import AbstractAbility from "../Ability/AbstractAbility";
import AttributeAggregator from "../Attribute/AttributeAggregator";
import AttributeBase from "../Attribute/AttributeBase";
import AttributeValue, { CalculateMode } from "../Attribute/Value/AttributeValue";
import AttributeSetContainer from "../AttributeSet/AttributeSetContainer";
import { EntityRef } from "../Core/EntityRef";
import GameplayAbilitySystem from "../Core/GameplayAbilitySystem";
import { GameplayEffect } from "../Effects/GameplayEffect";
import GameplayEffectContainer from "../Effects/GameplayEffectContainer";
import GameplayEffectSpec from "../Effects/GameplayEffectSpec";
import { GEOperation } from "../Effects/Modifier/GameplayEffectModifier";
import GameplayTag from "../Tags/GameplayTag";
import GameplayTagAggregator from "../Tags/GameplayTagAggregator";
import GameplayTagSet from "../Tags/GameplayTagSet";
import AbilitySystemComponentPreset from "./AbilitySystemComponentPreset";

export class AbilitySystemComponent {
    private preset: AbilitySystemComponentPreset;
    public Level: number;
    public GameplayEffectContainer: GameplayEffectContainer;
    public GameplayTagAggregator: GameplayTagAggregator;
    public AbilityContainer: AbilityContainer;
    public AttributeSetContainer: AttributeSetContainer;
    public AttributeAggregators: Map<number, AttributeAggregator> = new Map();
    public UserData: any;
    private _ready: boolean = false;
    private _enable: boolean = false;

    public unit: UnitType = null;

    constructor(preset?: AbilitySystemComponentPreset) {
        this.preset = preset;
        this.Level = 1; // Default level
        this.Prepare();
        this.onEnable();
    }

    public get Preset(): AbilitySystemComponentPreset {
        return this.preset;
    }

    public get enable(): boolean {
        return this._enable;
    }

    private Prepare(): void {
        if (this._ready) return;
        this.AbilityContainer = new AbilityContainer(this);
        this.GameplayEffectContainer = new GameplayEffectContainer(this);
        this.AttributeSetContainer = new AttributeSetContainer(this);
        this.GameplayTagAggregator = new GameplayTagAggregator(this);
        this._ready = true;
    }

    public Enable() {
        this._enable = true;
        this.AttributeSetContainer.OnEnable();
    }

    public Disable(): void {
        this._enable = false;
        // this.AttributeSetContainer.OnDisable();
        this.AttributeAggregators.forEach(aggregator => aggregator.OnDisable());
        this.DisableAllAbilities();
        this.ClearGameplayEffects();
        this.GameplayTagAggregator.OnDisable();
    }

    // onDestroy(): void {
    //     this.AttributeSetContainer.OnDestroy();
    //     this.UserData = null;
    // }

    onEnable(): void {
        this.Prepare();
        // Register this component in the global system
        GameplayAbilitySystem.GAS.register(this);
        this.GameplayTagAggregator.OnEnable();
        this.Enable();
    }

    onDisable(): void {
        this.Disable();
        GameplayAbilitySystem.GAS.unregister(this);
    }

    public SetPreset(ascPreset: AbilitySystemComponentPreset): void {
        this.preset = ascPreset;
    }

    public Init(baseTags: GameplayTag[], attrSetTypes: AttributeBase[], baseAbilities: number[], level: number, userData?: any): void {
        this.UserData = userData;
        this.Prepare();
        this.SetLevel(level);
        if (baseTags) this.GameplayTagAggregator.Init(baseTags);

        if (attrSetTypes) {
            // attributeAggregator
            for (let attributeBase of attrSetTypes) {
                const attrAggt = new AttributeAggregator(attributeBase, this);
                attrAggt.OnEnable();
                this.AttributeAggregators.set(attributeBase.Id, attrAggt)
            }
            // for (const attr of newAttrSet.AttributeNames) {
            //     if (!this._attributeAggregators.has(attrSetType[attr])) {
            //         const attrAggt = new AttributeAggregator(attrSetType[attr], this._owner);
            //         if (this._owner.enable) attrAggt.OnEnable();
            //         this._attributeAggregators.set(attrSetType[attr], attrAggt);
            //     }
            // }
            // for (let attrSetType of attrSetTypes) {
            //     this.AttributeSetContainer.AddAttributeSet(new Function()(attrSetType));
            // }
        }

        if (baseAbilities) {
            for (let info of baseAbilities) {
                this.grantAbility(GAbilityLib.AbilityMapById[info].Asset);
            }
        }
    }

    private grantAbility(info: AbilityAsset): void {
        if (!info) {
            console.warn("[EX] Try To Grant a NULL Ability!");
            return;
        }

        try {
            const ability = new (info.AbilityType())(info) as AbstractAbility;
            this.AbilityContainer.GrantAbility(ability);
        } catch (e) {
            console.error(`[EX] 创建能力失败: 请检查AbilityAsset实现类'${info.constructor.name}'中的AbilityType()方法是否正确返回了能力类型。`);
            throw e;
        }
    }

    public RemoveAbility(abilityName: string): void {
        this.AbilityContainer.RemoveAbility(abilityName);
    }

    public SetLevel(level: number): void {
        this.Level = level;
    }

    public HasTag(gameplayTag: GameplayTag): boolean {
        return this.GameplayTagAggregator.HasTag(gameplayTag);
    }

    public HasAllTags(tags: GameplayTagSet): boolean {
        return this.GameplayTagAggregator.HasAllTags(tags);
    }

    public HasAnyTags(tags: GameplayTagSet): boolean {
        return this.GameplayTagAggregator.HasAnyTags(tags);
    }

    public AddFixedTags(tags: GameplayTag[]): void {
        this.GameplayTagAggregator.AddFixedTag(new GameplayTagSet(tags));
    }

    public RemoveFixedTags(tags: GameplayTag[]): void {
        this.GameplayTagAggregator.RemoveFixedTag(new GameplayTagSet(tags));
    }

    public RemoveGameplayEffect(spec: GameplayEffectSpec): void {
        this.GameplayEffectContainer.RemoveGameplayEffectSpec(spec);
    }

    public RemoveGameplayEffectRef(specRef: GameplayEffectSpec): void {
        this.GameplayEffectContainer.RemoveGameplayEffectSpec(specRef);
    }

    public CheckCooldownFromTags(tags: GameplayTagSet) {
        return this.GameplayEffectContainer.CheckCooldownFromTags(tags);
    }

    public ApplyGameplayEffectTo(target: AbilitySystemComponent, gameplayEffectSpec: GameplayEffectSpec | GameplayEffect | EntityRef<GameplayEffectSpec>, effectLevel?: number, userData?: { [key: string]: any }): EntityRef<GameplayEffectSpec> | null {
        if (gameplayEffectSpec instanceof GameplayEffectSpec) {
            return target.AddGameplayEffect(this, gameplayEffectSpec);
        } else if (gameplayEffectSpec instanceof GameplayEffect) {
            var spec = gameplayEffectSpec.CreateSpec().Value;
            if (userData) {
                Object.keys(userData).forEach(key => {
                    spec.RegisterValueByName(key, userData[key]);
                });
            }
            if (spec) {
                if (effectLevel) {
                    spec.SetLevel(effectLevel);
                }
                return this.ApplyGameplayEffectTo(target, spec);
            }
        } else {
            var temp = gameplayEffectSpec.Value;
            if (temp) {
                return target.AddGameplayEffect(this, temp);
            }
        }
        return null;
    }

    public ApplyGameplayEffectToSelf(gameplayEffectSpec: GameplayEffectSpec | GameplayEffect): EntityRef<GameplayEffectSpec> | null {
        return this.ApplyGameplayEffectTo(this, gameplayEffectSpec);
    }

    public RemoveGameplayEffectSpec(spec: GameplayEffectSpec | EntityRef<GameplayEffectSpec>): void {
        this.GameplayEffectContainer.RemoveGameplayEffectSpec(spec);
    }

    public GrantAbility(ability: AbstractAbility): AbilitySpec {
        this.AbilityContainer.GrantAbility(ability);
        return this.AbilityContainer.AbilitySpecs()[ability.Name];
    }

    public ApplyModFromInstantGameplayEffect(spec: GameplayEffectSpec): void {
        for (const modifier of spec.Modifiers) {
            // const attributeValue = this.GetAttributeAttributeValue(modifier.AttributeSetName, modifier.AttributeShortName);
            // const attributeValue = modifier._AttributeValue;
            const attributeName = modifier.AttributeName;
            let attributeId: number = modifier.AttributeId

            const attributeValue = this.AttributeAggregators.get(attributeId).base.Value
            if (attributeValue == null) continue;
            if (!attributeValue.IsSupportOperation(modifier.Operation)) {
                throw new Error("Unsupported operation.");
            }

            if (attributeValue.CalculateMode !== CalculateMode.Stacking) {
                throw new Error(
                    `[EX] Instant GameplayEffect Can Only Modify Stacking Mode Attribute! ` +
                    `But ${modifier.AttributeSetName}.${modifier.AttributeShortName} is ${attributeValue.CalculateMode}`
                );
            }

            let calResult = modifier.calculateMagnitude(spec, modifier);
            let magnitude = calResult.value;
            // if (GAttrLib.getAttributeById(attributeId).type == 2) {
            //     magnitude = magnitude / 10000;
            // }
            let baseValue = attributeValue.BaseValue;
            if (GAttrLib.getAttributeById(attributeId).valueType == 2) {
                baseValue *= 10000;
            }
            switch (modifier.Operation) {
                case GEOperation.Add:
                    baseValue += magnitude;
                    break;
                case GEOperation.Minus:
                    baseValue -= magnitude;
                    break;
                case GEOperation.Multiply:
                    baseValue *= magnitude;
                    break;
                case GEOperation.Divide:
                    baseValue /= magnitude;
                    break;
                case GEOperation.Override:
                    baseValue = magnitude;
                    break;
                default:
                    throw new Error("Invalid operation.");
            }

            // this.AttributeAggregators.get(attributeId).base.SetCurrentValue(baseValue, { isCrit: calResult.isCrit, stackCount: calResult.StackCount, geSpec: spec })
            this.AttributeAggregators.get(attributeId).base.SetBaseValue(baseValue, { isCrit: calResult.isCrit, stackCount: calResult.StackCount, geSpec: spec });
            // modifier._AttributeBase.SetCurrentValue(baseValue);
            // this.AttributeSetContainer.Sets[modifier.AttributeSetName].changeAttributeBase(modifier.AttributeShortName, baseValue);
        }
    }

    private AddGameplayEffect(source: AbilitySystemComponent, effectSpec: GameplayEffectSpec, effectLevel?: number): EntityRef<GameplayEffectSpec> | null {
        if (effectLevel !== undefined) {
            return this.GameplayEffectContainer.AddGameplayEffectSpec(source, EntityRef.FromEntity<GameplayEffectSpec>(effectSpec), true, effectLevel);
        }
        return this.GameplayEffectContainer.AddGameplayEffectSpec(source, EntityRef.FromEntity<GameplayEffectSpec>(effectSpec));
    }

    public Tick(dt: number): void {
        if (!this._enable) return;
        this.AbilityContainer.Tick(dt);
        this.GameplayEffectContainer.Tick(dt);
    }

    public DataSnapshot(): Map<string, number> {
        return this.AttributeSetContainer.Snapshot();
    }

    public TryActivateAbility(abilityName: string, arg: any = null): boolean {
        return this.AbilityContainer.TryActivateAbility(abilityName, arg, null);
    }

    public TryEndAbility(abilityName: string): void {
        this.AbilityContainer.EndAbility(abilityName);
    }

    public TryCancelAbility(abilityName: string): void {
        this.AbilityContainer.CancelAbility(abilityName);
    }

    public GetAttributeAttributeValue(attributeBaseId: number): AttributeValue | null {
        return this.AttributeAggregators.get(attributeBaseId).base.Value;
    }

    public GetAttributeCurrentValue(attributeBaseId: number): number | null {
        // return this.AttributeSetContainer.GetAttributeCurrentValue(setName, attributeShortName);
        return this.AttributeAggregators.get(attributeBaseId).base.CurrentValue;
    }

    public GetAttributeBaseValue(attributeBaseId: number): number | null {
        // return this.AttributeSetContainer.GetAttributeBaseValue(setName, attributeShortName);
        return this.AttributeAggregators.get(attributeBaseId).base.BaseValue;
    }

    private DisableAllAbilities(): void {
        this.AbilityContainer.CancelAllAbilities();
    }

    private ClearGameplayEffects(): void {
        this.GameplayEffectContainer.ClearGameplayEffect();
    }
}

export default AbilitySystemComponent;