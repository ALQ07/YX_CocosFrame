// GameplayCue.ts

import AbilitySystemComponent from "../../Component/AbilitySystemComponent";
import GameplayTag from "../../Tags/GameplayTag";
import GameplayTagSet from "../../Tags/GameplayTagSet";
import { ScriptableObject } from "../../Utils";
import GameplayCueParameters from "./GameplayCueParameters";
import GameplayCueSpec from "./GameplayCueSpec";


export abstract class GameplayCue extends ScriptableObject {
    protected static readonly WIDTH_LABEL: number = 70;

    // Tags
    public RequiredTags: GameplayTag[];
    public ImmunityTags: GameplayTag[];
    public CustomParams: any[];

    constructor(RequiredTags: GameplayTag[], ImmunityTags: GameplayTag[], CustomParams?: any[]) {
        super();
        this.RequiredTags = RequiredTags;
        this.ImmunityTags = ImmunityTags;
        this.CustomParams = CustomParams || [];
    }

    public Triggerable(owner: AbilitySystemComponent): boolean {
        if (owner == null) return false;

        // 持有【所有】RequiredTags才可触发
        if (!owner.HasAllTags(new GameplayTagSet(this.RequiredTags))) {
            return false;
        }

        // 持有【任意】ImmunityTags不可触发
        if (owner.HasAnyTags(new GameplayTagSet(this.ImmunityTags))) {
            return false;
        }

        return true;
    }
}

export abstract class GameplayCueT<T extends GameplayCueSpec> extends GameplayCue {
    // constructor() {
    //     super();
    // }
    public abstract CreateSpec(parameters: GameplayCueParameters): T;
}
