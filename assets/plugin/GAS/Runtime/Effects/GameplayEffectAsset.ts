// GameplayEffectAsset.ts


import GameplayCueDurational from "../Cue/Base/GameplayCueDurational";
import GameplayCueInstant from "../Cue/Base/GameplayCueInstant";
import GameplayTag from "../Tags/GameplayTag";
import { ScriptableObject } from "../Utils";
import { ExecutionCalculation } from "./Execution/ExecutionCalculation";
import GameplayEffect, { EffectsDurationPolicy, GameplayEffectSnapshotPolicy } from "./GameplayEffect";
import GameplayEffectSpecifiedSnapshotConfig from "./GameplayEffectSpecifiedSnapshotConfig";
import GameplayEffectStackingConfig from "./GameplayEffectStacking";
import { GrantedAbilityConfig } from "./GrantedAbilityFromEffect";
import IGameplayEffectData from "./IGameplayEffectData";
import GameplayEffectModifier, { GEOperation } from "./Modifier/GameplayEffectModifier";

export class GameplayEffectAsset extends ScriptableObject implements IGameplayEffectData {
    private static readonly GRP_BASE = "Base";
    private static readonly GRP_BASE_H = "Base/H";
    private static readonly GRP_BASE_H_LEFT = "Base/H/Left";
    private static readonly GRP_BASE_H_RIGHT = "Base/H/Right";

    private static readonly WIDTH_LABEL = 70;

    public Name: string;
    public Description: string; // Base Info
    public GEProb: number[];

    // Policy
    public DurationPolicy: EffectsDurationPolicy = EffectsDurationPolicy.Instant;
    public Duration: number; // Duration
    public Period: number; // Period
    public PeriodExecution: number; // Period Execution
    public PeriodImmediately: number;// Period Immediately

    // Stack
    public Stacking: GameplayEffectStackingConfig; // Stacking

    // Granted Abilities
    public GrantedAbilities: GrantedAbilityConfig[]; // Granted Abilities

    // Modifiers
    public Modifiers: GameplayEffectModifier[]; // Modifiers
    public Executions: ExecutionCalculation[]; // Executions

    // Tags
    public AssetTags: GameplayTag[]; // Asset Tags
    public GrantedTags: GameplayTag[]; // Granted Tags
    public ApplicationRequiredTags: GameplayTag[]; // Application Required Tags
    public OngoingRequiredTags: GameplayTag[]; // Ongoing Required Tags
    public RemoveGameplayEffectsWithTags: GameplayTag[]; // Remove Gameplay Effects With Tags
    public ApplicationImmunityTags: GameplayTag[]; // Application Immunity Tags

    // Cues
    public CueOnExecute: GameplayCueInstant[]; // Cue On Execute
    public CueDurational: GameplayCueDurational[]; // Cue Durational
    public CueOnAdd: GameplayCueInstant[]; // Cue On Add
    public CueOnRemove: GameplayCueInstant[]; // Cue On Remove
    public CueOnActivate: GameplayCueInstant[]; // Cue On Activate
    public CueOnDeactivate: GameplayCueInstant[]; // Cue On Deactivate

    // Snapshot
    public SnapshotPolicy: GameplayEffectSnapshotPolicy = GameplayEffectSnapshotPolicy.Specified;
    public SpecifiedSnapshotConfigs: GameplayEffectSpecifiedSnapshotConfig[]; // Specified Snapshot Configs

    // Shared Instance
    private _sharedInstance: GameplayEffect | null = null;

    public get SharedInstance(): GameplayEffect {
        // Logic for shared instance creation
        if (this._sharedInstance == null) {
            this._sharedInstance = new GameplayEffect(this as IGameplayEffectData);
        }
        return this._sharedInstance;
    }

    constructor(data: { Name: string; Description: string; GEProb: number[]; DurationPolicy: EffectsDurationPolicy; Duration: number; Period: number; PeriodExecution: number; PeriodImmediately: number; Stacking: GameplayEffectStackingConfig; GrantedAbilities: GrantedAbilityConfig[]; Modifiers: GameplayEffectModifier[]; Executions: ExecutionCalculation[]; AssetTags: GameplayTag[]; GrantedTags: GameplayTag[]; ApplicationRequiredTags: GameplayTag[]; OngoingRequiredTags: GameplayTag[]; RemoveGameplayEffectsWithTags: GameplayTag[]; ApplicationImmunityTags: GameplayTag[]; CueOnExecute: GameplayCueInstant[]; CueDurational: GameplayCueDurational[]; CueOnAdd: GameplayCueInstant[]; CueOnRemove: GameplayCueInstant[]; CueOnActivate: GameplayCueInstant[]; CueOnDeactivate: GameplayCueInstant[]; SpecifiedSnapshotConfigs: GameplayEffectSpecifiedSnapshotConfig[]; SnapshotPolicy: GameplayEffectSnapshotPolicy; }) {
        super();
        this.Name = data.Name;
        this.Description = data.Description;
        this.GEProb = data.GEProb;
        this.DurationPolicy = data.DurationPolicy;
        this.Duration = data.Duration;
        this.Period = data.Period;
        this.PeriodExecution = data.PeriodExecution;
        this.PeriodImmediately = data.PeriodImmediately;
        this.Stacking = data.Stacking;
        this.GrantedAbilities = data.GrantedAbilities;
        this.Modifiers = data.Modifiers;
        this.Executions = data.Executions;
        this.AssetTags = data.AssetTags;
        this.GrantedTags = data.GrantedTags;
        this.ApplicationRequiredTags = data.ApplicationRequiredTags;
        this.OngoingRequiredTags = data.OngoingRequiredTags;
        this.RemoveGameplayEffectsWithTags = data.RemoveGameplayEffectsWithTags;
        this.ApplicationImmunityTags = data.ApplicationImmunityTags;
        this.CueOnExecute = data.CueOnExecute;
        this.CueDurational = data.CueDurational;
        this.CueOnAdd = data.CueOnAdd;
        this.CueOnRemove = data.CueOnRemove;
        this.CueOnActivate = data.CueOnActivate;
        this.CueOnDeactivate = data.CueOnDeactivate;
        this.SpecifiedSnapshotConfigs = data.SpecifiedSnapshotConfigs;
        this.SnapshotPolicy = data.SnapshotPolicy;
    }
    GetPeriodImmediately(): boolean {
        return !!this.PeriodImmediately;
    }
    GetGEProb(): number[] {
        return this.GEProb;
    }

    // IGameplayEffectData implementation
    public GetDisplayName(): string {
        return this.Name;
    }

    public GetDescription(): string {
        return this.Description;
    }

    public GetDurationPolicy(): EffectsDurationPolicy {
        return this.DurationPolicy;
    }

    public GetDuration(): number {
        return this.Duration;
    }

    public GetPeriod(): number {
        return this.Period;
    }

    public GetPeriodExecution(): number {
        return this.PeriodExecution;
    }

    public GetSnapshotPolicy(): GameplayEffectSnapshotPolicy {
        return this.SnapshotPolicy;
    }

    public GetSpecifiedSnapshotConfigs(): GameplayEffectSpecifiedSnapshotConfig[] {
        return this.SpecifiedSnapshotConfigs;
    }

    public GetAssetTags(): GameplayTag[] {
        return this.AssetTags;
    }

    public GetGrantedTags(): GameplayTag[] {
        return this.GrantedTags;
    }

    public GetApplicationRequiredTags(): GameplayTag[] {
        return this.ApplicationRequiredTags;
    }

    public GetOngoingRequiredTags(): GameplayTag[] {
        return this.OngoingRequiredTags;
    }

    public GetRemoveGameplayEffectsWithTags(): GameplayTag[] {
        return this.RemoveGameplayEffectsWithTags;
    }

    public GetApplicationImmunityTags(): GameplayTag[] {
        return this.ApplicationImmunityTags;
    }

    public GetCueOnExecute(): GameplayCueInstant[] {
        return this.CueOnExecute;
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

    public GetCueDurational(): GameplayCueDurational[] {
        return this.CueDurational;
    }

    public GetModifiers(): GameplayEffectModifier[] {
        return this.Modifiers;
    }

    public GetExecutions(): ExecutionCalculation[] {
        return this.Executions;
    }

    public GetGrantedAbilities(): GrantedAbilityConfig[] {
        return this.GrantedAbilities;
    }

    public GetStacking(): GameplayEffectStackingConfig {
        return this.Stacking;
    }
}

export default GameplayEffectAsset;