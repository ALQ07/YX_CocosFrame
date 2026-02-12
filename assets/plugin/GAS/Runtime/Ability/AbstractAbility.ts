// AbstractAbility.ts

import { GEffectLib } from "../../GASGen/GEffectLib";
import AbilitySystemComponent from "../Component/AbilitySystemComponent";
import GameplayEffect, { EffectsDurationPolicy } from "../Effects/GameplayEffect";
import { AbilityAsset } from "./AbilityAsset";
import AbilitySpec from "./AbilitySpec";
import AbilityTagContainer from "./AbilityTagContainer";

export abstract class AbstractAbility {
    public readonly Name: string;
    public readonly DataReference: AbilityAsset;

    public Tag: AbilityTagContainer; // Assuming AbilityTagContainer is defined elsewhere
    public Cooldown: GameplayEffect | null; // Assuming GameplayEffect is defined elsewhere
    public CooldownTime: number;
    public Cost: GameplayEffect | null; // Assuming GameplayEffect is defined elsewhere
    public CumsomParams: number[][];

    constructor(abilityAsset: AbilityAsset) {
        this.DataReference = abilityAsset;
        this.Name = this.DataReference.UniqueName;
        this.Tag = new AbilityTagContainer(
            this.DataReference.AssetTags,
            this.DataReference.CancelAbilityTags,
            this.DataReference.BlockAbilityTags,
            this.DataReference.ActivationOwnedTags,
            this.DataReference.ActivationRequiredTags,
            this.DataReference.ActivationBlockedTags
        );
        this.Cooldown = this.DataReference.Cooldown ? GEffectLib.GameplayEffectMap[this.DataReference.Cooldown].SharedInstance : null;
        this.Cost = this.DataReference.Cost ? GEffectLib.GameplayEffectMap[this.DataReference.Cost].SharedInstance : null;
        this.CooldownTime = this.DataReference.CooldownTime;
        this.CumsomParams = this.DataReference.CumsomParams;
    }

    public abstract CreateSpec(owner: AbilitySystemComponent): AbilitySpec;

    public SetCooldown(cooldown: GameplayEffect): void {
        if (cooldown.DurationPolicy === EffectsDurationPolicy.Duration) {
            this.Cooldown = cooldown;
        } else {
            console.error("[EX] Cooldown must be duration policy!");
        }
    }

    public SetCost(cost: GameplayEffect): void {
        if (cost.DurationPolicy === EffectsDurationPolicy.Instant) {
            this.Cost = cost;
        } else {
            console.error("[EX] Cost must be instant policy!");
        }
    }
}

export abstract class AbstractAbilityT<T extends AbilityAsset> extends AbstractAbility {
    public get AbilityAsset(): T {
        return this.DataReference as T;
    }

    // protected constructor(abilityAsset: T) {
    //     super(abilityAsset);
    // }
}

export default AbstractAbility;