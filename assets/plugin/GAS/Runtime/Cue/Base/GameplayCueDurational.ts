// GameplayCueDurational.ts

import AbilitySpec from "../../Ability/AbilitySpec";
import GameplayEffectSpec from "../../Effects/GameplayEffectSpec";
import { GameplayCueT } from "./GameplayCue";
import GameplayCueParameters from "./GameplayCueParameters";
import GameplayCueSpec from "./GameplayCueSpec";

export abstract class GameplayCueDurational extends GameplayCueT<GameplayCueDurationalSpec> {
    public ApplyFrom(spec: GameplayEffectSpec | AbilitySpec, ...customArguments: any[]): GameplayCueDurationalSpec | null {
        if (spec instanceof GameplayEffectSpec) {
            if (!spec.Owner || !this.Triggerable(spec.Owner)) return null;
            const durationalCue = this.CreateSpec(new GameplayCueParameters({
                sourceGameplayEffectSpec: spec
            }));
            return durationalCue;
        } else {
            if (!this.Triggerable(spec.Owner)) return null;
            const durationalCue = this.CreateSpec(new GameplayCueParameters({
                sourceAbilitySpec: spec,
                customArguments: customArguments
            }));
            return durationalCue;
        }
    }
}

export abstract class GameplayCueDurationalSpec extends GameplayCueSpec {
    protected constructor(cue: GameplayCueDurational, parameters: GameplayCueParameters) {
        super(cue, parameters);
    }

    public abstract OnAdd(): void;
    public abstract OnRemove(): void;
    public abstract OnGameplayEffectActivate(): void;
    public abstract OnGameplayEffectDeactivate(): void;
    public abstract OnTick(dt: number): void;
}

export abstract class GameplayCueDurationalSpecT<T extends GameplayCueDurational> extends GameplayCueDurationalSpec {
    public readonly cue: T;

    protected constructor(cue: T, parameters: GameplayCueParameters) {
        super(cue, parameters);
        this.cue = cue;
    }
}



export default GameplayCueDurational;