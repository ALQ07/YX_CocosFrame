// GameplayCueParameters.ts

import AbilitySpec from "../../Ability/AbilitySpec";
import GameplayEffectSpec from "../../Effects/GameplayEffectSpec";

export class GameplayCueParameters {
    public sourceGameplayEffectSpec: GameplayEffectSpec | null = null;
    public sourceAbilitySpec: AbilitySpec | null = null;
    public customArguments: any[] = [];

    constructor(init?: Partial<GameplayCueParameters>) {
        Object.assign(this, init);
    }
}

export default GameplayCueParameters;