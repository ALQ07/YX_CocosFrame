// GameplayTagAggregator.ts

import AbilitySpec from "../Ability/AbilitySpec";
import AbilitySystemComponent from "../Component/AbilitySystemComponent";
import GameplayEffectSpec from "../Effects/GameplayEffectSpec";
import GameplayTag from "./GameplayTag";
import GameplayTagSet from "./GameplayTagSet";


class GameplayTagAggregator {
    private _owner: AbilitySystemComponent;
    private _dynamicAddedTags: Map<GameplayTag, object[]> = new Map();
    private _dynamicRemovedTags: Map<GameplayTag, object[]> = new Map();
    private _fixedTags: GameplayTag[] = [];
    private _onTagIsDirty: (() => void) | null = null;

    constructor(owner: AbilitySystemComponent) {
        this._owner = owner;
    }

    public fixedTags(): GameplayTag[] {
        return this._fixedTags;
    }

    private TagIsDirty(tags: GameplayTagSet | GameplayTag): void {
        if (tags instanceof GameplayTagSet && tags.empty) return;
        this.TriggerTagIsDirty();
    }

    private TriggerTagIsDirty(): void {
        this._onTagIsDirty?.();
    }

    public Init(tags: GameplayTag[]): void {
        this._fixedTags = [...tags];
    }

    public OnEnable(): void {
        this._onTagIsDirty = () => this._owner.GameplayEffectContainer.RefreshGameplayEffectState();
    }

    public OnDisable(): void {
        this._onTagIsDirty = null;
    }

    private IsTagInList(tag: GameplayTag, tags: GameplayTag[]): boolean {
        return tags.includes(tag);
    }

    private TryAddFixedTag(tag: GameplayTag): boolean {
        let added = false;

        if (!this.IsTagInList(tag, this._fixedTags)) {
            this._fixedTags.push(tag);
            added = true;
        }

        const dynamicRemovedTagsRemoved = this._dynamicRemovedTags.delete(tag);
        const dynamicAddedTagsRemoved = this._dynamicAddedTags.delete(tag);

        return added || dynamicRemovedTagsRemoved || dynamicAddedTagsRemoved;
    }

    public AddFixedTag(tag: GameplayTag | GameplayTagSet): void {
        if (tag instanceof GameplayTagSet) {
            if (tag.empty) return;
            let dirty = false;
            for (const t of tag.tags) {
                const result = this.TryAddFixedTag(t);
                dirty = dirty || result;
            }
            if (dirty) this.TagIsDirty(tag);
        } else {
            const dirty = this.TryAddFixedTag(tag);
            if (dirty) this.TagIsDirty(tag);
        }
    }

    private TryRemoveFixedTag(tag: GameplayTag): boolean {
        let dirty = this._fixedTags.includes(tag);
        if (dirty) {
            this._fixedTags = this._fixedTags.filter(t => t !== tag);
        }
        const dynamicAddedTagsRemoved = this._dynamicAddedTags.delete(tag);
        dirty = dirty || dynamicAddedTagsRemoved;
        const dynamicRemovedTagsRemoved = this._dynamicRemovedTags.delete(tag);
        dirty = dirty || dynamicRemovedTagsRemoved;
        return dirty;
    }

    public RemoveFixedTag(tag: GameplayTag | GameplayTagSet): void {
        if (tag instanceof GameplayTagSet) {
            if (tag.empty) return;
            let dirty = false;
            for (const t of tag.tags) {
                dirty = dirty || this.TryRemoveFixedTag(t);
            }
            if (dirty) this.TagIsDirty(tag);
        } else {
            const dirty = this.TryRemoveFixedTag(tag);
            if (dirty) this.TagIsDirty(tag);
        }
    }

    private TryAddDynamicAddedTag<T>(source: T, tag: GameplayTag): boolean {
        if (!(source instanceof GameplayEffectSpec) && !(source instanceof AbilitySpec)) {
            return false;
        }

        const dirty = this._dynamicRemovedTags.delete(tag);
        if (this.IsTagInList(tag, this._fixedTags)) {
            return dirty;
        }
        if (this._dynamicAddedTags.has(tag)) {
            const addedTag = this._dynamicAddedTags.get(tag)!;
            if (!addedTag.includes(source)) {
                addedTag.push(source);
            }
        } else {
            this._dynamicAddedTags.set(tag, [source]);
        }
        return true;
    }

    private TryRemoveDynamicAddedTag<T>(source: T, tag: GameplayTag): boolean {
        return this.TryRemoveDynamicTag(this._dynamicAddedTags, source, tag);
    }

    private TryRemoveDynamicTag<T>(dynamicTag: Map<GameplayTag, object[]>, source: T, tag: GameplayTag): boolean {
        let dirty = false;

        if (source instanceof GameplayEffectSpec || source instanceof AbilitySpec) {
            if (dynamicTag.has(tag)) {
                const tagList = dynamicTag.get(tag)!;
                const index = tagList.indexOf(source);
                if (index !== -1) {
                    tagList.splice(index, 1);
                    dirty = tagList.length === 0;
                    if (dirty) {
                        dynamicTag.delete(tag);
                    }
                }
            }
        }

        return dirty;
    }

    public ApplyGameplayEffectDynamicTag(source: GameplayEffectSpec): void {
        if (!source.GameplayEffect) return;
        let tagIsDirty = false;
        const grantedTagSet = source.GameplayEffect.TagContainer.GrantedTags;
        for (const tag of grantedTagSet.tags) {
            const dirty = this.TryAddDynamicAddedTag(source, tag);
            tagIsDirty = tagIsDirty || dirty;
        }

        if (tagIsDirty) this.TagIsDirty(grantedTagSet);
    }

    public ApplyGameplayAbilityDynamicTag(source: AbilitySpec): void {
        let tagIsDirty = false;
        const activationOwnedTag = source.Ability.Tag.ActivationOwnedTag;
        for (const tag of activationOwnedTag.tags) {
            const dirty = this.TryAddDynamicAddedTag(source, tag);
            tagIsDirty = tagIsDirty || dirty;
        }

        if (tagIsDirty) this.TagIsDirty(activationOwnedTag);
    }

    public RestoreDynamicTags<T>(source: T, tagSet: GameplayTagSet): void {
        let tagIsDirty = false;
        for (const tag of tagSet.tags) {
            const dirty = this.TryRemoveDynamicAddedTag(source, tag);
            tagIsDirty = tagIsDirty || dirty;
        }

        if (tagIsDirty) this.TagIsDirty(tagSet);
    }

    public RestoreGameplayEffectDynamicTags(effectSpec: GameplayEffectSpec): void {
        if (!effectSpec.GameplayEffect) return;
        this.RestoreDynamicTags(effectSpec, effectSpec.GameplayEffect.TagContainer.GrantedTags);
    }

    public RestoreGameplayAbilityDynamicTags(abilitySpec: AbilitySpec): void {
        this.RestoreDynamicTags(abilitySpec, abilitySpec.Ability.Tag.ActivationOwnedTag);
    }

    public HasTag(tag: GameplayTag): boolean {
        if (this._dynamicRemovedTags.has(tag)) return false;
        if (this._dynamicAddedTags.has(tag)) return true;
        let state = false;
        for (const t of this._dynamicAddedTags) {
            if (t[0].hasTag(tag)) {
                state = true;
            }
        }
        if (state) return true;
        return this._fixedTags.some(t => t.hasTag(tag));
    }

    public HasAllTags(tags: GameplayTag[] | GameplayTagSet): boolean {
        const tagList = tags instanceof GameplayTagSet ? tags.tags : tags;
        return tagList.every(tag => this.HasTag(tag));
    }

    public HasAnyTags(tags: GameplayTag[] | GameplayTagSet): boolean {
        const tagList = tags instanceof GameplayTagSet ? tags.tags : tags;
        return tagList.some(tag => this.HasTag(tag));
    }

    public HasNoneTags(tags: GameplayTag[] | GameplayTagSet): boolean {
        return !this.HasAnyTags(tags);
    }
}

export default GameplayTagAggregator;