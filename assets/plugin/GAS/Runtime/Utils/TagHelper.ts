// TagHelper.ts

import GameplayTag from "../Tags/GameplayTag";

export class TagHelper {
    public static sort(tags: Iterable<GameplayTag>): GameplayTag[] {
        return Array.from(tags).sort((a, b) => a.name.localeCompare(b.name));
    }
}

export default TagHelper;