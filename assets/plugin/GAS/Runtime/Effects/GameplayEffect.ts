// GameplayEffect.ts
import { GEffectLib } from "../../GASGen/GEffectLib";
import { ObjectPool } from "../../General/Util/Pool/ObjectPool";
import AbilitySystemComponent from "../Component/AbilitySystemComponent";
import EntityRef, { IEntity } from "../Core/EntityRef";
import GameplayCueDurational from "../Cue/Base/GameplayCueDurational";
import GameplayCueInstant from "../Cue/Base/GameplayCueInstant";
import GameplayEffectSpec from "./GameplayEffectSpec";
import GameplayEffectSpecifiedSnapshotConfig from "./GameplayEffectSpecifiedSnapshotConfig";
import GameplayEffectStacking, { StackingType } from "./GameplayEffectStacking";
import GameplayEffectTagContainer from "./GameplayEffectTagContainer";
import GrantedAbilityFromEffect from "./GrantedAbilityFromEffect";
import IGameplayEffectData from "./IGameplayEffectData";
import GameplayEffectModifier from "./Modifier/GameplayEffectModifier";

export enum EffectsDurationPolicy {
    Instant = 1,   // 瞬时(Instant)
    Infinite,      // 永久(Infinite)
    Duration       // 限时(Duration)
}

export enum GameplayEffectSnapshotPolicy {
    Specified = 0, // 配置指定
    AllOfSource = 1, // 施法者全部
    AllOfTarget = 2, // 持有者全部
    AllOfBoth = 3, // 我全都要
}

export class GameplayEffect implements IEntity {
    public readonly InstanceId: number;
    public readonly GameplayEffectName: string;
    public readonly Description: string;
    public readonly GEProb: number[];
    public readonly DurationPolicy: EffectsDurationPolicy;
    public readonly Duration: number; // -1 represents infinite duration
    public readonly Period: number;
    public readonly PeriodExecution: GameplayEffect | null;
    public readonly PeriodImmediately: boolean;
    public readonly TagContainer: GameplayEffectTagContainer;

    // Snapshot
    public readonly SnapshotPolicy: GameplayEffectSnapshotPolicy;
    public readonly SpecifiedSnapshotConfigs: GameplayEffectSpecifiedSnapshotConfig[];

    // Cues
    public readonly CueOnExecute: GameplayCueInstant[];
    public readonly CueOnRemove: GameplayCueInstant[];
    public readonly CueOnAdd: GameplayCueInstant[];
    public readonly CueOnActivate: GameplayCueInstant[];
    public readonly CueOnDeactivate: GameplayCueInstant[];
    public readonly CueDurational: GameplayCueDurational[];

    // Modifiers
    public readonly Modifiers: GameplayEffectModifier[];
    public readonly Executions: any[]; // TODO: this should be a list of execution calculations

    // Granted Ability
    public readonly GrantedAbilities: any[]; // Replace with actual type

    // Stacking
    public readonly Stacking: GameplayEffectStacking;

    // TODO: Expiration Effects 
    public readonly PrematureExpirationEffect: GameplayEffect[];
    public readonly RoutineExpirationEffectClasses: GameplayEffect[];

    constructor(data: IGameplayEffectData) {
        if (!data) {
            throw new Error("GE data can't be null!");
        }

        this.GameplayEffectName = data.GetDisplayName();
        this.Description = data.GetDescription();
        this.GEProb = data.GetGEProb();
        this.DurationPolicy = data.GetDurationPolicy();
        this.Duration = data.GetDuration();
        this.Period = data.GetPeriod();
        this.PeriodImmediately = data.GetPeriodImmediately();
        this.SnapshotPolicy = data.GetSnapshotPolicy();
        this.SpecifiedSnapshotConfigs = data.GetSpecifiedSnapshotConfigs();
        this.TagContainer = new GameplayEffectTagContainer(data);
        const periodExecutionGe = data.GetPeriodExecution();
        this.PeriodExecution = periodExecutionGe ? GEffectLib.GameplayEffectMap[periodExecutionGe].SharedInstance : null;
        this.CueOnExecute = data.GetCueOnExecute();
        this.CueOnRemove = data.GetCueOnRemove();
        this.CueOnAdd = data.GetCueOnAdd();
        this.CueOnActivate = data.GetCueOnActivate();
        this.CueOnDeactivate = data.GetCueOnDeactivate();
        this.CueDurational = data.GetCueDurational();
        this.Modifiers = data.GetModifiers();
        this.Executions = data.GetExecutions();
        this.GrantedAbilities = this.GetGrantedAbilities(data.GetGrantedAbilities());
        this.Stacking = data.GetStacking();
    }

    public CreateSpec(creator?: AbilitySystemComponent | Object, owner?: AbilitySystemComponent, level: number = 1, userData: any = null): EntityRef<GameplayEffectSpec> {
        if (creator && creator instanceof AbilitySystemComponent && owner) {
            const spec = ObjectPool.Instance.Fetch<GameplayEffectSpec>(GameplayEffectSpec, false);
            spec.Awake(this, userData);
            spec.Init(creator, owner, level);
            return EntityRef.FromEntity(spec);
        }
        var spec: GameplayEffectSpec = ObjectPool.Instance.Fetch(GameplayEffectSpec, false);
        spec.Awake(this, userData);
        return EntityRef.FromEntity(spec);
    }

    public Release(): void {
        // Implement release logic if necessary
    }

    private GetGrantedAbilities(grantedAbilities: any[]): any[] { // Replace with actual type
        if (grantedAbilities.length === 0) {
            return [];
        }

        const grantedAbilityFromEffects: any[] = []; // Replace with actual type
        for (const grantedAbilityConfig of grantedAbilities) {
            if (grantedAbilityConfig.AbilityAsset) {
                grantedAbilityFromEffects.push(new GrantedAbilityFromEffect(grantedAbilityConfig));
            }
        }

        return grantedAbilityFromEffects;
    }

    public CanApplyTo(target: AbilitySystemComponent): boolean {
        return target.HasAllTags(this.TagContainer.ApplicationRequiredTags);
    }

    public CanRunning(target: AbilitySystemComponent): boolean {
        return target.HasAllTags(this.TagContainer.OngoingRequiredTags);
    }

    public IsImmune(target: AbilitySystemComponent): boolean {
        return target.HasAnyTags(this.TagContainer.ApplicationImmunityTags);
    }

    public StackEqual(effect: GameplayEffect): boolean {
        if (this.Stacking.StackingType === StackingType.None) return false;
        if (effect.Stacking.StackingType === StackingType.None) return false;
        if (!this.Stacking.StackingCodeName) return false;
        if (!effect.Stacking.StackingCodeName) return false;

        return this.Stacking.StackingHashCode === effect.Stacking.StackingHashCode;
    }
}

export default GameplayEffect;