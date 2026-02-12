// IAbilitySystemComponent.ts

import AbilityAsset from "../Ability/AbilityAsset";
import AbilitySpec from "../Ability/AbilitySpec";
import AbstractAbility from "../Ability/AbstractAbility";
import AttributeSet from "../AttributeSet/AttributeSet";
import EntityRef from "../Core/EntityRef";
import GameplayEffect from "../Effects/GameplayEffect";
import GameplayEffectSpec from "../Effects/GameplayEffectSpec";
import GameplayTag from "../Tags/GameplayTag";
import GameplayTagSet from "../Tags/GameplayTagSet";
import AbilitySystemComponentPreset from "./AbilitySystemComponentPreset";

export interface IAbilitySystemComponent {
    setPreset(ascPreset: AbilitySystemComponentPreset): void;

    init(baseTags: GameplayTag[], attrSetTypes: Function[], baseAbilities: AbilityAsset[], level: number): void;

    setLevel(level: number): void;

    hasTag(tag: GameplayTag): boolean;

    hasAllTags(tags: GameplayTagSet): boolean;

    hasAnyTags(tags: GameplayTagSet): boolean;

    addFixedTags(tags: GameplayTagSet): void;

    addFixedTag(tag: GameplayTag): void;

    removeFixedTags(tags: GameplayTagSet): void;

    removeFixedTag(tag: GameplayTag): void;

    applyGameplayEffectTo(gameplayEffect: GameplayEffect, target: IAbilitySystemComponent): EntityRef<GameplayEffectSpec>;

    applyGameplayEffectToSelf(gameplayEffect: GameplayEffect): EntityRef<GameplayEffectSpec>;

    applyModFromInstantGameplayEffect(spec: GameplayEffectSpec): void;

    removeGameplayEffect(spec: GameplayEffectSpec): void;

    tick(): void;

    dataSnapshot(): { [key: string]: number };

    grantAbility(ability: AbstractAbility): AbilitySpec;

    removeAbility(abilityName: string): void;

    getAttributeCurrentValue(setName: string, attributeShortName: string): number | null;

    getAttributeBaseValue(setName: string, attributeShortName: string): number | null;

    tryActivateAbility(abilityName: string, arg?: any): boolean;

    tryEndAbility(abilityName: string): void;

    // checkCooldownFromTags(tags: GameplayTagSet): CooldownTimer;

    attrSet<T extends AttributeSet>(): T | null;

    clearGameplayEffect: () => void;

    userData: any; // Using 'any' for flexibility
}

export default IAbilitySystemComponent;