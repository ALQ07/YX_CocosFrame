// AbilityContainer.ts

import { ObjectPool } from "../../General/Util/Pool/ObjectPool";
import AbilitySystemComponent from "../Component/AbilitySystemComponent";
import GameplayEffectSpec from "../Effects/GameplayEffectSpec";
import GameplayTagSet from "../Tags/GameplayTagSet";
import AbilitySpec from "./AbilitySpec";
import AbstractAbility from "./AbstractAbility";

export class AbilityContainer {
    private readonly owner: AbilitySystemComponent;
    private readonly abilities: Map<string, AbilitySpec>;

    constructor(owner: AbilitySystemComponent) {
        this.owner = owner;
        this.abilities = new Map<string, AbilitySpec>();
    }

    public Tick(dt: number): void {
        const abilitySpecs = ObjectPool.Instance.Fetch(Array<AbilitySpec>, false)
        // const abilitySpecs = ObjectPool.Instance.Fetch<AbilitySpec[]>(new Function()(AbilitySpec)) || [];
        abilitySpecs.push(...Array.from(this.abilities.values()));

        for (const abilitySpec of abilitySpecs) {
            abilitySpec.Tick(dt);
        }

        abilitySpecs.length = 0; // Clear array
        ObjectPool.Instance.Recycle(abilitySpecs);
    }

    public GrantAbility(ability: AbstractAbility): void {
        if (this.abilities.has(ability.Name)) return;
        const abilitySpec = ability.CreateSpec(this.owner);
        this.abilities.set(ability.Name, abilitySpec);
        abilitySpec.TryActivateAbility();
    }

    public RemoveAbility(ability: AbstractAbility | string): void {
        if (ability instanceof AbstractAbility) {
            this.RemoveAbilityByName(ability.Name);
        } else {
            this.RemoveAbilityByName(ability);
        }
    }

    private RemoveAbilityByName(abilityName: string): void {
        if (!this.abilities.has(abilityName)) return;

        this.EndAbility(abilityName);
        this.abilities.get(abilityName)?.Dispose();
        this.abilities.delete(abilityName);
    }

    public TryActivateAbility(
        abilityName: string,
        arg: unknown = null,
        gameplayEffectSpec: GameplayEffectSpec | null = null
    ): boolean {
        if (!this.abilities.has(abilityName)) {
            return false;
        }
        const abilitySpec = this.abilities.get(abilityName)!;
        // if (gameplayEffectSpec == null || !abilitySpec.TryActivateAbility(arg, gameplayEffectSpec)) return false;
        if (!abilitySpec.TryActivateAbility(arg, gameplayEffectSpec)) return false;

        const cancelTags = abilitySpec.Ability.Tag.CancelAbilitiesWithTags;
        for (const [key, spec] of this.abilities.entries()) {
            if (spec.Ability.Tag.AssetTag.hasAnyTags(cancelTags)) {
                spec.TryCancelAbility();
            }
        }

        return true;
    }

    public EndAbility(abilityName: string): void {
        this.abilities.get(abilityName)?.TryEndAbility();
    }

    public CancelAbility(abilityName: string): void {
        this.abilities.get(abilityName)?.TryCancelAbility();
    }

    private CancelAbilitiesByTag(tags: GameplayTagSet): void {
        for (const [key, spec] of this.abilities.entries()) {
            if (spec.Ability.Tag.AssetTag.hasAnyTags(tags)) {
                spec.TryCancelAbility();
            }
        }
    }

    public AbilitySpecs(): Map<string, AbilitySpec> {
        return this.abilities;
    }

    public CancelAllAbilities(): void {
        for (const spec of Array.from(this.abilities.values())) {
            spec.TryCancelAbility();
        }
    }

    public EndAllAbilities(): void {
        for (const spec of Array.from(this.abilities.values())) {
            spec.TryEndAbility();
        }
    }

    private HasAbilityByName(abilityName: string): boolean {
        return this.abilities.has(abilityName);
    }

    public HasAbility(ability: AbstractAbility | string): boolean {
        if (ability instanceof AbstractAbility) {
            return this.HasAbilityByName(ability.Name);
        }
        return this.abilities.has(ability);
    }
}

export default AbilityContainer;