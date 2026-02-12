// GameplayCueInstant.ts

import AbilitySpec from "../../Ability/AbilitySpec";
import GameplayEffectSpec from "../../Effects/GameplayEffectSpec";
import { GameplayCueT } from "./GameplayCue";
import GameplayCueParameters from "./GameplayCueParameters";
import GameplayCueSpec from "./GameplayCueSpec";

export abstract class GameplayCueInstant extends GameplayCueT<GameplayCueInstantSpec> {
    public ApplyFrom(spec: GameplayEffectSpec | AbilitySpec, ...customArguments: any[]): void {
        if (spec instanceof GameplayEffectSpec) {
            if (spec.Owner && this.Triggerable(spec.Owner)) {
                const instantCue = this.CreateSpec(new GameplayCueParameters({
                    sourceGameplayEffectSpec: spec,
                }));
                instantCue?.Trigger();
            }
            return;
        }
        if (this.Triggerable(spec.Owner)) {
            const instantCue = this.CreateSpec(new GameplayCueParameters({
                sourceAbilitySpec: spec,
                customArguments: customArguments,
            }));
            instantCue?.Trigger();
        }
    }
}

export abstract class GameplayCueInstantSpec extends GameplayCueSpec {
    protected constructor(cue: GameplayCueInstant, parameters: GameplayCueParameters) {
        super(cue, parameters);
    }

    public abstract Trigger(): void;
}

export abstract class GameplayCueInstantSpecT<T extends GameplayCueInstant> extends GameplayCueInstantSpec {
    public readonly cue: T;

    protected constructor(cue: T, parameters: GameplayCueParameters) {
        super(cue, parameters);
        this.cue = cue;
    }
}

export default GameplayCueInstant;