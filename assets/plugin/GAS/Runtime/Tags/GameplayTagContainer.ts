// GameplayTagContainer.ts

import GameplayTag from "./GameplayTag";
import GameplayTagSet from "./GameplayTagSet";

class GameplayTagContainer {
    public tags: GameplayTag[];

    constructor(tags: GameplayTag[] = []) {
        this.tags = [...tags];
    }

    public addTag(tagOrSet: GameplayTag | GameplayTagSet): void {
        if (tagOrSet instanceof GameplayTag) {
            if (!this.tags.some(existingTag => existingTag.equals(tagOrSet))) {
                this.tags.push(tagOrSet);
            }
        } else {
            tagOrSet.tags.forEach(tag => this.addTag(tag));
        }
    }

    public removeTag(tagOrSet: GameplayTag | GameplayTagSet): void {
        if (tagOrSet instanceof GameplayTag) {
            this.tags = this.tags.filter(existingTag => !existingTag.equals(tagOrSet));
        } else {
            tagOrSet.tags.forEach(tag => this.removeTag(tag));
        }
    }

    public hasTag(tagOrSet: GameplayTag | GameplayTagSet): boolean {
        if (tagOrSet instanceof GameplayTag) {
            return this.tags.some(existingTag => existingTag.hasTag(tagOrSet));
        } else {
            return tagOrSet.tags.some(tag => this.hasTag(tag));
        }
    }

    public hasAllTags(tagOrSet: GameplayTag[] | GameplayTagSet): boolean {
        if (Array.isArray(tagOrSet)) {
            return tagOrSet.every(tag => this.hasTag(tag));
        } else {
            return tagOrSet.tags.every(tag => this.hasTag(tag));
        }
    }

    public hasAnyTags(tagOrSet: GameplayTag[] | GameplayTagSet): boolean {
        if (Array.isArray(tagOrSet)) {
            return tagOrSet.some(tag => this.hasTag(tag));
        } else {
            return tagOrSet.tags.some(tag => this.hasTag(tag));
        }
    }

    public hasNoneTags(tagOrSet: GameplayTag[] | GameplayTagSet): boolean {
        return !this.hasAnyTags(tagOrSet);
    }
}


export default GameplayTagContainer;