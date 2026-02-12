// IGameplayEffectData.ts

import GameplayCueDurational from "../Cue/Base/GameplayCueDurational";
import GameplayCueInstant from "../Cue/Base/GameplayCueInstant";
import GameplayTag from "../Tags/GameplayTag";
import ExecutionCalculation from "./Execution/ExecutionCalculation";
import { EffectsDurationPolicy, GameplayEffectSnapshotPolicy } from "./GameplayEffect";
import GameplayEffectSpecifiedSnapshotConfig from "./GameplayEffectSpecifiedSnapshotConfig";
import GameplayEffectStacking from "./GameplayEffectStacking";
import { GrantedAbilityConfig } from "./GrantedAbilityFromEffect";
import GameplayEffectModifier from "./Modifier/GameplayEffectModifier";

export interface IGameplayEffectData {
    GetDisplayName(): string;
    GetDescription(): string;
    GetGEProb(): number[];
    GetDurationPolicy(): EffectsDurationPolicy;
    GetDuration(): number;
    GetPeriod(): number;
    GetSnapshotPolicy(): GameplayEffectSnapshotPolicy;
    GetSpecifiedSnapshotConfigs(): GameplayEffectSpecifiedSnapshotConfig[];

    /**
     * Must be an Instant type GameplayEffect
     */
    GetPeriodExecution(): number;
    GetPeriodImmediately(): boolean;

    GetAssetTags(): GameplayTag[];
    GetGrantedTags(): GameplayTag[];
    GetRemoveGameplayEffectsWithTags(): GameplayTag[];
    GetApplicationRequiredTags(): GameplayTag[];
    GetApplicationImmunityTags(): GameplayTag[];
    GetOngoingRequiredTags(): GameplayTag[];

    // Cues
    GetCueOnExecute(): GameplayCueInstant[];
    GetCueOnRemove(): GameplayCueInstant[];
    GetCueOnAdd(): GameplayCueInstant[];
    GetCueOnActivate(): GameplayCueInstant[];
    GetCueOnDeactivate(): GameplayCueInstant[];
    GetCueDurational(): GameplayCueDurational[];

    // Modifiers
    GetModifiers(): GameplayEffectModifier[];
    GetExecutions(): ExecutionCalculation[];

    // Granted Ability
    GetGrantedAbilities(): GrantedAbilityConfig[];

    // Stacking
    GetStacking(): GameplayEffectStacking;
}

export default IGameplayEffectData;