// GameplayTag.ts

class GameplayTag {
    private _name: string;
    private _hashCode: number;
    private _shortName: string;
    private _ancestorHashCodes: number[];
    private _ancestorNames: string[];

    constructor(name: string) {
        this._name = name;
        this._hashCode = this.computeHashCode(name);

        const tags = name.split(".");
        this._ancestorNames = tags.slice(0, -1);
        this._ancestorHashCodes = this._ancestorNames.map((ancestor, index) =>
            this.computeHashCode(tags.slice(0, index + 1).join("."))
        );
        this._shortName = tags[tags.length - 1];
    }

    // Getter for full name
    get name(): string {
        return this._name;
    }

    // Getter for short name
    get shortName(): string {
        return this._shortName;
    }

    // Getter for hash code
    get hashCode(): number {
        return this._hashCode;
    }

    // Getter for ancestor names
    get ancestorNames(): string[] {
        return this._ancestorNames;
    }

    // Getter for ancestor hash codes
    get ancestorHashCodes(): number[] {
        return this._ancestorHashCodes;
    }

    // Check if the tag is a root tag
    get isRoot(): boolean {
        return this._ancestorHashCodes.length === 0;
    }

    // Check if the current tag is a descendant of another tag
    isDescendantOf(other: GameplayTag): boolean {
        return other.hasTag(this);
    }

    // Check if the current tag or its ancestors contain the given tag
    hasTag(tag: GameplayTag): boolean {
        return (
            this._ancestorHashCodes.includes(tag.hashCode) || this.hashCode === tag.hashCode
        );
    }

    // Compute the hash code for a string
    private computeHashCode(value: string): number {
        // Basic hash code function
        let hash = 0;
        for (let i = 0; i < value.length; i++) {
            const char = value.charCodeAt(i);
            hash = (hash << 5) - hash + char;
            hash |= 0; // Convert to 32-bit integer
        }
        return hash;
    }

    // Equality checks
    equals(other: GameplayTag): boolean {
        return this.hashCode === other.hashCode;
    }

    static equals(tag1: GameplayTag, tag2: GameplayTag): boolean {
        return tag1.hashCode === tag2.hashCode;
    }

    static notEquals(tag1: GameplayTag, tag2: GameplayTag): boolean {
        return tag1.hashCode !== tag2.hashCode;
    }
}

export default GameplayTag;