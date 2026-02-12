// GameplayCue.ts

import AbilitySystemComponent from "../Component/AbilitySystemComponent";
import GameplayCueParameters from "../Cue/Base/GameplayCueParameters";
import GameplayCueSpec from "../Cue/Base/GameplayCueSpec";
import GameplayTag from "../Tags/GameplayTag";
import GameplayTagSet from "../Tags/GameplayTagSet";
import { ScriptableObject } from "../Utils";


export abstract class GameplayCue extends ScriptableObject {
    protected static readonly WIDTH_LABEL: number = 70;

    public description: string;

    // Tags
    public requiredTags: GameplayTag[] = [];
    public immunityTags: GameplayTag[] = [];

    public triggerable(owner: AbilitySystemComponent): boolean {
        if (!owner) return false;

        // Must have all RequiredTags to trigger
        if (!owner.HasAllTags(new GameplayTagSet(this.requiredTags))) {
            return false;
        }

        // Must not have any ImmunityTags to trigger
        if (owner.HasAnyTags(new GameplayTagSet(this.immunityTags))) {
            return false;
        }

        return true;
    }
}

export abstract class GameplayCueWithSpec<T extends GameplayCueSpec> extends GameplayCue {
    public abstract createSpec(parameters: GameplayCueParameters): T;
}

export default GameplayCue;