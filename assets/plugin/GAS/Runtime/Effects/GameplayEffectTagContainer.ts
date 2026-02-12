// GameplayEffectTagContainer.ts

import GameplayTag from "../Tags/GameplayTag";
import GameplayTagSet from "../Tags/GameplayTagSet";
import IGameplayEffectData from "./IGameplayEffectData";

export class GameplayEffectTagContainer {
    public AssetTags: GameplayTagSet;
    public GrantedTags: GameplayTagSet;
    public RemoveGameplayEffectsWithTags: GameplayTagSet;
    public ApplicationRequiredTags: GameplayTagSet;
    public ApplicationImmunityTags: GameplayTagSet;
    public OngoingRequiredTags: GameplayTagSet;

    constructor(data: IGameplayEffectData | GameplayTag[][] = []) {
        if (this.isGameplayEffectData(data)) {
            this.AssetTags = new GameplayTagSet(data.GetAssetTags());
            this.GrantedTags = new GameplayTagSet(data.GetGrantedTags());
            this.ApplicationRequiredTags = new GameplayTagSet(data.GetApplicationRequiredTags());
            this.OngoingRequiredTags = new GameplayTagSet(data.GetOngoingRequiredTags());
            this.RemoveGameplayEffectsWithTags = new GameplayTagSet(data.GetRemoveGameplayEffectsWithTags());
            this.ApplicationImmunityTags = new GameplayTagSet(data.GetApplicationImmunityTags());
        } else {
            const [
                assetTags = [],
                grantedTags = [],
                applicationRequiredTags = [],
                ongoingRequiredTags = [],
                removeGameplayEffectsWithTags = [],
                applicationImmunityTags = [],
            ] = data;

            this.AssetTags = new GameplayTagSet(assetTags);
            this.GrantedTags = new GameplayTagSet(grantedTags);
            this.ApplicationRequiredTags = new GameplayTagSet(applicationRequiredTags);
            this.OngoingRequiredTags = new GameplayTagSet(ongoingRequiredTags);
            this.RemoveGameplayEffectsWithTags = new GameplayTagSet(removeGameplayEffectsWithTags);
            this.ApplicationImmunityTags = new GameplayTagSet(applicationImmunityTags);
        }
    }

    /** 创建一个空的 GameplayEffectTagContainer */
    public static CreateEmpty(): GameplayEffectTagContainer {
        return new GameplayEffectTagContainer([]);
    }

    /** 类型守卫，判断是否为 IGameplayEffectData */
    private isGameplayEffectData(data: unknown): data is IGameplayEffectData {
        return (
            typeof data === "object" &&
            data !== null &&
            "GetAssetTags" in data &&
            "GetGrantedTags" in data &&
            "GetApplicationRequiredTags" in data &&
            "GetOngoingRequiredTags" in data &&
            "GetRemoveGameplayEffectsWithTags" in data &&
            "GetApplicationImmunityTags" in data
        );
    }
}

export default GameplayEffectTagContainer;