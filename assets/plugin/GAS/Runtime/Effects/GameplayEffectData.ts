// GameplayEffectData.ts

import GameplayCueInstant from "../Cue/Base/GameplayCueInstant";
import GameplayTag from "../Tags/GameplayTag";
import ExecutionCalculation from "./Execution/ExecutionCalculation";
import { GameplayEffectSnapshotPolicy, EffectsDurationPolicy } from "./GameplayEffect";
import GameplayEffectSpecifiedSnapshotConfig from "./GameplayEffectSpecifiedSnapshotConfig";
import GameplayEffectStacking from "./GameplayEffectStacking";
import { GrantedAbilityConfig } from "./GrantedAbilityFromEffect";
import IGameplayEffectData from "./IGameplayEffectData";
import GameplayEffectModifier from "./Modifier/GameplayEffectModifier";


export class InstantGameplayEffectData {
    private readonly name: string;

    public SnapshotPolicy: GameplayEffectSnapshotPolicy = GameplayEffectSnapshotPolicy.Specified;
    public ApplicationRequiredTags: GameplayTag[] = [];
    public ApplicationImmunityTags: GameplayTag[] = [];
    public RemoveGameplayEffectsWithTags: GameplayTag[] = [];
    public CueOnExecute: GameplayCueInstant[] = [];
    public Modifiers: GameplayEffectModifier[] = [];
    public SpecifiedSnapshotConfigs: GameplayEffectSpecifiedSnapshotConfig[] = [];

    constructor(name: string) {
        this.name = name;
    }

    public GetDisplayName(): string {
        return this.name;
    }

    public GetDurationPolicy(): EffectsDurationPolicy {
        return EffectsDurationPolicy.Instant;
    }

    public GetDuration(): number {
        return -1;
    }

    public GetPeriod(): number {
        return 0;
    }

    public GetPeriodExecution(): null | IGameplayEffectData {
        return null;
    }

    public GetSnapshotPolicy(): GameplayEffectSnapshotPolicy {
        return this.SnapshotPolicy;
    }

    public GetSpecifiedSnapshotConfigs(): GameplayEffectSpecifiedSnapshotConfig[] {
        return this.SpecifiedSnapshotConfigs;
    }

    public GetAssetTags(): GameplayTag[] {
        return [];
    }

    public GetGrantedTags(): GameplayTag[] {
        return [];
    }

    public GetRemoveGameplayEffectsWithTags(): GameplayTag[] {
        return this.RemoveGameplayEffectsWithTags;
    }

    public GetApplicationRequiredTags(): GameplayTag[] {
        return this.ApplicationRequiredTags;
    }

    public GetApplicationImmunityTags(): GameplayTag[] {
        return this.ApplicationImmunityTags;
    }

    public GetOngoingRequiredTags(): GameplayTag[] {
        return [];
    }

    public GetCueOnExecute(): GameplayCueInstant[] {
        return this.CueOnExecute;
    }

    public GetCueOnRemove(): GameplayCueInstant[] {
        return [];
    }

    public GetCueOnAdd(): GameplayCueInstant[] {
        return [];
    }

    public GetCueOnActivate(): GameplayCueInstant[] {
        return [];
    }

    public GetCueOnDeactivate(): GameplayCueInstant[] {
        return [];
    }

    public GetCueDurational(): GameplayCueInstant[] {
        return [];
    }

    public GetModifiers(): GameplayEffectModifier[] {
        return this.Modifiers;
    }

    public GetExecutions(): ExecutionCalculation[] {
        return [];
    }

    public GetGrantedAbilities(): GrantedAbilityConfig[] {
        return [];
    }

    public GetStacking(): GameplayEffectStacking {
        return GameplayEffectStacking.None;
    }
}

export class InfiniteGameplayEffectData extends InstantGameplayEffectData {
    public Period: number;
    public PeriodExecution: null | IGameplayEffectData = null;
    public AssetTags: GameplayTag[] = [];
    public GrantedTags: GameplayTag[] = [];
    public OngoingRequiredTags: GameplayTag[] = [];
    public CueOnRemove: GameplayCueInstant[] = [];
    public CueOnAdd: GameplayCueInstant[] = [];
    public CueOnActivate: GameplayCueInstant[] = [];
    public CueOnDeactivate: GameplayCueInstant[] = [];
    public CueDurational: GameplayCueInstant[] = [];
    public Executions: ExecutionCalculation[] = [];
    public GrantedAbilities: GrantedAbilityConfig[] = [];
    public Stacking: GameplayEffectStacking = GameplayEffectStacking.None;

    constructor(name: string, period: number) {
        super(name);
        this.Period = period;
    }

    public GetDurationPolicy(): EffectsDurationPolicy {
        return EffectsDurationPolicy.Infinite;
    }

    public GetPeriod(): number {
        return this.Period;
    }

    public GetPeriodExecution(): null | IGameplayEffectData {
        return this.PeriodExecution;
    }

    public GetAssetTags(): GameplayTag[] {
        return this.AssetTags;
    }

    public GetGrantedTags(): GameplayTag[] {
        return this.GrantedTags;
    }

    public GetOngoingRequiredTags(): GameplayTag[] {
        return this.OngoingRequiredTags;
    }

    public GetCueOnRemove(): GameplayCueInstant[] {
        return this.CueOnRemove;
    }

    public GetCueOnAdd(): GameplayCueInstant[] {
        return this.CueOnAdd;
    }

    public GetCueOnActivate(): GameplayCueInstant[] {
        return this.CueOnActivate;
    }

    public GetCueOnDeactivate(): GameplayCueInstant[] {
        return this.CueOnDeactivate;
    }

    public GetCueDurational(): GameplayCueInstant[] {
        return this.CueDurational;
    }

    public GetExecutions(): ExecutionCalculation[] {
        return this.Executions;
    }

    public GetGrantedAbilities(): GrantedAbilityConfig[] {
        return this.GrantedAbilities;
    }

    public GetStacking(): GameplayEffectStacking {
        return this.Stacking;
    }
}

export class DurationalGameplayEffectData extends InfiniteGameplayEffectData {
    public duration: number;

    constructor(name: string, period: number, duration: number) {
        super(name, period);
        this.duration = duration;
    }

    public GetDurationPolicy(): EffectsDurationPolicy {
        return EffectsDurationPolicy.Duration;
    }

    public GetDuration(): number {
        return this.duration;
    }
}

export default InstantGameplayEffectData;