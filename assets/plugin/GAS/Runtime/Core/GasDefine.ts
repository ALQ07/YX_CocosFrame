// GasDefine.ts

export class GasDefine {
    public static readonly GAS_VERSION: string = "1.1.8";

    public static readonly GAS_TAG_LIB_CSHARP_SCRIPT_NAME: string = "GTagLib.gen.cs";

    public static readonly GAS_ATTRIBUTE_LIB_CSHARP_SCRIPT_NAME: string = "GAttrLib.gen.cs";

    public static readonly GAS_ATTRIBUTESET_LIB_CSHARP_SCRIPT_NAME: string = "GAttrSetLib.gen.cs";

    public static readonly GAS_ABILITY_LIB_CSHARP_SCRIPT_NAME: string = "GAbilityLib.gen.cs";

    public static readonly GAS_ASCUTIL_CSHARP_SCRIPT_NAME: string = "AbilitySystemComponentExtension.gen.cs";

    /**
     * TODO
     * I will try to make an Ability-Script-Generator in the future.
     */
    public static readonly GAS_GAMEPLAYABILITY_CLASS_CSHARP_SCRIPT_NAME: string = "GameplayAbilityClass.gen.cs";

    public static readonly GAS_ASC_LIBRARY_FOLDER: string = "AbilitySystemComponentLib";

    public static readonly GAS_EFFECT_LIBRARY_FOLDER: string = "GameplayEffectLib";

    public static readonly GAS_ABILITY_LIBRARY_FOLDER: string = "GameplayAbilityLib";

    public static readonly GAS_CUE_LIBRARY_FOLDER: string = "GameplayCueLib";

    public static readonly GAS_MMC_LIBRARY_FOLDER: string = "ModMagnitudeCalculationLib";

    public static readonly GAS_ABILITY_TASK_LIBRARY_FOLDER: string = "AbilityTaskLib";

    public static readonly GAS_ATTRIBUTESET_CLASS_TYPE_PREFIX: string = "GAS.Runtime.AttributeSet.AS_";

    // Unity Editor specific paths
    public static readonly GAS_BASE_SETTING_PATH: string = "ProjectSettings/GASSettingAsset.asset";
    public static readonly GAS_TAGS_MANAGER_ASSET_PATH: string = "ProjectSettings/GameplayTagsAsset.asset";
    public static readonly GAS_ATTRIBUTE_ASSET_PATH: string = "ProjectSettings/AttributeAsset.asset";
    public static readonly GAS_ATTRIBUTE_SET_ASSET_PATH: string = "ProjectSettings/AttributeSetAsset.asset";
}

export default GasDefine;