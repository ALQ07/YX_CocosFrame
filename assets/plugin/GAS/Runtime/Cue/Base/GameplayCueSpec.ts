// GameplayCueSpec.ts

import { IPool } from "../../../General/Util/Pool/ObjectPool";
import AbilitySystemComponent from "../../Component/AbilitySystemComponent";
import { GameplayCue } from "./GameplayCue";
import GameplayCueParameters from "./GameplayCueParameters";


export abstract class GameplayCueSpec implements IPool {
    protected readonly cue: GameplayCue;
    protected readonly Parameters: GameplayCueParameters;
    public Owner: AbilitySystemComponent | null;

    constructor(cue: GameplayCue, cueParameters: GameplayCueParameters) {
        this.cue = cue;
        this.Parameters = cueParameters;
        if (this.Parameters.sourceGameplayEffectSpec) {
            this.Owner = this.Parameters.sourceGameplayEffectSpec.Owner;
        } else if (this.Parameters.sourceAbilitySpec) {
            this.Owner = this.Parameters.sourceAbilitySpec.Owner;
        } else {
            this.Owner = null;
        }
    }
    isFromPool: boolean;

    public Triggerable(): boolean {
        return !!this.Owner && this.cue.Triggerable(this.Owner);
    }
}

export default GameplayCueSpec;