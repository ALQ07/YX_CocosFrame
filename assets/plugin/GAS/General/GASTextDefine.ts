// General/GASTextDefine.ts
export class GASTextDefine {
    public static readonly TITLE_SETTING: string = "设置";
    public static readonly TITLE_PATHS: string = "路径";
    public static readonly TITLE_BASE_INFO: string = "基本信息";
    public static readonly TITLE_DESCRIPTION: string = "描述";

    // GASSettingAsset
    public static readonly TIP_CREATE_GEN_AscUtilCode: string = 
        "<color=white><size=15>生成ASC拓展类之前，一定要保证Ability，AttributeSet的集合工具类已经生成。因为ASC拓展类依赖于此</size></color>";

    public static readonly TIP_CREATE_FOLDERS: string = 
        "<color=white><size=15>如果你修改了EX-GAS的配置Asset路径,请点击这个按钮来确保所有子文件夹和基础配置文件正确生成。</size></color>";

    public static readonly LABEL_OF_CodeGeneratePath: string = "脚本生成路径";
    public static readonly LABEL_OF_GASConfigAssetPath: string = "配置文件Asset路径";
    public static readonly BUTTON_CheckAllPathFolderExist: string = " 检查子目录和基础配置";
    public static readonly BUTTON_GenerateAscExtensionCode: string = " 生成AbilitySystemComponentExtension类脚本";

    // Tag
    public static readonly BUTTON_ExpandAllTag: string = "展开全部";
    public static readonly BUTTON_CollapseAllTag: string = "折叠全部";
    public static readonly BUTTON_AddTag: string = "添加Tag";
    public static readonly BUTTON_RemoveTag: string = "移除Tag";
    public static readonly BUTTON_GenTagCode: string = "生成TagLib";

    // Attribute
    public static readonly TIP_Warning_EmptyAttribute: string = 
        "<size=13><color=yellow><color=orange>Attribute名</color>不准为<color=red><b>空</b></color>! " +
        "Please check!</color></size>";
    public static readonly BUTTON_GenerateAttributeCollection: string = " 生成AttrLib";

    public static readonly TIP_Warning_DuplicatedAttribute: string = 
        "<size=13><color=yellow>The <color=orange>Attribute名</color> 禁止 <color=red><b>重复</b></color>!\n" +
        "重复的Attributes名:<size=15><b><color=white> {0} </color></b></size>.</color></size>";

    // AttributeSet
    public static readonly ERROR_DuplicatedAttribute: string = "<size=16><b>存在重复Attribute！</b></size>";
    public static readonly ERROR_Empty: string = "<size=16><b>AttributeSet至少要有一个Attribute！</b></size>";
    public static readonly ERROR_EmptyName: string = "<size=16><b>AttributeSet名不可以为空！</b></size>";
    public static readonly ERROR_InElements: string = "<size=16><b><color=orange>请先修复AttributeSet的提示错误!</color></b></size>";
    
    public static readonly ERROR_DuplicatedAttributeSet: string = "<size=16><b><color=orange>存在重复AttributeSet!\n" +
        "<color=white> ->  {0}</color></color></b></size>";
    public static readonly BUTTON_GenerateAttributeSetCode: string = " 生成AttrSetLib";

    // GameplayEffect
    public static readonly TIP_BASE_INFO: string = "仅用于描述，方便理解。";
    public static readonly TIP_GE_POLICY: string = "Instant=瞬时，Duration=持续性，Infinite=永久";
    public static readonly LABLE_GE_NAME: string = "效果名称";
    public static readonly LABLE_GE_DESCRIPTION: string = "效果描述";
    public static readonly TITLE_GE_POLICY: string = "Gameplay Effect实施策略";
    public static readonly LABLE_GE_POLICY: string = "时限策略";
    public static readonly LABLE_GE_DURATION: string = "持续时间";
    public static readonly LABLE_GE_INTERVAL: string = "间隔时间";
    public static readonly LABLE_GE_EXEC: string = "间隔效果";
    public static readonly LABLE_GE_SnapshotPolicy: string = "快照策略";
    public static readonly TITLE_GE_GrantedAbilities: string = "授予能力(Ability)";
    public static readonly TITLE_GE_MOD: string = "修改器Modifier";
    public static readonly TITLE_GE_TAG: string = "标签Tag";
    public static readonly TITLE_GE_CUE: string = "提示Cue";

    // 其他常量...
}