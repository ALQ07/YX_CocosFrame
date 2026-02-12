// AbilityTagContainer.ts

import GameplayTag from "../Tags/GameplayTag";
import GameplayTagSet from "../Tags/GameplayTagSet";

export class AbilityTagContainer {
    public AssetTag: GameplayTagSet;
    public CancelAbilitiesWithTags: GameplayTagSet;
    public BlockAbilitiesWithTags: GameplayTagSet;
    public ActivationOwnedTag: GameplayTagSet;
    public ActivationRequiredTags: GameplayTagSet;
    public ActivationBlockedTags: GameplayTagSet;

    constructor(
        assetTags: GameplayTag[],
        cancelAbilityTags: GameplayTag[],
        blockAbilityTags: GameplayTag[],
        activationOwnedTags: GameplayTag[],
        activationRequiredTags: GameplayTag[],
        activationBlockedTags: GameplayTag[]
    ) {
        this.AssetTag = new GameplayTagSet(assetTags);
        this.CancelAbilitiesWithTags = new GameplayTagSet(cancelAbilityTags);
        this.BlockAbilitiesWithTags = new GameplayTagSet(blockAbilityTags);
        this.ActivationOwnedTag = new GameplayTagSet(activationOwnedTags);
        this.ActivationRequiredTags = new GameplayTagSet(activationRequiredTags);
        this.ActivationBlockedTags = new GameplayTagSet(activationBlockedTags);
    }
}

export default AbilityTagContainer;