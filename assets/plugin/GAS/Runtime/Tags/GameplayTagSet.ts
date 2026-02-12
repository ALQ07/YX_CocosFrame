// GameplayTagSet.ts

import GameplayTag from "./GameplayTag";

class GameplayTagSet {
    readonly tags: GameplayTag[];
    constructor(arg: string[] | GameplayTag[]) {
        if (Array.isArray(arg) && typeof arg[0] === "string") {
            this.tags = arg.map(tagName => new GameplayTag(tagName));
        } else {
            this.tags = [...(arg as GameplayTag[])];
        }
    }

    get empty(): boolean {
        return this.tags.length === 0;
    }

    public hasTag(tag: GameplayTag): boolean {
        return this.tags.some(t => t.hasTag(tag));
    }
    public hasAllTags(arg: GameplayTagSet | GameplayTag[]): boolean {
        const tags = arg instanceof GameplayTagSet ? arg.tags : arg;
        return tags.every(tag => this.hasTag(tag));
    }
    public hasAnyTags(arg: GameplayTagSet | GameplayTag[]): boolean {
        const tags = arg instanceof GameplayTagSet ? arg.tags : arg;
        return tags.some(tag => this.hasTag(tag));
    }
    public hasNoneTags(arg: GameplayTagSet | GameplayTag[]): boolean {
        return !this.hasAnyTags(arg);
    }
}


export default GameplayTagSet;