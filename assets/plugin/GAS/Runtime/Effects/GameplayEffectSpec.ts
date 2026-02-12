import { GameplayEffect } from './GameplayEffect';
// GameplayEffectSpec.ts

import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { IPool, ObjectPool } from "../../General/Util/Pool/ObjectPool";
import AbilitySystemComponent from "../Component/AbilitySystemComponent";
import EntityRef, { IdGenerator, IEntity } from "../Core/EntityRef";
import { GameplayCueDurationalSpec } from "../Cue/Base/GameplayCueDurational";
import GameplayCueInstant from "../Cue/Base/GameplayCueInstant";
import GameplayTag from "../Tags/GameplayTag";
import { EffectsDurationPolicy, GameplayEffectSnapshotPolicy } from "./GameplayEffect";
import GameplayEffectPeriodTicker from "./GameplayEffectPeriodTicker";
import { ESnapshotTarget } from "./GameplayEffectSpecifiedSnapshotConfig";
import GameplayEffectStacking, { DurationRefreshPolicy, PeriodResetPolicy } from "./GameplayEffectStacking";
import { GrantedAbilityActivationPolicy, GrantedAbilityDeactivationPolicy, GrantedAbilityRemovePolicy, GrantedAbilitySpecFromEffect } from "./GrantedAbilityFromEffect";
import GameplayEffectModifier from "./Modifier/GameplayEffectModifier";
import UnitPlayer from '../../../Fighting/Units/UnitPlayer';
import UnitMonster from '../../../Fighting/Units/UnitMonster';

export class GameplayEffectSpec implements IEntity, IPool {
    public isFromPool: boolean;
    private _valueMapWithTag: Map<GameplayTag, any> = new Map();
    private _valueMapWithName: Map<string, any> = new Map();
    private _cueDurationalSpecs: GameplayCueDurationalSpec[] = [];

    public UserData: any;
    private OnImmunityBlock: ((source: AbilitySystemComponent, effect: GameplayEffectSpec) => void) | null = null;
    private OnStackChanged: ((oldCount: number, newCount: number) => void) | null = null;

    public IsValid: boolean = false;
    public InstanceId: number = 0;
    public IsFromPool: boolean = false;

    public GameplayEffect: GameplayEffect | null;
    public ActivationTime: number = 0;
    public Level: number = 1;
    public Source: AbilitySystemComponent | null;
    public Owner: AbilitySystemComponent | null;
    public IsApplied: boolean = false;
    public IsActive: boolean = false;
    public PeriodTicker: EntityRef<GameplayEffectPeriodTicker>;
    public RemainingTime: number = 0;
    public Duration: number = 0;
    public DurationPolicy: EffectsDurationPolicy | null;
    public Period: number = 0;
    public PeriodExecution: EntityRef<GameplayEffectSpec> | null;
    public PeriodImmediately: boolean = false;
    public Modifiers: GameplayEffectModifier[] = [];
    public GrantedAbilitiesSpecFromEffect: GrantedAbilitySpecFromEffect[] = []; // Replace with actual type
    public Stacking: GameplayEffectStacking;

    public SnapshotPolicy: GameplayEffectSnapshotPolicy | null;
    public SnapshotSourceAttributes: Map<string, number> = new Map();
    public SnapshotTargetAttributes: Map<string, number> = new Map();
    public StackCount: number = 1;

    public Awake(gameplayEffect: GameplayEffect, userData: any = null): void {
        this.InstanceId = IdGenerator.Next;
        this.GameplayEffect = gameplayEffect;
        this.UserData = userData;
        this.Duration = gameplayEffect.Duration;
        this.Period = gameplayEffect.Period;
        this.RemainingTime = gameplayEffect.Duration;
        this.DurationPolicy = gameplayEffect.DurationPolicy;
        this.Stacking = gameplayEffect.Stacking;
        this.Modifiers = gameplayEffect.Modifiers;

        if (gameplayEffect.DurationPolicy !== EffectsDurationPolicy.Instant) {
            const periodTicker = ObjectPool.Instance.Fetch(GameplayEffectPeriodTicker);
            periodTicker.Awake(this);
            this.PeriodTicker = EntityRef.FromEntity(periodTicker);
        }
    }

    public Recycle(): void {
        if (this.InstanceId !== 0) {
            this.InstanceId = 0;

            this.GameplayEffect = null;
            this.ActivationTime = null;
            this.Level = null;
            this.Source = null;
            this.Owner = null;
            this.IsApplied = false;
            this.IsActive = false;

            const gameplayEffectPeriodTicker = this.PeriodTicker?.Value;
            if (gameplayEffectPeriodTicker !== null && gameplayEffectPeriodTicker != undefined) {
                gameplayEffectPeriodTicker.Release();
                ObjectPool.Instance.Recycle(gameplayEffectPeriodTicker);
            }

            this.PeriodTicker = null;
            this.Duration = null;
            this.DurationPolicy = null;
            if (this.PeriodExecution?.Value) {
                this.PeriodExecution.Value.Recycle();
            }
            this.PeriodExecution = null;
            this.Modifiers = null;

            if (this.GrantedAbilitiesSpecFromEffect != null) {
                for (let grantedAbilitySpecFromEffect of this.GrantedAbilitiesSpecFromEffect) {
                    if (grantedAbilitySpecFromEffect != null && typeof grantedAbilitySpecFromEffect.Release === 'function') {
                        grantedAbilitySpecFromEffect.Release();
                        ObjectPool.Instance.Recycle(grantedAbilitySpecFromEffect);
                    }
                }

                this.GrantedAbilitiesSpecFromEffect = [];
                ObjectPool.Instance.Recycle(this.GrantedAbilitiesSpecFromEffect);
            }

            this.Stacking = null;

            // Note: SnapshotSourceAttributes and SnapshotTargetAttributes may be the same object
            if (this.SnapshotSourceAttributes != null) {
                this.SnapshotSourceAttributes.clear();
                ObjectPool.Instance.Recycle(this.SnapshotSourceAttributes);
            }

            if (this.SnapshotTargetAttributes != null && this.SnapshotSourceAttributes !== this.SnapshotTargetAttributes) {
                this.SnapshotTargetAttributes.clear();
                ObjectPool.Instance.Recycle(this.SnapshotTargetAttributes);
            }

            this.SnapshotSourceAttributes = null;
            this.SnapshotTargetAttributes = null;

            this.StackCount = 1;

            if (this._valueMapWithTag != null) {
                this._valueMapWithTag.clear();
                ObjectPool.Instance.Recycle(this._valueMapWithTag);
                this._valueMapWithTag = null;
            }

            if (this._valueMapWithName != null) {
                this._valueMapWithName.clear();
                ObjectPool.Instance.Recycle(this._valueMapWithName);
                this._valueMapWithName = null;
            }

            this.ReleaseCueDurationalSpecs();

            this.OnImmunityBlock = null;
            this.OnStackChanged = null;
        }

        ObjectPool.Instance.Recycle(this);
    }

    public Init(source: AbilitySystemComponent, owner: AbilitySystemComponent, level: number = 1): void {
        this.Source = source;
        this.Owner = owner;
        this.Level = level;

        if (this.GameplayEffect?.DurationPolicy !== EffectsDurationPolicy.Instant) {
            if (this.GameplayEffect?.PeriodExecution) {
                this.PeriodExecution = this.GameplayEffect.PeriodExecution.CreateSpec(source, owner);
                this.PeriodImmediately = this.GameplayEffect.PeriodImmediately;
            }
            this.SetGrantedAbility(this.GameplayEffect?.GrantedAbilities || []);
        }

        this.CaptureAttributesSnapshot();
    }

    public DurationRemaining(dt: number): number {
        if (this.DurationPolicy === EffectsDurationPolicy.Infinite) return -1;
        this.RemainingTime = Math.max(0, this.RemainingTime - dt);
        return this.RemainingTime;
    }

    public SetLevel(level: number): void {
        this.Level = level;
    }

    public SetActivationTime(activationTime: number): void {
        this.ActivationTime = activationTime;
    }

    public SetDuration(duration: number): void {
        this.Duration = duration;
        this.RemainingTime = duration;
    }

    public SetPeriod(period: number): void {
        this.Period = period;
    }

    public SetDurationPolicy(durationPolicy: EffectsDurationPolicy): void {
        this.DurationPolicy = durationPolicy;
    }

    public SetPeriodExecution(periodExecution: GameplayEffectSpec): void {
        this.PeriodExecution?.Value?.Recycle();
        this.PeriodExecution = EntityRef.FromEntity(periodExecution);
    }

    public SetModifiers(modifiers: GameplayEffectModifier[]): void {
        this.Modifiers = modifiers;
    }

    public SetGrantedAbility(grantedAbilityFromEffects: any[]): void { // Replace with actual type
        this.ReleaseGrantedAbilitiesSpecFromEffect();

        if (!grantedAbilityFromEffects) return;
        if (grantedAbilityFromEffects.length === 0) return;

        this.GrantedAbilitiesSpecFromEffect = ObjectPool.Instance.Fetch(Array<GrantedAbilitySpecFromEffect>, false); // Replace with actual type
        for (const grantedAbilityFromEffect of grantedAbilityFromEffects) {
            this.GrantedAbilitiesSpecFromEffect.push(grantedAbilityFromEffect.CreateSpec(this));
        }
    }

    private ReleaseGrantedAbilitiesSpecFromEffect(): void {
        if (!this.GrantedAbilitiesSpecFromEffect) return;
        for (const grantedAbilitySpecRef of this.GrantedAbilitiesSpecFromEffect) {
            const grantedAbilitySpec = grantedAbilitySpecRef;
            if (grantedAbilitySpec && grantedAbilitySpec instanceof GrantedAbilitySpecFromEffect) {
                grantedAbilitySpec.Release();
                ObjectPool.Instance.Recycle(grantedAbilitySpec);
            }
        }

        this.GrantedAbilitiesSpecFromEffect = [];
        ObjectPool.Instance.Recycle(this.GrantedAbilitiesSpecFromEffect);
    }

    public SetStacking(stacking: GameplayEffectStacking): void {
        this.Stacking = stacking;
    }

    public Apply(): void {
        if (this.IsApplied || !this.Owner) return;
        this.IsApplied = true;

        if (this.GameplayEffect?.CanRunning(this.Owner)) {
            this.Activate();
        }
    }

    public DisApply(): void {
        if (!this.IsApplied) return;
        this.IsApplied = false;
        this.Deactivate();
    }

    public Activate(): void {
        if (this.IsActive) return;
        this.IsActive = true;
        this.ActivationTime = Date.now() / 1000; // Assuming Time.time is meant to represent the current time in seconds
        this.TriggerOnActivation();
    }

    public Deactivate(): void {
        if (!this.IsActive) return;
        this.IsActive = false;
        this.TriggerOnDeactivation();
    }

    public Tick(dt: number): void {
        this.PeriodTicker?.Value?.Tick(dt);
    }

    private TriggerInstantCues(cues: GameplayCueInstant[]): void { // Replace with actual type
        try {
            for (const cue of cues) cue.ApplyFrom(this);
        } catch (e) {
            console.error(e);
        }
    }

    private TriggerCueOnExecute(): void {
        if (!this.GameplayEffect || !this.GameplayEffect.CueOnExecute || this.GameplayEffect.CueOnExecute.length <= 0) return;
        this.TriggerInstantCues(this.GameplayEffect.CueOnExecute);
    }

    private TriggerCueOnAdd(): void {
        if (this.GameplayEffect?.CueOnAdd && this.GameplayEffect.CueOnAdd.length > 0) {
            this.TriggerInstantCues(this.GameplayEffect.CueOnAdd);
        }

        try {
            this.ReleaseCueDurationalSpecs();
            if (this.GameplayEffect?.CueDurational && this.GameplayEffect.CueDurational.length > 0) {
                this._cueDurationalSpecs = ObjectPool.Instance.Fetch<GameplayCueDurationalSpec[]>(Array<GameplayCueDurationalSpec>);
                for (const cueDurational of this.GameplayEffect.CueDurational) {
                    const cueSpec = cueDurational.ApplyFrom(this);
                    if (cueSpec) this._cueDurationalSpecs.push(cueSpec);
                }

                for (const cue of this._cueDurationalSpecs) {
                    cue.OnAdd();
                }
            }
        } catch (e) {
            console.error(e);
        }
    }

    private TriggerCueOnRemove(): void {
        if (this.GameplayEffect?.CueOnRemove && this.GameplayEffect.CueOnRemove.length > 0) {
            this.TriggerInstantCues(this.GameplayEffect.CueOnRemove);
        }

        try {
            if (this._cueDurationalSpecs) {
                for (const cue of this._cueDurationalSpecs) {
                    cue.OnRemove();
                }
            }
        } catch (e) {
            console.error(e);
        } finally {
            this.ReleaseCueDurationalSpecs();
        }
    }

    private TriggerCueOnActivation(): void {
        if (this.GameplayEffect?.CueOnActivate && this.GameplayEffect.CueOnActivate.length > 0) {
            this.TriggerInstantCues(this.GameplayEffect.CueOnActivate);
        }

        try {
            if (this._cueDurationalSpecs) {
                for (const cue of this._cueDurationalSpecs) {
                    cue.OnGameplayEffectActivate();
                }
            }
        } catch (e) {
            console.error(e);
        }
    }

    private TriggerCueOnDeactivation(): void {
        if (this.GameplayEffect?.CueOnDeactivate && this.GameplayEffect.CueOnDeactivate.length > 0) {
            this.TriggerInstantCues(this.GameplayEffect.CueOnDeactivate);
        }

        try {
            if (this._cueDurationalSpecs) {
                for (const cue of this._cueDurationalSpecs) {
                    cue.OnGameplayEffectDeactivate();
                }
            }
        } catch (e) {
            console.error(e);
        }
    }

    private CueOnTick(dt: number): void {
        try {
            if (this._cueDurationalSpecs) {
                for (const cue of this._cueDurationalSpecs) {
                    cue.OnTick(dt);
                }
            }
        } catch (e) {
            console.error(e);
        }
    }

    public TriggerOnExecute(): void {
        if (!this.Owner || !this.GameplayEffect) return;
        // const cacheValid = this.IsValid;
        // const instanceId = this.InstanceId;
        const beforeName = this.GameplayEffect?.GameplayEffectName;

        this.Owner.GameplayEffectContainer.RemoveGameplayEffectWithAnyTags(this.GameplayEffect.TagContainer.RemoveGameplayEffectsWithTags);
        this.Owner.ApplyModFromInstantGameplayEffect(this);

        // const currentValid = this.IsValid;
        // const currentInstanceId = this.InstanceId;

        console.log(`GESpec【${beforeName}】生效`);

        this.TriggerCueOnExecute();
    }

    public TriggerOnAdd(): void {
        this.TriggerCueOnAdd();
    }

    public TriggerOnRemove(): void {
        this.TryRemoveGrantedAbilities();
        this.TriggerCueOnRemove();
    }

    private TriggerOnActivation(): void {
        if (!this.Owner || !this.GameplayEffect) return;
        this.Owner.GameplayTagAggregator.ApplyGameplayEffectDynamicTag(this);
        this.Owner.GameplayEffectContainer.RemoveGameplayEffectWithAnyTags(this.GameplayEffect.TagContainer.RemoveGameplayEffectsWithTags);

        this.TryActivateGrantedAbilities();
        this.TriggerCueOnActivation();
    }

    private TriggerOnDeactivation(): void {
        this.Owner?.GameplayTagAggregator.RestoreGameplayEffectDynamicTags(this);
        this.TryDeactivateGrantedAbilities();
        this.TriggerCueOnDeactivation();
    }

    public TriggerOnTick(dt: number): void {
        if (this.DurationPolicy === EffectsDurationPolicy.Duration || this.DurationPolicy === EffectsDurationPolicy.Infinite) {
            this.CueOnTick(dt);
        }
    }

    public TriggerOnImmunity(): void {
        if (!this.Owner) return;
        this.OnImmunityBlock?.(this.Owner, this);
        this.OnImmunityBlock = null;
    }

    public RegisterOnImmunityBlock(callback: (source: AbilitySystemComponent, effect: GameplayEffectSpec) => void): void {
        this.OnImmunityBlock = callback;
    }

    public UnregisterOnImmunityBlock(callback: (source: AbilitySystemComponent, effect: GameplayEffectSpec) => void): void {
        if (this.OnImmunityBlock === callback) {
            this.OnImmunityBlock = null;
        }
    }

    public RemoveSelf(): void {
        this.Owner?.GameplayEffectContainer.RemoveGameplayEffectSpec(this);
    }

    private CaptureAttributesSnapshot(): void {
        if (this.GameplayEffect?.SpecifiedSnapshotConfigs) {
            for (const config of this.GameplayEffect.SpecifiedSnapshotConfigs) {
                switch (config.SnapshotTarget) {
                    case ESnapshotTarget.Source: {
                        if (!this.SnapshotSourceAttributes) {
                            this.SnapshotSourceAttributes = new Map();
                        }
                        const attribute = this.Source?.AttributeSetContainer.GetAttributeAttributeValue(config.AttributeSetName, config.AttributeShortName);
                        if (attribute) {
                            this.SnapshotSourceAttributes.set(config.AttributeName, attribute.CurrentValue);
                        } else {
                            console.error(`Snapshot Source Attribute "${config.AttributeName}" not found in AttributeSet "${config.AttributeSetName}"`);
                        }
                        break;
                    }
                    case ESnapshotTarget.Target: {
                        if (!this.SnapshotTargetAttributes) {
                            this.SnapshotTargetAttributes = new Map();
                        }
                        const attribute = this.Owner?.AttributeSetContainer.GetAttributeAttributeValue(config.AttributeSetName, config.AttributeShortName);
                        if (attribute) {
                            this.SnapshotTargetAttributes.set(config.AttributeName, attribute.CurrentValue);
                        } else {
                            console.error(`Snapshot Target Attribute ${config.AttributeName} not found in AttributeSet ${config.AttributeSetName}`);
                        }
                        break;
                    }
                    default:
                        throw new Error('Unsupported Snapshot Target');
                }
            }
        }

        if (!this.SnapshotSourceAttributes) {
            this.SnapshotSourceAttributes = new Map();
        }
        if (!this.SnapshotTargetAttributes) {
            this.SnapshotTargetAttributes = new Map();
        }
        this.Modifiers.forEach(m => {
            m.Mmc?.snapshotAttrs.forEach(id => {
                const attrInfo = GAttrLib.getAttributeById(id);
                if (GAttrLib.PlayerAttrIds.includes(id) && this.Source.unit instanceof UnitPlayer) {
                    const attribute = this.Source?.GetAttributeAttributeValue(id);
                    if (attribute) {
                        this.SnapshotSourceAttributes.set(id.toString(), attribute.CurrentValue);
                    } else {
                        console.error(`Snapshot Source Attribute "${attrInfo.name}" not found"`);
                    }
                }
                if (GAttrLib.MonsterAttrIds.includes(id) && this.Source.unit instanceof UnitMonster) {
                    const attribute = this.Owner?.GetAttributeAttributeValue(id);
                    if (attribute) {
                        this.SnapshotTargetAttributes.set(id.toString(), attribute.CurrentValue);
                    } else {
                        console.error(`Snapshot Target Attribute "${attrInfo.name}" not found"`);
                    }
                }
            });
        });
        this.PeriodExecution?.Value.GameplayEffect.Modifiers.forEach(m => {
            m.Mmc?.snapshotAttrs.forEach(id => {
                const attrInfo = GAttrLib.getAttributeById(id);
                if (GAttrLib.PlayerAttrIds.includes(id) && this.Source.unit instanceof UnitPlayer) {
                    const attribute = this.Source?.GetAttributeAttributeValue(id);
                    if (attribute) {
                        this.SnapshotSourceAttributes.set(id.toString(), attribute.CurrentValue);
                    } else {
                        console.error(`Snapshot Source Attribute "${attrInfo.name}" not found"`);
                    }
                }
                if (GAttrLib.MonsterAttrIds.includes(id) && this.Source.unit instanceof UnitMonster) {
                    const attribute = this.Owner?.GetAttributeAttributeValue(id);
                    if (attribute) {
                        this.SnapshotTargetAttributes.set(id.toString(), attribute.CurrentValue);
                    } else {
                        console.error(`Snapshot Target Attribute "${attrInfo.name}" not found"`);
                    }
                }
            });
        });
        // console.log(this.GameplayEffect.GameplayEffectName, this.SnapshotSourceAttributes, this.SnapshotTargetAttributes);

        // switch (this.SnapshotPolicy) {
        //     case GameplayEffectSnapshotPolicy.Specified:
        //         if (this.GameplayEffect?.SpecifiedSnapshotConfigs) {
        //             for (const config of this.GameplayEffect.SpecifiedSnapshotConfigs) {
        //                 switch (config.SnapshotTarget) {
        //                     case ESnapshotTarget.Source: {
        //                         if (!this.SnapshotSourceAttributes) {
        //                             this.SnapshotSourceAttributes = new Map();
        //                         }
        //                         const attribute = this.Source?.AttributeSetContainer.GetAttributeAttributeValue(config.AttributeSetName, config.AttributeShortName);
        //                         if (attribute) {
        //                             this.SnapshotSourceAttributes.set(config.AttributeName, attribute.CurrentValue);
        //                         } else {
        //                             console.error(`Snapshot Source Attribute "${config.AttributeName}" not found in AttributeSet "${config.AttributeSetName}"`);
        //                         }
        //                         break;
        //                     }
        //                     case ESnapshotTarget.Target: {
        //                         if (!this.SnapshotTargetAttributes) {
        //                             this.SnapshotTargetAttributes = new Map();
        //                         }
        //                         const attribute = this.Owner?.AttributeSetContainer.GetAttributeAttributeValue(config.AttributeSetName, config.AttributeShortName);
        //                         if (attribute) {
        //                             this.SnapshotTargetAttributes.set(config.AttributeName, attribute.CurrentValue);
        //                         } else {
        //                             console.error(`Snapshot Target Attribute ${config.AttributeName} not found in AttributeSet ${config.AttributeSetName}`);
        //                         }
        //                         break;
        //                     }
        //                     default:
        //                         throw new Error('Unsupported Snapshot Target');
        //                 }
        //             }
        //         }
        //         break;
        //     case GameplayEffectSnapshotPolicy.AllOfSource:
        //         this.SnapshotSourceAttributes = this.Source?.DataSnapshot() ?? new Map();
        //         break;
        //     case GameplayEffectSnapshotPolicy.AllOfTarget:
        //         this.SnapshotTargetAttributes = this.Owner?.DataSnapshot() ?? new Map();
        //         break;
        //     case GameplayEffectSnapshotPolicy.AllOfBoth:
        //         this.SnapshotSourceAttributes = this.Source?.DataSnapshot() ?? new Map();
        //         this.SnapshotTargetAttributes = this.Source === this.Owner ? this.SnapshotSourceAttributes : this.Owner?.DataSnapshot() ?? new Map();
        //         break;
        //     default:
        //         console.error(`Unsupported SnapshotPolicy: ${this.SnapshotPolicy}, GameplayEffect: ${this.GameplayEffect?.GameplayEffectName}`);
        //         break;
        // }
    }

    public RegisterValue(tag: GameplayTag, value: any): void {
        this._valueMapWithTag.set(tag, value);
    }

    public RegisterValueByName(name: string, value: any): void {
        this._valueMapWithName.set(name, value);
    }

    public UnregisterValue(tag: GameplayTag): boolean {
        return this._valueMapWithTag.delete(tag);
    }

    public UnregisterValueByName(name: string): boolean {
        return this._valueMapWithName.delete(name);
    }

    public GetMapValue(tag: GameplayTag | string): any | null {
        if (tag instanceof GameplayTag) {
            return this._valueMapWithTag.get(tag) || null;
        }
        return this._valueMapWithName.get(tag) || null;
    }

    public GetMapValueByName(name: string): any | null {
        return this._valueMapWithName.get(name) || null;
    }

    private TryActivateGrantedAbilities(): void {
        if (!this.GrantedAbilitiesSpecFromEffect) return;
        for (const grantedAbilitySpec of this.GrantedAbilitiesSpecFromEffect) {
            if (grantedAbilitySpec && grantedAbilitySpec.ActivationPolicy === GrantedAbilityActivationPolicy.SyncWithEffect) {
                this.Owner?.TryActivateAbility(grantedAbilitySpec.AbilityName);
            }
        }
    }

    private TryDeactivateGrantedAbilities(): void {
        if (!this.GrantedAbilitiesSpecFromEffect) return;
        for (const grantedAbilitySpec of this.GrantedAbilitiesSpecFromEffect) {
            if (grantedAbilitySpec && grantedAbilitySpec.DeactivationPolicy === GrantedAbilityDeactivationPolicy.SyncWithEffect) {
                this.Owner?.TryEndAbility(grantedAbilitySpec.AbilityName);
            }
        }
    }

    private TryRemoveGrantedAbilities(): void {
        if (!this.GrantedAbilitiesSpecFromEffect) return;
        for (const grantedAbilitySpec of this.GrantedAbilitiesSpecFromEffect) {
            if (grantedAbilitySpec && grantedAbilitySpec.RemovePolicy === GrantedAbilityRemovePolicy.SyncWithEffect) {
                this.Owner?.TryCancelAbility(grantedAbilitySpec.AbilityName);
                this.Owner?.RemoveAbility(grantedAbilitySpec.AbilityName);
            }
        }
    }

    private ReleaseCueDurationalSpecs(): void {
        if (this._cueDurationalSpecs != null) {
            ObjectPool.Instance.Recycle(this._cueDurationalSpecs);
            this._cueDurationalSpecs = [];
        }
    }

    public RefreshStack(stackCount?: number): boolean {
        if (stackCount == undefined) {
            const oldStackCount = this.StackCount;
            this.RefreshStack(this.StackCount + 1);
            this.OnStackCountChange(oldStackCount, this.StackCount);
            return oldStackCount !== this.StackCount;
        }
        if (stackCount <= this.Stacking.LimitCount) {
            this.StackCount = Math.max(1, stackCount);
            if (this.Stacking.DurationRefreshPolicy === DurationRefreshPolicy.RefreshOnSuccessfulApplication) {
                this.RefreshDuration();
            }
            if (this.Stacking.PeriodResetPolicy === PeriodResetPolicy.ResetOnSuccessfulApplication) {
                this.PeriodTicker.Value?.ResetPeriod();
            }
        } else {
            for (const overflowEffect of this.Stacking.OverflowEffects) {
                this.Owner?.ApplyGameplayEffectToSelf(GEffectLib.GameplayEffectMap[overflowEffect].SharedInstance);
            }
            if (this.Stacking.DurationRefreshPolicy === DurationRefreshPolicy.RefreshOnSuccessfulApplication) {
                if (this.Stacking.DenyOverflowApplication) {
                    if (this.Stacking.ClearStackOnOverflow) {
                        this.RemoveSelf();
                    }
                } else {
                    this.RefreshDuration();
                }
            }
        }
        return false;
    }
    public RefreshDuration(): void {
        this.RemainingTime = this.Duration;
        // this.ActivationTime = Date.now() / 1000;
    }

    private OnStackCountChange(oldStackCount: number, newStackCount: number): void {
        this.OnStackChanged?.(oldStackCount, newStackCount);
    }

    public RegisterOnStackCountChanged(callback: (oldCount: number, newCount: number) => void): void {
        this.OnStackChanged = callback;
    }

    public UnregisterOnStackCountChanged(callback: (oldCount: number, newCount: number) => void): void {
        if (this.OnStackChanged === callback) {
            this.OnStackChanged = null;
        }
    }
}

export default GameplayEffectSpec;