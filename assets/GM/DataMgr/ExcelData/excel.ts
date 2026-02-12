/**
* Excel表格数据，由工具导出，切勿修改！
*/
type funType = ((...values: any[]) => number);
export namespace excel{

/* table[ActionCard_Build] define:  */
export interface IActionCard_BuildRow {
	readonly BuildID: number; //技能构筑ID
	readonly ActionCardType: number; //行动卡类型
	readonly MainBuild: number; //技能ID
	readonly UnlockType: number; //类型
	readonly UnlockAndLock: number[][]; //解锁加锁条件
	readonly MutualAndFront: number[][]; //互斥前置条件
	readonly SkillName: string; //技能卡名称
	readonly SkillDesc1: string; //技能卡描述(详情用)
	readonly SkillDesc: string; //技能卡描述
	readonly Char: number; //技能卡特点类型
	readonly SKillChar: string; //技能卡特点
	readonly SkillGe: number[]; //效果Ge
	readonly SkillRes: string; //技能卡图标
}
export const ActionCard_Build: { readonly [index: string]: IActionCard_BuildRow } = {};
export const ActionCard_Build_BuildID: { readonly [index: string]: IActionCard_BuildRow[] } = {};
/* table[ActionCard_ActionCardDrop] define:  */
export interface IActionCard_ActionCardDropRow {
	readonly ID: number; //主键ID
	readonly ActionCardTemplate: number; //行动卡模板
	readonly ActionCardID: number; //对应选项卡ID
	readonly Weight: number; //权重
	readonly IsRepeat: number; //是否会重复刷
}
export const ActionCard_ActionCardDrop: { readonly [index: string]: IActionCard_ActionCardDropRow } = {};
export const ActionCard_ActionCardDrop_ID: { readonly [index: string]: IActionCard_ActionCardDropRow[] } = {};
/* table[ActionCard_ActionCardCMDrop] define:  */
export interface IActionCard_ActionCardCMDropRow {
	readonly ID: number; //主键ID
	readonly ACDropGroup: number; //选项卡掉落组
	readonly isFull: number; //玩家技能是否满状态
	readonly HaveSkillNum: number; //玩家当前拥有x个技能
	readonly RandomType: number; //随机类型
	readonly Weight: number; //权重
	readonly NewParam: number; //新技能效果参数
	readonly OldParam: number[]; //旧技能效果参数
}
export const ActionCard_ActionCardCMDrop: { readonly [index: string]: IActionCard_ActionCardCMDropRow } = {};
export const ActionCard_ActionCardCMDrop_ID: { readonly [index: string]: IActionCard_ActionCardCMDropRow[] } = {};
/* table[ActionCard_RandomTypeEnum] define:  */
export interface IActionCard_RandomTypeEnumRow {
	readonly ID: number; //主键ID
	readonly type: number; //事件类型
}
export const ActionCard_RandomTypeEnum: { readonly [index: string]: IActionCard_RandomTypeEnumRow } = {};
export const ActionCard_RandomTypeEnum_ID: { readonly [index: string]: IActionCard_RandomTypeEnumRow[] } = {};
/* table[Activity_Activity] define:  */
export interface IActivity_ActivityRow {
	readonly id: number; //活动ID
	readonly act_name: string; //活动名称
	readonly act_icon: string; //活动图标
	readonly act_type: number; //活动类型
	readonly act_day: number; //活动天数
	readonly act_hours: number; //活动时间（时）
	readonly act_interval_days: number; //活动间隔（天）
	readonly needlevel: number; //需求等级
	readonly needlayer: number[][]; //需求关卡
	readonly cost_id: number; //计费点ID
}
export const Activity_Activity: { readonly [index: string]: IActivity_ActivityRow } = {};
export const Activity_Activity_id: { readonly [index: string]: IActivity_ActivityRow[] } = {};
export const Activity_Activity_act_type: { readonly [index: string]: IActivity_ActivityRow[] } = {};
export const Activity_Activity_cost_id: { readonly [index: string]: IActivity_ActivityRow[] } = {};
/* table[Activity_activityitem] define:  */
export interface IActivity_activityitemRow {
	readonly act_item_id: number; //活动奖励唯一ID
	readonly act_id: number; //活动编号
	readonly RewardEmail: number; //奖励邮件
	readonly act_condition: number[][]; //活动条件
	readonly limit: number; //限购次数
	readonly OldPrice: number[][]; //原价
	readonly Price: number[][]; //现价
	readonly act_condition_min: number; //活动达标范围（最小）
	readonly act_condition_max: number; //活动达标范围（最大）
	readonly Reward: number[]; //免费奖励
	readonly act_order: number; //活动排序
	readonly act_item: number[][]; //活动奖励
	readonly act_is_last_file: number; //是否最后一档
}
export const Activity_activityitem: { readonly [index: string]: IActivity_activityitemRow } = {};
export const Activity_activityitem_act_item_id: { readonly [index: string]: IActivity_activityitemRow[] } = {};
export const Activity_activityitem_act_id: { readonly [index: string]: IActivity_activityitemRow[] } = {};
/* table[Activity_activitytime] define:  */
export interface IActivity_activitytimeRow {
	readonly id: number; //活动ID
	readonly act_s_time: string; //活动开始时间
	readonly act_e_time: string; //活动结束时间
	readonly act_gs_time: string; //活动(领奖)起始时间
	readonly act_ge_time: string; //活动(领奖)截止时间
}
export const Activity_activitytime: { readonly [index: string]: IActivity_activitytimeRow } = {};
export const Activity_activitytime_id: { readonly [index: string]: IActivity_activitytimeRow[] } = {};
/* table[Alliance_AllianceHall] define:  */
export interface IAlliance_AllianceHallRow {
	readonly ID: number; //ID
	readonly HallLV: number; //大厅等级
	readonly UpGradeEx: number; //升级所需经验
	readonly MemberNums: number; //军团成员上限
	readonly AssistantrNums: number; //副团长数量上限
	readonly EliteNums: number; //精英数量上限
	readonly LevelDesc: string; //等级预览文本
}
export const Alliance_AllianceHall: { readonly [index: string]: IAlliance_AllianceHallRow } = {};
export const Alliance_AllianceHall_ID: { readonly [index: string]: IAlliance_AllianceHallRow[] } = {};
export const Alliance_AllianceHall_HallLV: { readonly [index: string]: IAlliance_AllianceHallRow[] } = {};
/* table[Alliance_AllianceActive] define:  */
export interface IAlliance_AllianceActiveRow {
	readonly ID: number; //ID
	readonly lv: number; //任务数量
	readonly ActiveRward: number[]; //活跃度奖励
	readonly ActiveRwardNum: number[]; //活跃度奖励数量
}
export const Alliance_AllianceActive: { readonly [index: string]: IAlliance_AllianceActiveRow } = {};
export const Alliance_AllianceActive_ID: { readonly [index: string]: IAlliance_AllianceActiveRow[] } = {};
/* table[Alliance_AllianceTask] define:  */
export interface IAlliance_AllianceTaskRow {
	readonly ID: number; //s
	readonly TaskType: number; //任务类型
	readonly desc: string; //任务描述
	readonly lv: number; //任务达成条件
	readonly TaskRward: number[][]; //任务奖励道具
	readonly is_regular: number; //是否投放
	readonly GuideType: number; //跳转类型
}
export const Alliance_AllianceTask: { readonly [index: string]: IAlliance_AllianceTaskRow } = {};
export const Alliance_AllianceTask_ID: { readonly [index: string]: IAlliance_AllianceTaskRow[] } = {};
export const Alliance_AllianceTask_TaskType: { readonly [index: string]: IAlliance_AllianceTaskRow[] } = {};
/* table[Alliance_AllianceHelp] define:  */
export interface IAlliance_AllianceHelpRow {
	readonly ID: number; //ID
	readonly HelpNums: number; //协助次数
	readonly TaskRward: number[]; //任务奖励道具类型
	readonly TaskRwardNum: number[]; //任务奖励道具数量
}
export const Alliance_AllianceHelp: { readonly [index: string]: IAlliance_AllianceHelpRow } = {};
export const Alliance_AllianceHelp_ID: { readonly [index: string]: IAlliance_AllianceHelpRow[] } = {};
/* table[Alliance_AllianceAchieve] define:  */
export interface IAlliance_AllianceAchieveRow {
	readonly ID: number; //ID
	readonly HelpNums: number; //个人伤害值条件
	readonly AchieveRward: number[][]; //成就奖励
	readonly GuildHitNum: number; //军团伤害值条件
	readonly GuildHitReward: number[][]; //奖励
}
export const Alliance_AllianceAchieve: { readonly [index: string]: IAlliance_AllianceAchieveRow } = {};
export const Alliance_AllianceAchieve_ID: { readonly [index: string]: IAlliance_AllianceAchieveRow[] } = {};
export const Alliance_AllianceAchieve_HelpNums: { readonly [index: string]: IAlliance_AllianceAchieveRow[] } = {};
export const Alliance_AllianceAchieve_GuildHitNum: { readonly [index: string]: IAlliance_AllianceAchieveRow[] } = {};
/* table[Alliance_constant] define:  */
export interface IAlliance_constantRow {
	readonly ID: number; //ID
	readonly Name: string; //常量名
	readonly Value1: number; //常量值Int数
	readonly Value2: number[][]; //常量值Int数组
	readonly Value3: number[]; //常量值Int数组2
	readonly Value4: number[]; //常量值Float数组
}
export const Alliance_constant: { readonly [index: string]: IAlliance_constantRow } = {};
export const Alliance_constant_ID: { readonly [index: string]: IAlliance_constantRow[] } = {};
/* table[Alliance_AllianceBargainGoods] define:  */
export interface IAlliance_AllianceBargainGoodsRow {
	readonly ID: number; //ID
	readonly GoodType: number[]; //道具类型
	readonly GoodNums: number[]; //道具数
}
export const Alliance_AllianceBargainGoods: { readonly [index: string]: IAlliance_AllianceBargainGoodsRow } = {};
export const Alliance_AllianceBargainGoods_ID: { readonly [index: string]: IAlliance_AllianceBargainGoodsRow[] } = {};
/* table[Alliance_AllianceBoss] define:  */
export interface IAlliance_AllianceBossRow {
	readonly week: number; //星期几
	readonly ID: number; //bossid
	readonly BossName: number; //关卡id
	readonly Scale: number; //怪物骨骼缩放
}
export const Alliance_AllianceBoss: { readonly [index: string]: IAlliance_AllianceBossRow } = {};
export const Alliance_AllianceBoss_week: { readonly [index: string]: IAlliance_AllianceBossRow[] } = {};
/* table[Alliance_GuildPrivilege] define:  */
export interface IAlliance_GuildPrivilegeRow {
	readonly ID: number; //ID
	readonly privilegeType: number; //特权类型
	readonly desc: string; //特权描述
}
export const Alliance_GuildPrivilege: { readonly [index: string]: IAlliance_GuildPrivilegeRow } = {};
export const Alliance_GuildPrivilege_ID: { readonly [index: string]: IAlliance_GuildPrivilegeRow[] } = {};
/* table[Alliance_Flag] define:  */
export interface IAlliance_FlagRow {
	readonly FlagID: number; //旗帜序号
	readonly FlagDesc: number; //旗帜描述
	readonly GuildRes: string; //资源编号
	readonly LockCondtion: number[]; //解锁条件
	readonly LimitedTime: number; //有效期
	readonly unlocking: number; //初始解锁
}
export const Alliance_Flag: { readonly [index: string]: IAlliance_FlagRow } = {};
export const Alliance_Flag_FlagID: { readonly [index: string]: IAlliance_FlagRow[] } = {};
export const Alliance_Flag_unlocking: { readonly [index: string]: IAlliance_FlagRow[] } = {};
/* table[Alliance_EventType] define:  */
export interface IAlliance_EventTypeRow {
	readonly EventID: number; //事件ID
	readonly desc: string; //显示文本
}
export const Alliance_EventType: { readonly [index: string]: IAlliance_EventTypeRow } = {};
export const Alliance_EventType_EventID: { readonly [index: string]: IAlliance_EventTypeRow[] } = {};
/* table[Alliance_Permission] define:  */
export interface IAlliance_PermissionRow {
	readonly ID: number; //ID
	readonly Name: number; //名称
	readonly Permission: number[]; //权限
}
export const Alliance_Permission: { readonly [index: string]: IAlliance_PermissionRow } = {};
export const Alliance_Permission_ID: { readonly [index: string]: IAlliance_PermissionRow[] } = {};
/* table[Attr_Attr] define:  */
export interface IAttr_AttrRow {
	readonly ID: number; //属性id
	readonly key: string; //属性关联KEY
	readonly name: string; //属性名称显示
	readonly notes: string; //备注
	readonly valuetype: number; //数值类型
	readonly Default: number; //初始值
	readonly SelectObject: number[]; //属性适用对象
	readonly MaxValue: number[]; //最大值
	readonly IsTime: number; //显示缩小系数
	readonly AddValue: number; //参与计算放大系数
	readonly AttrIbutte: number[][]; //属性关联
	readonly attr_type: number; //属性类型
	readonly Attribute_icon: string; //属性图标
	readonly AttrShow: number[]; //属性显示关联属性
}
export const Attr_Attr: { readonly [index: string]: IAttr_AttrRow } = {};
export const Attr_Attr_ID: { readonly [index: string]: IAttr_AttrRow[] } = {};
/* table[Attr_Instance] define:  */
export interface IAttr_InstanceRow {
	readonly attr_id: number; //实例化id
	readonly Attack: number; //攻击
	readonly CriticalStrike: number; //暴击率
	readonly CriticalDamage: number; //暴击伤害
	readonly IceDamage: number; //冰系伤害
	readonly ElectricityDamage: number; //电系伤害
	readonly WindDamage: number; //风系伤害
	readonly FireDamage: number; //火系伤害
	readonly EnergyDamage: number; //能量伤害
	readonly OutputDamage: number; //输出伤害
	readonly SpearDamage: number; //枪械伤害
	readonly PhysicsDamage: number; //物理伤害
	readonly SkillCooling: number; //技能冷却
	readonly FirearmsAttack: number; //枪械攻击
	readonly GunPenetration: number; //枪械穿透
	readonly WYDDamage: number; //温压弹伤害
	readonly BurstDamage: number; //爆炸伤害
	readonly DCCCDamage: number; //电磁穿刺伤害
	readonly GBDDamage: number; //干冰弹伤害
	readonly ReloadSpeed: number; //换弹速率
	readonly BulletNum: number; //弹夹数量
}
export const Attr_Instance: { readonly [index: string]: IAttr_InstanceRow } = {};
export const Attr_Instance_attr_id: { readonly [index: string]: IAttr_InstanceRow[] } = {};
/* table[BattleField_Constant] define:  */
export interface IBattleField_ConstantRow {
	readonly ID: number; //ID
	readonly Name: string; //常量名
	readonly value3: number; //常量int数值
	readonly Value1: number[][]; //常量值Int数组
	readonly Value2: number[]; //常量值Int数组2
}
export const BattleField_Constant: { readonly [index: string]: IBattleField_ConstantRow } = {};
export const BattleField_Constant_ID: { readonly [index: string]: IBattleField_ConstantRow[] } = {};
/* table[BattleField_BattelRank] define:  */
export interface IBattleField_BattelRankRow {
	readonly ID: number; //ID
	readonly Rank: number[]; //排名区间
	readonly AchieveRewards: number; //奖励
}
export const BattleField_BattelRank: { readonly [index: string]: IBattleField_BattelRankRow } = {};
export const BattleField_BattelRank_ID: { readonly [index: string]: IBattleField_BattelRankRow[] } = {};
/* table[BattleField_BattelSteting] define:  */
export interface IBattleField_BattelStetingRow {
	readonly ID: number; //ID
	readonly Reward: number[]; //产出效率
	readonly AchieveRewards: number[][]; //战力系数
}
export const BattleField_BattelSteting: { readonly [index: string]: IBattleField_BattelStetingRow } = {};
export const BattleField_BattelSteting_ID: { readonly [index: string]: IBattleField_BattelStetingRow[] } = {};
/* table[BattleField_BattelMatch] define:  */
export interface IBattleField_BattelMatchRow {
	readonly ID: number; //ID
	readonly OwnRank: number[][]; //自己排名
	readonly RelativePosition: number; //相对位置
	readonly RankingCoefficient: number[][]; //刷新排名系数
	readonly VictoryProp: number; //胜利获得道具
	readonly LoseProp: number; //失败方得道具
}
export const BattleField_BattelMatch: { readonly [index: string]: IBattleField_BattelMatchRow } = {};
export const BattleField_BattelMatch_ID: { readonly [index: string]: IBattleField_BattelMatchRow[] } = {};
/* table[BattleField_MonsterList] define:  */
export interface IBattleField_MonsterListRow {
	readonly id: number; //ID
	readonly MonsterName: string; //怪物名称
	readonly MonsterID: number; //关联ID
	readonly Condition: number[][]; //解锁条件
	readonly sort: number; //上阵优先级
}
export const BattleField_MonsterList: { readonly [index: string]: IBattleField_MonsterListRow } = {};
export const BattleField_MonsterList_id: { readonly [index: string]: IBattleField_MonsterListRow[] } = {};
/* table[ChapTerReward_ChapterReward] define:  */
export interface IChapTerReward_ChapterRewardRow {
	readonly id: number; //ID
	readonly ChapterID: number; //章节关卡ID
	readonly ChapterName: string; //章节名称
	readonly ChapterShow: string; //章节奖励展示
	readonly ChapterReward: number[][]; //章节属性权益
}
export const ChapTerReward_ChapterReward: { readonly [index: string]: IChapTerReward_ChapterRewardRow } = {};
export const ChapTerReward_ChapterReward_id: { readonly [index: string]: IChapTerReward_ChapterRewardRow[] } = {};
/* table[ChapTerReward_StarReward] define:  */
export interface IChapTerReward_StarRewardRow {
	readonly id: number; //ID
	readonly Chapter: number; //章节
	readonly StarNum: number; //要求星级
	readonly ChapterReward: number[][]; //章节权益
	readonly MaxStarAttr: number[][]; //满星属性权益
}
export const ChapTerReward_StarReward: { readonly [index: string]: IChapTerReward_StarRewardRow } = {};
export const ChapTerReward_StarReward_id: { readonly [index: string]: IChapTerReward_StarRewardRow[] } = {};
/* table[chat_channel] define:  */
export interface Ichat_channelRow {
	readonly ChannelID: number; //ID
	readonly Name: string; //名字
	readonly Cooling: number; //冷却时间
	readonly Chats: number; //是否可聊天
	readonly SortTip: string; //不可聊天提示
}
export const chat_channel: { readonly [index: string]: Ichat_channelRow } = {};
export const chat_channel_ChannelID: { readonly [index: string]: Ichat_channelRow[] } = {};
/* table[chat_expression] define:  */
export interface Ichat_expressionRow {
	readonly ID: number; //ID
	readonly Name: string; //表情文字
	readonly CardImage: string; //表情图片
}
export const chat_expression: { readonly [index: string]: Ichat_expressionRow } = {};
export const chat_expression_ID: { readonly [index: string]: Ichat_expressionRow[] } = {};
/* table[chat_constant] define:  */
export interface Ichat_constantRow {
	readonly ID: number; //ID
	readonly Name: string; //常量名
	readonly Value1: number; //常量值Int
	readonly Value2: number; //常量值Float
	readonly Value3: number[][]; //常量值Int数组
	readonly Value4: number[]; //常量值Float数组
	readonly Value5: string; //常量值字符串
}
export const chat_constant: { readonly [index: string]: Ichat_constantRow } = {};
export const chat_constant_ID: { readonly [index: string]: Ichat_constantRow[] } = {};
export const chat_constant_Value1: { readonly [index: string]: Ichat_constantRow[] } = {};
/* table[Constant_constant] define:  */
export interface IConstant_constantRow {
	readonly ID: number; //ID
	readonly Name: string; //常量名
	readonly Value1: number; //常量值Int
	readonly Value2: number; //常量值Float
	readonly Value3: number[][]; //常量值Int数组
	readonly Value4: number[]; //常量值Float数组
	readonly Value5: string; //常量值字符串
	readonly Value6: string[]; //常量值字符数组
}
export const Constant_constant: { readonly [index: string]: IConstant_constantRow } = {};
export const Constant_constant_ID: { readonly [index: string]: IConstant_constantRow[] } = {};
export const Constant_constant_Value1: { readonly [index: string]: IConstant_constantRow[] } = {};
/* table[Core_Core] define:  */
export interface ICore_CoreRow {
	readonly ID: number; //ID
	readonly IsCore: number; //技能类型
	readonly Name: string; //核心名称
	readonly MinionType: number; //小兵类型
	readonly quality: number; //品质
	readonly Detail: string; //描述
	readonly NeedLevel: number; //需求等级
	readonly SkillRange: number[][]; //技能释放范围
	readonly SkillCDTag: number; //技能冷却时间
	readonly SkillCDMin: number; //技能冷却最小值
	readonly Res: string; //核心ICON
	readonly Model: string; //展示模型
	readonly model2: string; //置灰显示
	readonly CountSpeed: number; //连发间隔
}
export const Core_Core: { readonly [index: string]: ICore_CoreRow } = {};
export const Core_Core_ID: { readonly [index: string]: ICore_CoreRow[] } = {};
/* table[Core_CoreLevel] define:  */
export interface ICore_CoreLevelRow {
	readonly ID: number; //ID
	readonly Name: string; //核心名称
	readonly Level: number; //等级
	readonly CriticalDamage: number[][]; //增加暴击伤害
	readonly LevelCost: number[][]; //升级花费
	readonly Attr1: number[][]; //技能属性1
	readonly Attr2: number[][]; //技能属性2
	readonly Attr3: number[][]; //技能属性3
	readonly EffectName: string; //效果名称
	readonly UnlockEffect: number[][]; //升级效果
	readonly EffectShow: number[]; //升级效果显示
	readonly EffectDesc1: string; //效果描述1
	readonly EffectDesc2: string; //效果描述2
}
export const Core_CoreLevel: { readonly [index: string]: ICore_CoreLevelRow } = {};
export const Core_CoreLevel_ID: { readonly [index: string]: ICore_CoreLevelRow[] } = {};
/* table[Core_CoreSkin] define:  */
export interface ICore_CoreSkinRow {
	readonly ID: number; //ID
	readonly CoreName: string; //皮肤名称
	readonly Quality: number; //皮肤品质
	readonly SkinRes: string; //皮肤资源
	readonly SkillID: number; //关联技能
	readonly DefaultShow: number; //默认显示
	readonly Sort: number; //排序
}
export const Core_CoreSkin: { readonly [index: string]: ICore_CoreSkinRow } = {};
export const Core_CoreSkin_ID: { readonly [index: string]: ICore_CoreSkinRow[] } = {};
/* table[Core_CoreSkinLevel] define:  */
export interface ICore_CoreSkinLevelRow {
	readonly ID: number; //ID
	readonly CoreName: string; //皮肤名称
	readonly Skin_id: number; //关联ID
	readonly Stage: number; //星级
	readonly BaseAttr: number[][]; //基础属性加成
	readonly SPAttr: number[][]; //特殊属性加成
	readonly UnlockCard: number[][]; //解锁选项卡
	readonly SkillAttr: number[][]; //技能属性
	readonly SkillName: string; //技能名
	readonly SkillDesc: string; //技能描述
	readonly Cost: number[][]; //解锁消耗
	readonly CostReplace: number[][]; //升星消耗替代
}
export const Core_CoreSkinLevel: { readonly [index: string]: ICore_CoreSkinLevelRow } = {};
export const Core_CoreSkinLevel_ID: { readonly [index: string]: ICore_CoreSkinLevelRow[] } = {};
export const Core_CoreSkinLevel_Skin_id: { readonly [index: string]: ICore_CoreSkinLevelRow[] } = {};
export const Core_CoreSkinLevel_Stage: { readonly [index: string]: ICore_CoreSkinLevelRow[] } = {};
/* table[DailyRecharge_DailyRecharge] define:  */
export interface IDailyRecharge_DailyRechargeRow {
	readonly ID: number; //ID
	readonly GearType: number; //档位类型
	readonly days: number; //第几天
	readonly RechargeNeed: number; //所需充值数量
	readonly reward: number[][]; //奖励
}
export const DailyRecharge_DailyRecharge: { readonly [index: string]: IDailyRecharge_DailyRechargeRow } = {};
export const DailyRecharge_DailyRecharge_ID: { readonly [index: string]: IDailyRecharge_DailyRechargeRow[] } = {};
/* table[DailyRecharge_DailyAccumulate] define:  */
export interface IDailyRecharge_DailyAccumulateRow {
	readonly ID: number; //ID
	readonly GearType: number; //档位类型
	readonly days: number; //累计天数
	readonly reward: number[][]; //奖励
}
export const DailyRecharge_DailyAccumulate: { readonly [index: string]: IDailyRecharge_DailyAccumulateRow } = {};
export const DailyRecharge_DailyAccumulate_ID: { readonly [index: string]: IDailyRecharge_DailyAccumulateRow[] } = {};
/* table[DailyRecharge_AccumulateRecharge] define:  */
export interface IDailyRecharge_AccumulateRechargeRow {
	readonly ID: number; //ID
	readonly RechargeNeed: number; //所需充值数量
	readonly reward: number[][]; //奖励
}
export const DailyRecharge_AccumulateRecharge: { readonly [index: string]: IDailyRecharge_AccumulateRechargeRow } = {};
export const DailyRecharge_AccumulateRecharge_ID: { readonly [index: string]: IDailyRecharge_AccumulateRechargeRow[] } = {};
/* table[DailyRecharge_WarPlan] define:  */
export interface IDailyRecharge_WarPlanRow {
	readonly ID: number; //ID
	readonly days: number; //第几天
	readonly Reward1: number[][]; //免费奖励
	readonly Reward2: number[][]; //付费奖励
	readonly SignInCost: number[][]; //补签花费
}
export const DailyRecharge_WarPlan: { readonly [index: string]: IDailyRecharge_WarPlanRow } = {};
export const DailyRecharge_WarPlan_ID: { readonly [index: string]: IDailyRecharge_WarPlanRow[] } = {};
/* table[Drop_Drop] define:  */
export interface IDrop_DropRow {
	readonly Index: number; //索引
	readonly BootyID: number; //奖励ID
	readonly BootyType: number; //奖励类型
	readonly RandParam: number; //概率
	readonly ItemID: number; //奖励物品ID
	readonly ItemCnt: number; //奖励物品个数
	readonly ItemParam: number; //奖励参数
	readonly BootyItemType: number; //奖励类型
	readonly MinLevel: number; //最低等级
}
export const Drop_Drop: { readonly [index: string]: IDrop_DropRow } = {};
export const Drop_Drop_Index: { readonly [index: string]: IDrop_DropRow[] } = {};
export const Drop_Drop_BootyID: { readonly [index: string]: IDrop_DropRow[] } = {};
/* table[Equip_Forge] define:  */
export interface IEquip_ForgeRow {
	readonly ID: number; //ID
	readonly level: number; //锻造等级
	readonly position: number; //装备部位
	readonly property: number[][]; //属性加成
	readonly expenseitem: number[][]; //锻造消耗
	readonly RoleLevel: number; //需求玩家等级
}
export const Equip_Forge: { readonly [index: string]: IEquip_ForgeRow } = {};
export const Equip_Forge_ID: { readonly [index: string]: IEquip_ForgeRow[] } = {};
export const Equip_Forge_level: { readonly [index: string]: IEquip_ForgeRow[] } = {};
export const Equip_Forge_position: { readonly [index: string]: IEquip_ForgeRow[] } = {};
/* table[Equip_Suit] define:  */
export interface IEquip_SuitRow {
	readonly id: number; //id
	readonly condition: number[][]; //套装条件
	readonly effect: number[][]; //套装效果
	readonly quality: number; //套装品质
	readonly name: string; //套装名称
}
export const Equip_Suit: { readonly [index: string]: IEquip_SuitRow } = {};
export const Equip_Suit_id: { readonly [index: string]: IEquip_SuitRow[] } = {};
/* table[Equip_Equip] define:  */
export interface IEquip_EquipRow {
	readonly id: number; //id
	readonly Position: number; //部位
	readonly stage: number; //装备阶级
	readonly Icon: string; //装备图标
	readonly SchemeID: number; //方案ID
	readonly Name: string; //名称
}
export const Equip_Equip: { readonly [index: string]: IEquip_EquipRow } = {};
export const Equip_Equip_id: { readonly [index: string]: IEquip_EquipRow[] } = {};
export const Equip_Equip_Position: { readonly [index: string]: IEquip_EquipRow[] } = {};
export const Equip_Equip_stage: { readonly [index: string]: IEquip_EquipRow[] } = {};
/* table[Equip_Recast] define:  */
export interface IEquip_RecastRow {
	readonly id: number; //重铸ID
	readonly stage: number; //阶级
	readonly Quality: number; //品质
	readonly Q_Cost: number[][]; //消耗
	readonly C_Cost: number[][]; //洗练消耗
	readonly SchemeID: number[][]; //分解返还道具
}
export const Equip_Recast: { readonly [index: string]: IEquip_RecastRow } = {};
export const Equip_Recast_id: { readonly [index: string]: IEquip_RecastRow[] } = {};
export const Equip_Recast_stage: { readonly [index: string]: IEquip_RecastRow[] } = {};
export const Equip_Recast_Quality: { readonly [index: string]: IEquip_RecastRow[] } = {};
/* table[Equip_EquipPrefix] define:  */
export interface IEquip_EquipPrefixRow {
	readonly id: number; //装备品质
	readonly BasicAttrRatio: number; //基础属性系数
	readonly AddAttrRatio: number; //附加属性系数
	readonly AttrNum: number; //附加属性条数
}
export const Equip_EquipPrefix: { readonly [index: string]: IEquip_EquipPrefixRow } = {};
export const Equip_EquipPrefix_id: { readonly [index: string]: IEquip_EquipPrefixRow[] } = {};
/* table[Equip_AddScheme] define:  */
export interface IEquip_AddSchemeRow {
	readonly id: number; //方案ID
	readonly BasicAttr: number[][]; //基础属性
	readonly AddAttr1: number[][]; //附加属性1
	readonly AddAttr2: number; //附加属性2
	readonly AddAttr3: number; //附加属性3
	readonly AddAttr3Type: number[][]; //附加属性2&3类型
}
export const Equip_AddScheme: { readonly [index: string]: IEquip_AddSchemeRow } = {};
export const Equip_AddScheme_id: { readonly [index: string]: IEquip_AddSchemeRow[] } = {};
/* table[Experience_Experience] define:  */
export interface IExperience_ExperienceRow {
	readonly ID: number; //ID
	readonly LevelName: string; //关卡名称
	readonly functionID: number; //功能表id
	readonly ShowReward: number; //展示道具
	readonly DailyTimes: number; //每日挑战次数
	readonly BuyTimesCost: number[][]; //次数购买花费
	readonly BuyTimeLimit: number; //每日购买次数
}
export const Experience_Experience: { readonly [index: string]: IExperience_ExperienceRow } = {};
export const Experience_Experience_ID: { readonly [index: string]: IExperience_ExperienceRow[] } = {};
/* table[Experience_AbyssReward] define:  */
export interface IExperience_AbyssRewardRow {
	readonly ID: number; //ID
	readonly Level: number; //层数
	readonly Reward: number; //奖励
}
export const Experience_AbyssReward: { readonly [index: string]: IExperience_AbyssRewardRow } = {};
export const Experience_AbyssReward_ID: { readonly [index: string]: IExperience_AbyssRewardRow[] } = {};
/* table[Experience_AbyssLevelGE] define:  */
export interface IExperience_AbyssLevelGERow {
	readonly ID: number; //ID
	readonly type: number; //类型
	readonly level: number; //等级
	readonly name: string; //名字
	readonly desc: string; //描述
	readonly effect: number; //GE效果
	readonly icon: string; //技能icon
}
export const Experience_AbyssLevelGE: { readonly [index: string]: IExperience_AbyssLevelGERow } = {};
export const Experience_AbyssLevelGE_ID: { readonly [index: string]: IExperience_AbyssLevelGERow[] } = {};
/* table[Experience_Constant] define:  */
export interface IExperience_ConstantRow {
	readonly ID: number; //ID
	readonly Value1: number; //常量值Int
	readonly Value2: number; //常量值Float
	readonly Value3: number[][]; //常量值Int数组
	readonly Value4: number[]; //常量值Float数组
	readonly Value5: string; //常量值字符串
}
export const Experience_Constant: { readonly [index: string]: IExperience_ConstantRow } = {};
export const Experience_Constant_ID: { readonly [index: string]: IExperience_ConstantRow[] } = {};
/* table[FirstRecharge_FirstRecharge] define:  */
export interface IFirstRecharge_FirstRechargeRow {
	readonly Id: number; //ID
	readonly RewardType: number; //礼包类型
	readonly Price: number; //购买价格
	readonly Reward: number[][]; //奖励内容
	readonly Openlevel: number; //领取天数
	readonly costid: number; //计费点ID
}
export const FirstRecharge_FirstRecharge: { readonly [index: string]: IFirstRecharge_FirstRechargeRow } = {};
export const FirstRecharge_FirstRecharge_Id: { readonly [index: string]: IFirstRecharge_FirstRechargeRow[] } = {};
export const FirstRecharge_FirstRecharge_costid: { readonly [index: string]: IFirstRecharge_FirstRechargeRow[] } = {};
/* table[FogMaze_Grid] define:  */
export interface IFogMaze_GridRow {
	readonly ID: number; //ID
	readonly Level: number; //关卡
	readonly Content1: number[][]; //第一层内容
	readonly Content2: number[][]; //第二层内容
	readonly Content3: number[][]; //第三层普通内容
	readonly Content4: number[][]; //第三层困难内容
	readonly NextGrid: number[]; //可选格子
}
export const FogMaze_Grid: { readonly [index: string]: IFogMaze_GridRow } = {};
export const FogMaze_Grid_ID: { readonly [index: string]: IFogMaze_GridRow[] } = {};
/* table[FogMaze_Event] define:  */
export interface IFogMaze_EventRow {
	readonly ID: number; //ID
	readonly EventDesc: string; //事件描述
	readonly Select: number[][]; //所含选项
}
export const FogMaze_Event: { readonly [index: string]: IFogMaze_EventRow } = {};
export const FogMaze_Event_ID: { readonly [index: string]: IFogMaze_EventRow[] } = {};
/* table[FogMaze_Monster] define:  */
export interface IFogMaze_MonsterRow {
	readonly ID: number; //ID
	readonly EnemyRandom: number[]; //普通怪物随机池
	readonly EliteNum: number; //精英怪物数量
	readonly BossRandom: number[]; //BOSS随机池
	readonly sceneID: number; //关卡id
	readonly ChooseCard: number; //选项卡4选2次数
}
export const FogMaze_Monster: { readonly [index: string]: IFogMaze_MonsterRow } = {};
export const FogMaze_Monster_ID: { readonly [index: string]: IFogMaze_MonsterRow[] } = {};
/* table[FogMaze_Option] define:  */
export interface IFogMaze_OptionRow {
	readonly ID: number; //ID
	readonly Desc: string; //描述
	readonly EffectDesc: string; //效果描述
	readonly Effect: number[][]; //效果
}
export const FogMaze_Option: { readonly [index: string]: IFogMaze_OptionRow } = {};
export const FogMaze_Option_ID: { readonly [index: string]: IFogMaze_OptionRow[] } = {};
/* table[FogMaze_CapsuleAndAgent] define:  */
export interface IFogMaze_CapsuleAndAgentRow {
	readonly ID: number; //ID
	readonly Type: number; //类型
	readonly Name: string; //名称
	readonly Quality: string; //品质底图
	readonly Desc: string; //描述
	readonly Price: number; //价格
}
export const FogMaze_CapsuleAndAgent: { readonly [index: string]: IFogMaze_CapsuleAndAgentRow } = {};
export const FogMaze_CapsuleAndAgent_ID: { readonly [index: string]: IFogMaze_CapsuleAndAgentRow[] } = {};
export const FogMaze_CapsuleAndAgent_Type: { readonly [index: string]: IFogMaze_CapsuleAndAgentRow[] } = {};
/* table[FogMaze_FogMazeReward] define:  */
export interface IFogMaze_FogMazeRewardRow {
	readonly ID: number; //ID
	readonly Point: number; //积分
	readonly Reward: number[][]; //奖励
}
export const FogMaze_FogMazeReward: { readonly [index: string]: IFogMaze_FogMazeRewardRow } = {};
export const FogMaze_FogMazeReward_ID: { readonly [index: string]: IFogMaze_FogMazeRewardRow[] } = {};
/* table[FogMaze_Constant] define:  */
export interface IFogMaze_ConstantRow {
	readonly ID: number; //ID
	readonly Name: string; //常量名
	readonly value3: number; //常量int数值
	readonly Value1: number[][]; //常量值Int数组
	readonly Value2: number[]; //常量值Int数组2
}
export const FogMaze_Constant: { readonly [index: string]: IFogMaze_ConstantRow } = {};
export const FogMaze_Constant_ID: { readonly [index: string]: IFogMaze_ConstantRow[] } = {};
/* table[formula_formula] define:  */
export interface Iformula_formulaRow {
	readonly Id: number; //公式
	readonly FormulaString: any; //计算公式
	readonly ParamSource1: number; //参数1来源类型
	readonly ParamSource2: number; //参数2来源类型
	readonly ParamSource3: number; //参数3来源类型
	readonly ParamSource4: number; //参数4来源类型
	readonly ParamSource5: number; //参数5来源类型
	readonly ParamSource6: number; //参数6来源类型
}
export const formula_formula: { readonly [index: string]: Iformula_formulaRow } = {};
export const formula_formula_Id: { readonly [index: string]: Iformula_formulaRow[] } = {};
export const formula_formula_FormulaString: { readonly [index: string]: Iformula_formulaRow[] } = {};
/* table[Fuction_function] define:  */
export interface IFuction_functionRow {
	readonly ID: number; //功能ID
	readonly FunctionName: string; //功能名
	readonly condition: number[]; //开放条件
	readonly condition_num: number[]; //开放条件参数
	readonly Desc: string; //功能描述
	readonly icon: string; //功能图标路径
	readonly is_regular: number; //功能投放
	readonly order: number; //预览排序
	readonly is_show: number; //是否显示
	readonly Reward: number[][]; //开放奖励
	readonly AxisXY: number[]; //解锁动画偏移坐标
	readonly text: string; //说明
}
export const Fuction_function: { readonly [index: string]: IFuction_functionRow } = {};
export const Fuction_function_ID: { readonly [index: string]: IFuction_functionRow[] } = {};
/* table[Gem_GemSkill] define:  */
export interface IGem_GemSkillRow {
	readonly ID: number; //宝石词条ID
	readonly SkillDesc: string; //技能描述
	readonly AttrValue: number[]; //基础属性值
	readonly effcttype: number[]; //宝石权能类型
	readonly rate: number; //随机权重
	readonly is_regular: number; //是否投放
}
export const Gem_GemSkill: { readonly [index: string]: IGem_GemSkillRow } = {};
export const Gem_GemSkill_ID: { readonly [index: string]: IGem_GemSkillRow[] } = {};
/* table[Gem_Gem] define:  */
export interface IGem_GemRow {
	readonly ID: number; //主键ID
	readonly quality: number; //品质
	readonly GemDesc: string; //宝石效果描述
	readonly Part: number[]; //部位
	readonly Gem_Type: number; //宝石类型
	readonly Gem_Attr: number[][]; //宝石属性
	readonly Gem_Effect: number; //宝石效果
	readonly EffectSkill: number[]; //生效技能
	readonly rate: number; //随机权重
	readonly is_regular: number; //宝石投放
}
export const Gem_Gem: { readonly [index: string]: IGem_GemRow } = {};
export const Gem_Gem_ID: { readonly [index: string]: IGem_GemRow[] } = {};
/* table[Gem_GemPond] define:  */
export interface IGem_GemPondRow {
	readonly ID: number; //id
	readonly quality: number; //品质
	readonly Part: number; //部位
	readonly GemPool: number[]; //宝石池
}
export const Gem_GemPond: { readonly [index: string]: IGem_GemPondRow } = {};
export const Gem_GemPond_ID: { readonly [index: string]: IGem_GemPondRow[] } = {};
export const Gem_GemPond_quality: { readonly [index: string]: IGem_GemPondRow[] } = {};
export const Gem_GemPond_Part: { readonly [index: string]: IGem_GemPondRow[] } = {};
/* table[GlobalRescue_GlobalRescue] define:  */
export interface IGlobalRescue_GlobalRescueRow {
	readonly ID: number; //ID
	readonly Level: number; //等级
	readonly NeedExp: number; //升级所需经验
	readonly Reward: number; //奖励
}
export const GlobalRescue_GlobalRescue: { readonly [index: string]: IGlobalRescue_GlobalRescueRow } = {};
export const GlobalRescue_GlobalRescue_ID: { readonly [index: string]: IGlobalRescue_GlobalRescueRow[] } = {};
/* table[GlobalRescue_Constant] define:  */
export interface IGlobalRescue_ConstantRow {
	readonly ID: number; //ID
	readonly Name: string; //常量名
	readonly value3: number; //常量int数值
	readonly Value1: number[][]; //常量值Int数组
	readonly Value2: number[]; //常量值Int数组2
}
export const GlobalRescue_Constant: { readonly [index: string]: IGlobalRescue_ConstantRow } = {};
export const GlobalRescue_Constant_ID: { readonly [index: string]: IGlobalRescue_ConstantRow[] } = {};
/* table[GlobalRescue_GlobalRescueTask] define:  */
export interface IGlobalRescue_GlobalRescueTaskRow {
	readonly ID: number; //任务ID
	readonly Type: number; //任务枚举ID
	readonly IsAccumulative: number; //是否可累计
	readonly Value: number[]; //条件参数
	readonly TaskText: string; //任务文本
	readonly TaskAwards: number; //任务奖励
	readonly Is_Regular: number; //是否投放
	readonly boss_id: number; //关联boss
}
export const GlobalRescue_GlobalRescueTask: { readonly [index: string]: IGlobalRescue_GlobalRescueTaskRow } = {};
export const GlobalRescue_GlobalRescueTask_ID: { readonly [index: string]: IGlobalRescue_GlobalRescueTaskRow[] } = {};
export const GlobalRescue_GlobalRescueTask_Type: { readonly [index: string]: IGlobalRescue_GlobalRescueTaskRow[] } = {};
/* table[GlobalRescue_GlobalRescueRank] define:  */
export interface IGlobalRescue_GlobalRescueRankRow {
	readonly ID: number; //ID
	readonly Rank: number[]; //排名区间
	readonly AchieveRewards: number; //奖励
}
export const GlobalRescue_GlobalRescueRank: { readonly [index: string]: IGlobalRescue_GlobalRescueRankRow } = {};
export const GlobalRescue_GlobalRescueRank_ID: { readonly [index: string]: IGlobalRescue_GlobalRescueRankRow[] } = {};
/* table[GlobalRescue_GlobalRescueEffect] define:  */
export interface IGlobalRescue_GlobalRescueEffectRow {
	readonly ID: number; //ID
	readonly type: number; //类型
	readonly res: string; //图标资源
	readonly name: string; //天气名字
	readonly desc1: string; //效果描述1
	readonly desc2: string; //效果描述2
	readonly effect: number[]; //GE效果
	readonly is_regular: number; //是否投放
}
export const GlobalRescue_GlobalRescueEffect: { readonly [index: string]: IGlobalRescue_GlobalRescueEffectRow } = {};
export const GlobalRescue_GlobalRescueEffect_ID: { readonly [index: string]: IGlobalRescue_GlobalRescueEffectRow[] } = {};
/* table[guide_guide] define:  */
export interface Iguide_guideRow {
	readonly ID: number; //ID
	readonly text: string; //文本内容
	readonly sort: number; //排序
	readonly offset: number[]; //引导位置偏移
	readonly options_type: number[]; //触发条件类型
	readonly options_params: string[]; //触发条件参数
	readonly options_values: string[]; //触发条件参数值
	readonly option_check: string[]; //参数检查类型
	readonly guide_mode: number; //引导模式
	readonly model: number; //模型展示
	readonly isMust: number; //是否强制引导
}
export const guide_guide: { readonly [index: string]: Iguide_guideRow } = {};
export const guide_guide_ID: { readonly [index: string]: Iguide_guideRow[] } = {};
/* table[guide_constant] define:  */
export interface Iguide_constantRow {
	readonly ID: number; //ID
	readonly Name: string; //常量名
	readonly Value1: number; //常量值Int
	readonly Value2: number; //结束引导ID
	readonly Value3: number[]; //常量值Int数组
}
export const guide_constant: { readonly [index: string]: Iguide_constantRow } = {};
export const guide_constant_ID: { readonly [index: string]: Iguide_constantRow[] } = {};
/* table[help_help] define:  */
export interface Ihelp_helpRow {
	readonly HelpID: number; //ID
	readonly HelpTitle: string; //标题
	readonly HelpText: string; //文本内容
	readonly IconHelp: string; //资源字段
}
export const help_help: { readonly [index: string]: Ihelp_helpRow } = {};
export const help_help_HelpID: { readonly [index: string]: Ihelp_helpRow[] } = {};
/* table[HongBao_HongBao] define:  */
export interface IHongBao_HongBaoRow {
	readonly ID: number; //ID
	readonly Type1: number; //红包类型
	readonly Type2: number; //达标类型
	readonly Value: number; //类型参数
	readonly Num: number; //红包个数
	readonly Reward: number[][]; //奖励
	readonly ReceiveTime: number; //可领取时间
	readonly SendTime: number; //可发送时间
}
export const HongBao_HongBao: { readonly [index: string]: IHongBao_HongBaoRow } = {};
export const HongBao_HongBao_ID: { readonly [index: string]: IHongBao_HongBaoRow[] } = {};
/* table[HongBao_Type] define:  */
export interface IHongBao_TypeRow {
	readonly ID: number; //类型ID
	readonly Name: string; //红包名称
	readonly Content: string; //红包内容
}
export const HongBao_Type: { readonly [index: string]: IHongBao_TypeRow } = {};
export const HongBao_Type_ID: { readonly [index: string]: IHongBao_TypeRow[] } = {};
/* table[Item_item] define:  */
export interface IItem_itemRow {
	readonly Item_id: number; //道具iD
	readonly I_Type: number; //道具类型
	readonly Name: string; //道具名称
	readonly QualityType: number; //品质类型
	readonly Icon: string; //道具图标
	readonly Desc: string; //道具描述
	readonly SearchID: number; //道具对应id
	readonly Getway: number[][]; //获取途径
	readonly Quality: number; //道具品质
	readonly useparameter: number[][]; //使用效果
	readonly Uselevel: number; //使用等级
	readonly jump: string; //使用跳转
	readonly is_Notice: number; //播报
	readonly MaxStack: number; //最大堆叠
	readonly stage: number; //装备阶段
	readonly EquipAttr: number[][]; //装备基础属性
	readonly Attr: number[][]; //枪械属性词条
	readonly AttrNum: number; //词条数量
	readonly AddAttr: number[]; //装备随机附加属性
	readonly AddAttrValue: number[]; //装备附加属性数值
	readonly position: number; //部位限制
	readonly next_id: number; //升品ID
	readonly UpQuality: number[][]; //升品消耗
	readonly EquipWashCost: number[][]; //装备洗练消耗
	readonly SuitType: number; //芯片套装类型
	readonly SuitDesc1: string; //2件套描述
	readonly SuitDesc2: string; //4件套描述
	readonly ChipAttr: number[]; //芯片基础属性
	readonly ChipExp: number; //芯片转化经验
	readonly AttrUnlockLevel: number[]; //附加属性解锁等级
	readonly GemWashCost: number[][]; //宝石洗练消耗
	readonly red: number; //红点提示
	readonly BreakItem: number[][]; //分解获得物品
}
export const Item_item: { readonly [index: string]: IItem_itemRow } = {};
export const Item_item_Item_id: { readonly [index: string]: IItem_itemRow[] } = {};
export const Item_item_I_Type: { readonly [index: string]: IItem_itemRow[] } = {};
/* table[LevelExp_levelExp] define:  */
export interface ILevelExp_levelExpRow {
	readonly ID: number; //等级
	readonly role_exp: number; //所需经验
	readonly reward: number[][]; //升级奖励
	readonly iconType: number[][]; //解锁icon类型
	readonly UnlockRes: string; //解锁内容icon
	readonly UnlockRewardDesc: string; //解锁内容描述
	readonly PreviewRewardIcon1: string; //内容预览icon1
	readonly PreviewRewardDesc1: string; //功能预览描述1
	readonly PreviewRewardIcon2: string; //内容预览icon2
	readonly PreviewRewardDesc2: string; //功能预览描述2
}
export const LevelExp_levelExp: { readonly [index: string]: ILevelExp_levelExpRow } = {};
export const LevelExp_levelExp_ID: { readonly [index: string]: ILevelExp_levelExpRow[] } = {};
/* table[LevelGiftPack_Levelgiftpack] define:  */
export interface ILevelGiftPack_LevelgiftpackRow {
	readonly ID: number; //id
	readonly Name: string; //礼包名称
	readonly Reward: number[][]; //礼包奖励
	readonly Limit: number; //限购次数
	readonly condition: number; //关卡条件
	readonly price: number[][]; //购买价格
	readonly ShowLevel: number; //等级显示
}
export const LevelGiftPack_Levelgiftpack: { readonly [index: string]: ILevelGiftPack_LevelgiftpackRow } = {};
export const LevelGiftPack_Levelgiftpack_ID: { readonly [index: string]: ILevelGiftPack_LevelgiftpackRow[] } = {};
/* table[Mail_mail] define:  */
export interface IMail_mailRow {
	readonly MailID: number; //邮件ID
	readonly title: string; //邮件标题
	readonly theme: string; //邮件主题
	readonly content: string; //邮件内容
	readonly LimitTime: number; //邮件期限（天）
	readonly prize: number[]; //附件奖励
}
export const Mail_mail: { readonly [index: string]: IMail_mailRow } = {};
export const Mail_mail_MailID: { readonly [index: string]: IMail_mailRow[] } = {};
/* table[Mecha_Mecha] define:  */
export interface IMecha_MechaRow {
	readonly ID: number; //ID
	readonly Name: string; //机甲名称
	readonly QualityType: number; //品质类型
	readonly Quality: number; //机甲品质
	readonly ResModel: string; //机甲资源
	readonly ResICON: string; //机甲ICON
}
export const Mecha_Mecha: { readonly [index: string]: IMecha_MechaRow } = {};
export const Mecha_Mecha_ID: { readonly [index: string]: IMecha_MechaRow[] } = {};
/* table[Mecha_MechaStarLevel] define:  */
export interface IMecha_MechaStarLevelRow {
	readonly ID: number; //ID
	readonly Name: string; //机甲名称
	readonly Star: number; //星级
	readonly MechaAttr: number[][]; //机甲属性
	readonly Skill: number[]; //持有技能
	readonly StarCost: number[][]; //升星消耗
	readonly CostReplace: number[][]; //升星消耗替代
}
export const Mecha_MechaStarLevel: { readonly [index: string]: IMecha_MechaStarLevelRow } = {};
export const Mecha_MechaStarLevel_ID: { readonly [index: string]: IMecha_MechaStarLevelRow[] } = {};
/* table[Mecha_MechaLevel] define:  */
export interface IMecha_MechaLevelRow {
	readonly ID: number; //ID
	readonly Level: number; //等级
	readonly Attr: number[][]; //属性
	readonly LevelCost: number[][]; //升级花费
}
export const Mecha_MechaLevel: { readonly [index: string]: IMecha_MechaLevelRow } = {};
export const Mecha_MechaLevel_ID: { readonly [index: string]: IMecha_MechaLevelRow[] } = {};
/* table[Mecha_MechaSkill] define:  */
export interface IMecha_MechaSkillRow {
	readonly ID: number; //ID
	readonly Name: string; //所属机甲
	readonly MechaID: number; //所属机甲id
	readonly SkillType: number; //技能类型
	readonly SkillName: string; //技能名称
	readonly UnlockLevel: number; //技能解锁星级
	readonly SkillLevelLimit: number; //技能等级上限
	readonly SkillDesc: string; //技能描述
	readonly SkillValue1: number[]; //技能数值1
	readonly LevelCost: number[][]; //技能升级消耗
}
export const Mecha_MechaSkill: { readonly [index: string]: IMecha_MechaSkillRow } = {};
export const Mecha_MechaSkill_ID: { readonly [index: string]: IMecha_MechaSkillRow[] } = {};
export const Mecha_MechaSkill_MechaID: { readonly [index: string]: IMecha_MechaSkillRow[] } = {};
/* table[Mecha_ChipSuit] define:  */
export interface IMecha_ChipSuitRow {
	readonly ID: number; //ID
	readonly condition: number[][]; //套装条件
	readonly effect: number[][]; //套装效果
}
export const Mecha_ChipSuit: { readonly [index: string]: IMecha_ChipSuitRow } = {};
export const Mecha_ChipSuit_ID: { readonly [index: string]: IMecha_ChipSuitRow[] } = {};
/* table[Mecha_ChipLevel] define:  */
export interface IMecha_ChipLevelRow {
	readonly ID: number; //ID
	readonly Level: number; //等级
	readonly Value: number; //基础属性数值
	readonly NeedExp: number; //升级所需经验
}
export const Mecha_ChipLevel: { readonly [index: string]: IMecha_ChipLevelRow } = {};
export const Mecha_ChipLevel_ID: { readonly [index: string]: IMecha_ChipLevelRow[] } = {};
/* table[Mecha_ChipAttach] define:  */
export interface IMecha_ChipAttachRow {
	readonly ID: number; //ID
	readonly AttachAttr: number[][]; //芯片附加属性
}
export const Mecha_ChipAttach: { readonly [index: string]: IMecha_ChipAttachRow } = {};
export const Mecha_ChipAttach_ID: { readonly [index: string]: IMecha_ChipAttachRow[] } = {};
/* table[Message_mes] define:  */
export interface IMessage_mesRow {
	readonly id: number; //文本id
	readonly message_type: number; //消息类型
	readonly message_range_type: number; //消息模块
	readonly message_zh_CN: string; //中文文本
}
export const Message_mes: { readonly [index: string]: IMessage_mesRow } = {};
export const Message_mes_id: { readonly [index: string]: IMessage_mesRow[] } = {};
/* table[ModelUpgrade_ModelUpgrade] define:  */
export interface IModelUpgrade_ModelUpgradeRow {
	readonly ID: number; //ID
	readonly ModelID: number; //单位ID
	readonly UnlockLV: number; //解锁等级
	readonly Cost: string[]; //升级消耗
	readonly LvupParam: string[]; //单位升级属性
	readonly Desc: string; //升级效果描述
	readonly PublicParam: string[]; //公共升级属性
}
export const ModelUpgrade_ModelUpgrade: { readonly [index: string]: IModelUpgrade_ModelUpgradeRow } = {};
export const ModelUpgrade_ModelUpgrade_ID: { readonly [index: string]: IModelUpgrade_ModelUpgradeRow[] } = {};
/* table[Monster_Monster] define:  */
export interface IMonster_MonsterRow {
	readonly id: number; //ID
	readonly MonsterName: string; //怪物名称
	readonly ID1: number; //ID1
	readonly ID2: number; //newID
	readonly MonsterType: number; //怪物类型
	readonly PosType: number; //兵种优先放置的位置
	readonly BasicHp: number; //基础血量
	readonly BasicAttack: number; //基础攻击力
	readonly AttrType2: number[]; //特殊属性ID
	readonly AttrValue2: number[]; //特殊属性初始数值
	readonly SkillID: number[]; //技能组ID
	readonly UnlockLv: number; //队伍等级解锁条件
	readonly UnlockLevelID: number; //解锁关卡ID
	readonly DeathSound: string; //死亡音效
	readonly GameExp: number; //局内掉落经验
	readonly Avatar: string; //剪影头像
	readonly Model: string; //模型ID
	readonly ATKActionTime: number; //单位攻击动作时间（ms）
	readonly moveType: number; //移动类型
	readonly moveParams: number[]; //移动参数
	readonly Scale: number; //骨骼缩放
	readonly illustratedScale: number; //图鉴骨骼缩放
	readonly colliderType: number; //碰撞盒类型
	readonly colliderParams: number[]; //碰撞盒参数
	readonly MonsterDescribe: string; //怪物描述
	readonly CollectReward: number[][]; //研究所奖励
	readonly SuggestSkill: number[]; //推荐技能
	readonly enemypos: number[]; //初始敌人位置
}
export const Monster_Monster: { readonly [index: string]: IMonster_MonsterRow } = {};
export const Monster_Monster_id: { readonly [index: string]: IMonster_MonsterRow[] } = {};
export const Monster_Monster_ID1: { readonly [index: string]: IMonster_MonsterRow[] } = {};
/* table[MonthCard_MonthCard] define:  */
export interface IMonthCard_MonthCardRow {
	readonly ID: number; //ID
	readonly CardName: string; //月卡名称
	readonly PrivilegeCard: number[][]; //月卡拥有权限
	readonly DuartionDays: number; //持续时间
	readonly ImmediatelyAward: number[][]; //立即获得的奖励
	readonly DailyAward: number[][]; //每日奖励
	readonly ActivityID: number; //活动ID
	readonly MailID: number; //邮件ID
}
export const MonthCard_MonthCard: { readonly [index: string]: IMonthCard_MonthCardRow } = {};
export const MonthCard_MonthCard_ID: { readonly [index: string]: IMonthCard_MonthCardRow[] } = {};
/* table[Name_name] define:  */
export interface IName_nameRow {
	readonly ID: number; //ID
	readonly Txt_type: number; //文本类型
	readonly content: string; //文本内容
}
export const Name_name: { readonly [index: string]: IName_nameRow } = {};
export const Name_name_ID: { readonly [index: string]: IName_nameRow[] } = {};
export const Name_name_Txt_type: { readonly [index: string]: IName_nameRow[] } = {};
/* table[Notice_Notice] define:  */
export interface INotice_NoticeRow {
	readonly ID: number; //id
	readonly Name: string; //模块
	readonly context: string; //公告内容
	readonly lock: number[][]; //解锁条件
	readonly prioritize: number; //优先级
}
export const Notice_Notice: { readonly [index: string]: INotice_NoticeRow } = {};
export const Notice_Notice_ID: { readonly [index: string]: INotice_NoticeRow[] } = {};
/* table[PassReward_PassReward] define:  */
export interface IPassReward_PassRewardRow {
	readonly ID: number; //ID
	readonly Stage: string; //特惠名称
	readonly ActivityID: number; //活动ID
	readonly BuyType: number; //购买类型
	readonly Cost: number[][]; //购买价格
	readonly cost_id: number; //计费点ID
}
export const PassReward_PassReward: { readonly [index: string]: IPassReward_PassRewardRow } = {};
export const PassReward_PassReward_ID: { readonly [index: string]: IPassReward_PassRewardRow[] } = {};
export const PassReward_PassReward_cost_id: { readonly [index: string]: IPassReward_PassRewardRow[] } = {};
/* table[PassReward_PassLevel] define:  */
export interface IPassReward_PassLevelRow {
	readonly ID: number; //ID
	readonly PassType: number; //类型
	readonly Stage: number; //等级
	readonly LevelType: number; //升级方式
	readonly NeedExp: number; //升级所需经验
	readonly Reward1: number[][]; //免费奖励
	readonly Reward2: number[][]; //星级奖励
	readonly Reward3: number[][]; //至尊奖励
}
export const PassReward_PassLevel: { readonly [index: string]: IPassReward_PassLevelRow } = {};
export const PassReward_PassLevel_ID: { readonly [index: string]: IPassReward_PassLevelRow[] } = {};
export const PassReward_PassLevel_PassType: { readonly [index: string]: IPassReward_PassLevelRow[] } = {};
/* table[Playerinfo_Avata] define:  */
export interface IPlayerinfo_AvataRow {
	readonly AvatarId: number; //ID
	readonly AvatarName: string; //头像名称
	readonly AvatarRes: string; //头像资源
	readonly Condition: number[][]; //解锁条件
	readonly Default: number; //是否默认头像
	readonly Lockdesc: string; //解锁条件说明
}
export const Playerinfo_Avata: { readonly [index: string]: IPlayerinfo_AvataRow } = {};
export const Playerinfo_Avata_AvatarId: { readonly [index: string]: IPlayerinfo_AvataRow[] } = {};
/* table[Playerinfo_AvataKuang] define:  */
export interface IPlayerinfo_AvataKuangRow {
	readonly AvatarId: number; //ID
	readonly KuangName: string; //头像框名称
	readonly KuangRes: string; //头像框资源
	readonly Condition: number[][]; //解锁消耗
	readonly Default: number; //是否默认头像框
	readonly LimitTime: number; //限定时间
}
export const Playerinfo_AvataKuang: { readonly [index: string]: IPlayerinfo_AvataKuangRow } = {};
export const Playerinfo_AvataKuang_AvatarId: { readonly [index: string]: IPlayerinfo_AvataKuangRow[] } = {};
/* table[Playerinfo_ChatBG] define:  */
export interface IPlayerinfo_ChatBGRow {
	readonly AvatarId: number; //ID
	readonly ChatbgName: string; //聊天框名称
	readonly ChatbgRes: string; //聊天框资源
	readonly Condition: number[][]; //解锁消耗
	readonly Default: number; //是否默认头像框
	readonly LimitTime: number; //限定时间
	readonly Attr: number[][]; //附加属性
}
export const Playerinfo_ChatBG: { readonly [index: string]: IPlayerinfo_ChatBGRow } = {};
export const Playerinfo_ChatBG_AvatarId: { readonly [index: string]: IPlayerinfo_ChatBGRow[] } = {};
/* table[Playerinfo_Title] define:  */
export interface IPlayerinfo_TitleRow {
	readonly AvatarId: number; //ID
	readonly TitleName: string; //称号名称
	readonly TitleRes: string; //称号资源
	readonly Condition: number[][]; //解锁条件
	readonly Attr: number[][]; //附加属性
	readonly desc: string; //获取描述
	readonly LimitTime: number; //限定时间
}
export const Playerinfo_Title: { readonly [index: string]: IPlayerinfo_TitleRow } = {};
export const Playerinfo_Title_AvatarId: { readonly [index: string]: IPlayerinfo_TitleRow[] } = {};
/* table[Price_price] define:  */
export interface IPrice_priceRow {
	readonly ID: number; //id
	readonly Name: string; //名字
	readonly Price: number; //购买价格
	readonly Recharge_type: number; //购买成功反馈
}
export const Price_price: { readonly [index: string]: IPrice_priceRow } = {};
export const Price_price_ID: { readonly [index: string]: IPrice_priceRow[] } = {};
/* table[Quality_quality] define:  */
export interface IQuality_qualityRow {
	readonly ID: number; //ID
	readonly QualityType: number; //类型
	readonly Quality: number; //品阶
	readonly Name: string; //品质名称
	readonly QualityColor: string; //品质字色号
	readonly QualityBg: string; //品质底框
	readonly QuityBigPic: string; //品质大底图
	readonly QualityDiFrame: string; //道具框底图
	readonly QualityFrame: string; //道具框图
	readonly QualityLogo: string; //道具框装饰图
	readonly QualityString: string; //品质文本
}
export const Quality_quality: { readonly [index: string]: IQuality_qualityRow } = {};
export const Quality_quality_ID: { readonly [index: string]: IQuality_qualityRow[] } = {};
export const Quality_quality_QualityType: { readonly [index: string]: IQuality_qualityRow[] } = {};
export const Quality_quality_Quality: { readonly [index: string]: IQuality_qualityRow[] } = {};
/* table[RandomEvent_RandomEvent] define:  */
export interface IRandomEvent_RandomEventRow {
	readonly ID: number; //事件ID
	readonly Eventtype: number; //事件类型
	readonly Person: string; //对话人物
	readonly Story: string; //故事内容
	readonly reward_1: number[][]; //事件奖励
	readonly price: number[][]; //购买价格
	readonly reward_2: number[][]; //拒绝奖励
}
export const RandomEvent_RandomEvent: { readonly [index: string]: IRandomEvent_RandomEventRow } = {};
export const RandomEvent_RandomEvent_ID: { readonly [index: string]: IRandomEvent_RandomEventRow[] } = {};
export const RandomEvent_RandomEvent_Eventtype: { readonly [index: string]: IRandomEvent_RandomEventRow[] } = {};
/* table[Rank_Rank] define:  */
export interface IRank_RankRow {
	readonly ID: number; //ID
	readonly RankType: number; //排行榜类型
	readonly Rank: number[]; //排名区间
	readonly AchieveRewards: number[][]; //奖励
}
export const Rank_Rank: { readonly [index: string]: IRank_RankRow } = {};
export const Rank_Rank_ID: { readonly [index: string]: IRank_RankRow[] } = {};
export const Rank_Rank_RankType: { readonly [index: string]: IRank_RankRow[] } = {};
/* table[Rank_RankReward] define:  */
export interface IRank_RankRewardRow {
	readonly ID: number; //ID
	readonly LevelProgress: number[]; //关卡进度
	readonly AchieveRewards: number[][]; //奖励
}
export const Rank_RankReward: { readonly [index: string]: IRank_RankRewardRow } = {};
export const Rank_RankReward_ID: { readonly [index: string]: IRank_RankRewardRow[] } = {};
/* table[Recharge_Recharge] define:  */
export interface IRecharge_RechargeRow {
	readonly ID: number; //项目ID
	readonly Name: string; //项目名称
	readonly desc: number; //说明
	readonly icon: string; //图片
	readonly num: number; //充值额度
	readonly RewardNum: number; //奖励数量
	readonly Gift: number; //充值赠送
}
export const Recharge_Recharge: { readonly [index: string]: IRecharge_RechargeRow } = {};
export const Recharge_Recharge_ID: { readonly [index: string]: IRecharge_RechargeRow[] } = {};
/* table[Recruit_Recruit] define:  */
export interface IRecruit_RecruitRow {
	readonly autoid: number; //奖励ID
	readonly LuckyType: number; //奖池
	readonly Reward: number[][]; //道具
	readonly Rate: number; //权重
	readonly is_show: number; //是否有跑马灯
	readonly TextColor: string; //概率公示字体色号
}
export const Recruit_Recruit: { readonly [index: string]: IRecruit_RecruitRow } = {};
export const Recruit_Recruit_autoid: { readonly [index: string]: IRecruit_RecruitRow[] } = {};
export const Recruit_Recruit_LuckyType: { readonly [index: string]: IRecruit_RecruitRow[] } = {};
/* table[Recruit_Constant] define:  */
export interface IRecruit_ConstantRow {
	readonly ID: number; //ID
	readonly Name: string; //常量名
	readonly value3: number; //常量int数值
	readonly Value1: number[][]; //常量值Int数组
	readonly Value2: number[]; //常量值Int数组2
}
export const Recruit_Constant: { readonly [index: string]: IRecruit_ConstantRow } = {};
export const Recruit_Constant_ID: { readonly [index: string]: IRecruit_ConstantRow[] } = {};
/* table[Resources_Resources] define:  */
export interface IResources_ResourcesRow {
	readonly id: number; //ID
	readonly desc: string; //描述
	readonly type: number; //类型
	readonly Res: string; //资源
}
export const Resources_Resources: { readonly [index: string]: IResources_ResourcesRow } = {};
export const Resources_Resources_id: { readonly [index: string]: IResources_ResourcesRow[] } = {};
/* table[Scene_Scene] define:  */
export interface IScene_SceneRow {
	readonly Scene_id: number; //ID
	readonly Scene_type: number; //关卡类型
	readonly ChapterID: number; //章节ID
	readonly ChapterName: string; //章节名称
	readonly InteriorID: number; //子ID
	readonly NormalACDropGroup: number; //常态选项卡组
	readonly LuckyACDropGroup: number; //幸运选项卡组
	readonly enemyatk: number; //敌人攻击系数(百分比)
	readonly enemyhp: number; //敌人生命系数(百分比)
	readonly enemyatk1: number; //敌人攻击系数(百分比)
	readonly enemyhp1: number; //敌人生命系数(百分比)
	readonly enemyatk2: number; //敌人攻击系数(百分比)
	readonly enemyhp2: number; //敌人生命系数(百分比)
	readonly ActionCardTemplate: number; //关卡行为卡模板
	readonly scene_order: number; //关卡序号
	readonly Sub_type: number; //关卡难度类型
	readonly initialenemies: number[]; //初始敌人列表
	readonly enemypos: number[]; //初始敌人位置
	readonly Scene_name: string; //关卡名称
	readonly LevelBG: string; //关卡小背景图
	readonly time: number; //关卡限时
	readonly scene_no: string; //资源编号
	readonly enemylist: number[]; //敌方单位展示
	readonly is_challenge: number; //是否挑战关
	readonly Rank_reward: number; //关卡记录奖励
	readonly is_boss: number; //是否boss关
	readonly UnitChooseWaves: number[]; //小兵三选一触发波次
	readonly drop_item: number; //关卡掉落（参与奖励）
	readonly prize1: number; //1星奖励
	readonly prize2: number; //2星奖励
	readonly prize3: number; //3星奖励
	readonly SpecialReward: number[][]; //特殊节点奖励
	readonly TeamReward: number[][]; //组队通关奖励
	readonly GameExp: number[]; //局内升级经验
	readonly RewardLimit: number; //薪火之证获得上限
	readonly GetGold: number; //挂机金币收益/时
	readonly Reward_Show: number[][]; //关卡奖励预览
	readonly GetBook: number; //挂机技能手册收益/时
	readonly drop_id: number; //掉落ID
	readonly PowerNeed: number; //快速通关战力
	readonly JYhpBar: number; //局内精英血条数
	readonly BossHpBar: number; //局内首领血条数
	readonly cost: number[][]; //寰球门票消耗
	readonly onlock: number; //寰球解锁
}
export const Scene_Scene: { readonly [index: string]: IScene_SceneRow } = {};
export const Scene_Scene_Scene_id: { readonly [index: string]: IScene_SceneRow[] } = {};
export const Scene_Scene_Scene_type: { readonly [index: string]: IScene_SceneRow[] } = {};
export const Scene_Scene_scene_order: { readonly [index: string]: IScene_SceneRow[] } = {};
/* table[Scene_Waves] define:  */
export interface IScene_WavesRow {
	readonly wave_id: number; //波次ID
	readonly Scene_id: number; //关卡ID
	readonly wave: number; //波数
	readonly time: number; //初始时间
	readonly enemy_id: number; //怪物ID
	readonly enemy_qty: number; //出怪总数量
	readonly enemy_num: number; //单次出怪数量
	readonly time_lag: number; //出怪间隔
	readonly enemy_atk: number; //敌人攻击系数(百分比)
	readonly enemy_hp: number; //敌人生命系数(百分比)
	readonly addType: number; //加成类型
	readonly type: number; //类型
	readonly road: number[]; //刷新赛道
	readonly finishgold: number; //波次金币奖励
	readonly finishdrop: number; //波次掉落奖励
	readonly finishdrop2: number; //波次掉落奖励2
	readonly finishdrop3: number; //波次掉落奖励3
	readonly MonsterNunRangeRatio: number; //怪物数量波动系数（万分比）
	readonly TriggerTurntable: number; //触发转盘
}
export const Scene_Waves: { readonly [index: string]: IScene_WavesRow } = {};
export const Scene_Waves_wave_id: { readonly [index: string]: IScene_WavesRow[] } = {};
export const Scene_Waves_Scene_id: { readonly [index: string]: IScene_WavesRow[] } = {};
/* table[Scene_Leveldrop] define:  */
export interface IScene_LeveldropRow {
	readonly wave_id: number; //局内等级ID
	readonly drop1: number[][]; //经验系数
	readonly drop2: number[][]; //金币系数
	readonly drop3: number[][]; //装备图纸系数
	readonly drop4: number[][]; //技能手册系数
	readonly drop5: number[][]; //宝石系数
	readonly drop6: number[][]; //装备宝箱系数
	readonly drop7: number[][]; //枪械图纸系数
	readonly drop8: number[][]; //小兵手册系数
	readonly drop9: number[][]; //招募令系数
}
export const Scene_Leveldrop: { readonly [index: string]: IScene_LeveldropRow } = {};
export const Scene_Leveldrop_wave_id: { readonly [index: string]: IScene_LeveldropRow[] } = {};
/* table[SevenDaysReward_Task] define:  */
export interface ISevenDaysReward_TaskRow {
	readonly ID: number; //任务ID
	readonly categories: number; //任务类型
	readonly days: number; //天数
	readonly text: string; //任务文本
	readonly request: number; //条件参数值
	readonly reward: number[][]; //奖励活跃度
	readonly GuideType: number; //跳转类型
	readonly IsAccumulative: number; //是否可累计
	readonly Delivery: number; //功能投放
}
export const SevenDaysReward_Task: { readonly [index: string]: ISevenDaysReward_TaskRow } = {};
export const SevenDaysReward_Task_ID: { readonly [index: string]: ISevenDaysReward_TaskRow[] } = {};
export const SevenDaysReward_Task_categories: { readonly [index: string]: ISevenDaysReward_TaskRow[] } = {};
/* table[SevenDaysReward_Active] define:  */
export interface ISevenDaysReward_ActiveRow {
	readonly ID: number; //ID
	readonly ActiveNum: number; //活跃达标值
	readonly reward: number[][]; //奖励
}
export const SevenDaysReward_Active: { readonly [index: string]: ISevenDaysReward_ActiveRow } = {};
export const SevenDaysReward_Active_ID: { readonly [index: string]: ISevenDaysReward_ActiveRow[] } = {};
/* table[Shop_shop] define:  */
export interface IShop_shopRow {
	readonly ID: number; //商品ID
	readonly shoptype: number; //商店类型
	readonly Buytype: number; //购买类型
	readonly item: number[][]; //售卖道具
	readonly CurrencyNum: number[][]; //购买价格
	readonly Buytimestype: number[][]; //限购类型
	readonly Buytimes: number; //限购数量
	readonly sort: number; //商品排序
	readonly is_regular: number; //是否投放
	readonly tage: number; //折扣标签
	readonly profit_func: number; //功能解锁
	readonly condition: number[][]; //解锁条件
}
export const Shop_shop: { readonly [index: string]: IShop_shopRow } = {};
export const Shop_shop_ID: { readonly [index: string]: IShop_shopRow[] } = {};
export const Shop_shop_shoptype: { readonly [index: string]: IShop_shopRow[] } = {};
/* table[signin_daily] define:  */
export interface Isignin_dailyRow {
	readonly Day: number; //天数
	readonly Goods: number[][]; //奖励物品
}
export const signin_daily: { readonly [index: string]: Isignin_dailyRow } = {};
export const signin_daily_Day: { readonly [index: string]: Isignin_dailyRow[] } = {};
/* table[Skill_Skill] define:  */
export interface ISkill_SkillRow {
	readonly ID: number; //技能ID
	readonly Name: string; //技能名称
	readonly skilltype: number; //技能类型
	readonly Probability: number; //触发概率
	readonly SkillGE: number[][]; //GE技能信息ID
	readonly SkillCDTag: number; //技能冷却时间
	readonly skillicon: string; //技能图标
	readonly Desc: string; //技能描述
}
export const Skill_Skill: { readonly [index: string]: ISkill_SkillRow } = {};
export const Skill_Skill_ID: { readonly [index: string]: ISkill_SkillRow[] } = {};
/* table[Skin_Skin] define:  */
export interface ISkin_SkinRow {
	readonly ID: number; //ID
	readonly SkinName: string; //皮肤名称
	readonly Quality: number; //皮肤品质
	readonly SkinRes: string; //皮肤资源
	readonly SkillID: number; //关联技能
	readonly SkillIconRes: string; //技能图标
	readonly LockAvata: number; //解锁头像
	readonly DefaultShow: number; //默认显示
	readonly Sort: number; //排序
}
export const Skin_Skin: { readonly [index: string]: ISkin_SkinRow } = {};
export const Skin_Skin_ID: { readonly [index: string]: ISkin_SkinRow[] } = {};
/* table[Skin_SkinLevel] define:  */
export interface ISkin_SkinLevelRow {
	readonly ID: number; //ID
	readonly SkinName: string; //皮肤名称
	readonly Skin_id: number; //关联ID
	readonly Stage: number; //星级
	readonly BaseAttr: number[][]; //基础属性加成
	readonly UnlockSkill: number[][]; //解锁技能
	readonly SkillAttr: number[][]; //技能属性
	readonly SkillName: string; //技能名
	readonly SkillDesc: string; //技能描述
	readonly Cost: number[][]; //解锁消耗
	readonly CostReplace: number[][]; //升星消耗替代
}
export const Skin_SkinLevel: { readonly [index: string]: ISkin_SkinLevelRow } = {};
export const Skin_SkinLevel_ID: { readonly [index: string]: ISkin_SkinLevelRow[] } = {};
export const Skin_SkinLevel_Skin_id: { readonly [index: string]: ISkin_SkinLevelRow[] } = {};
export const Skin_SkinLevel_Stage: { readonly [index: string]: ISkin_SkinLevelRow[] } = {};
/* table[Soldier_Soldier] define:  */
export interface ISoldier_SoldierRow {
	readonly ID: number; //ID
	readonly Name: string; //佣兵名称
	readonly QuityType: number; //品质类型
	readonly StartQuity: number; //初始品质
	readonly Res: string; //佣兵ICON
}
export const Soldier_Soldier: { readonly [index: string]: ISoldier_SoldierRow } = {};
export const Soldier_Soldier_ID: { readonly [index: string]: ISoldier_SoldierRow[] } = {};
/* table[Soldier_SoldierQuity] define:  */
export interface ISoldier_SoldierQuityRow {
	readonly ID: number; //ID
	readonly Name: string; //佣兵名称
	readonly QuityType: number; //品质类型
	readonly Quity: number; //品质
	readonly InheritAtk: number[][]; //继承攻击
	readonly PlayerAttr: number[][]; //主角加成
	readonly Skill: number[]; //持有技能
	readonly QuityCost: number[][]; //升品消耗
}
export const Soldier_SoldierQuity: { readonly [index: string]: ISoldier_SoldierQuityRow } = {};
export const Soldier_SoldierQuity_ID: { readonly [index: string]: ISoldier_SoldierQuityRow[] } = {};
/* table[Soldier_SoldierSkill] define:  */
export interface ISoldier_SoldierSkillRow {
	readonly ID: number; //ID
	readonly Name: string; //所属佣兵
	readonly SkillName: string; //技能名称
	readonly SkillDesc: string; //技能描述
	readonly Res: string; //技能ICON
}
export const Soldier_SoldierSkill: { readonly [index: string]: ISoldier_SoldierSkillRow } = {};
export const Soldier_SoldierSkill_ID: { readonly [index: string]: ISoldier_SoldierSkillRow[] } = {};
/* table[Soldier_SoldierLevel] define:  */
export interface ISoldier_SoldierLevelRow {
	readonly ID: number; //ID
	readonly Level: number; //等级
	readonly Attr: number[][]; //属性
	readonly LevelCost: number[][]; //升级花费
}
export const Soldier_SoldierLevel: { readonly [index: string]: ISoldier_SoldierLevelRow } = {};
export const Soldier_SoldierLevel_ID: { readonly [index: string]: ISoldier_SoldierLevelRow[] } = {};
/* table[Spear_TechUp] define:  */
export interface ISpear_TechUpRow {
	readonly ID: number; //ID
	readonly Name: string; //科技名称
	readonly Tech: number; //核心科技
	readonly Res: string; //科技ICON
	readonly Type: number; //科技类型
	readonly Desc: string; //描述
	readonly Attr: number[][]; //属性加成
	readonly UnlockEffect: number[][]; //效果效果
	readonly cost: number[][]; //升级消耗
}
export const Spear_TechUp: { readonly [index: string]: ISpear_TechUpRow } = {};
export const Spear_TechUp_ID: { readonly [index: string]: ISpear_TechUpRow[] } = {};
/* table[Spear_SpearSkin] define:  */
export interface ISpear_SpearSkinRow {
	readonly ID: number; //ID
	readonly Name: string; //皮肤名称
	readonly Skin_id: number; //关联ID
	readonly Quality: number; //皮肤品质
	readonly Stage: number; //星级
	readonly Attr: number[][]; //属性加成
	readonly Cost: number[][]; //解锁消耗
	readonly CostReplace: number[][]; //升星消耗替代
}
export const Spear_SpearSkin: { readonly [index: string]: ISpear_SpearSkinRow } = {};
export const Spear_SpearSkin_ID: { readonly [index: string]: ISpear_SpearSkinRow[] } = {};
/* table[Spear_SkinRes] define:  */
export interface ISpear_SkinResRow {
	readonly ID: number; //ID
	readonly SkinID: number; //关联主皮肤ID
	readonly sort_id: number; //展示排序
	readonly CoreName: string; //皮肤名称
	readonly IconRes: string; //头像资源
	readonly SkinRes: string; //皮肤资源
	readonly ModelShowRes: string; //模型展示资源
	readonly FightShowRes: string; //战斗展示
	readonly BullRes: string; //子弹资源
	readonly is_show: number; //是否初始显示在列表中
}
export const Spear_SkinRes: { readonly [index: string]: ISpear_SkinResRow } = {};
export const Spear_SkinRes_ID: { readonly [index: string]: ISpear_SkinResRow[] } = {};
/* table[SpecialPower_SpecialPower] define:  */
export interface ISpecialPower_SpecialPowerRow {
	readonly ID: number; //特权ID
	readonly PrivilegeName: string; //特权名称
	readonly NumType: number; //数值类型
	readonly Stacking: number; //唯一
}
export const SpecialPower_SpecialPower: { readonly [index: string]: ISpecialPower_SpecialPowerRow } = {};
export const SpecialPower_SpecialPower_ID: { readonly [index: string]: ISpecialPower_SpecialPowerRow[] } = {};
/* table[Task_Task] define:  */
export interface ITask_TaskRow {
	readonly ID: number; //每日任务ID
	readonly categories: number; //任务类型
	readonly text: string; //任务文本
	readonly request: number; //条件参数值
	readonly reward: number; //奖励
	readonly Delivery: number; //功能投放
}
export const Task_Task: { readonly [index: string]: ITask_TaskRow } = {};
export const Task_Task_ID: { readonly [index: string]: ITask_TaskRow[] } = {};
export const Task_Task_categories: { readonly [index: string]: ITask_TaskRow[] } = {};
/* table[Task_TaskActive] define:  */
export interface ITask_TaskActiveRow {
	readonly ID: number; //ID
	readonly ActiveNum: number; //活跃达标值
	readonly reward: number; //奖励
}
export const Task_TaskActive: { readonly [index: string]: ITask_TaskActiveRow } = {};
export const Task_TaskActive_ID: { readonly [index: string]: ITask_TaskActiveRow[] } = {};
/* table[Task_WeekActive] define:  */
export interface ITask_WeekActiveRow {
	readonly ID: number; //ID
	readonly ActiveNum: number; //活跃达标值
	readonly reward: number; //奖励
}
export const Task_WeekActive: { readonly [index: string]: ITask_WeekActiveRow } = {};
export const Task_WeekActive_ID: { readonly [index: string]: ITask_WeekActiveRow[] } = {};
/* table[Task_maintask] define:  */
export interface ITask_maintaskRow {
	readonly ID: number; //任务ID
	readonly Type: number; //任务枚举ID
	readonly IsAccumulative: number; //是否可累计
	readonly Value: number[]; //条件参数
	readonly TaskTitle: string; //任务标题
	readonly TaskText: string; //任务文本
	readonly TaskAwards: number; //任务奖励
	readonly GuideType: number; //跳转类型
}
export const Task_maintask: { readonly [index: string]: ITask_maintaskRow } = {};
export const Task_maintask_ID: { readonly [index: string]: ITask_maintaskRow[] } = {};
export const Task_maintask_Type: { readonly [index: string]: ITask_maintaskRow[] } = {};
/* table[UltraWeapon_UWBasic] define:  */
export interface IUltraWeapon_UWBasicRow {
	readonly UweaponID: number; //超武ID
	readonly Name: string; //超武名称
	readonly Order: number; //排序
	readonly Quality: number; //品质
	readonly UIcon: string; //图标资源
	readonly CostItem: number[][]; //解锁消耗
	readonly CostChip: number; //消耗碎片数量
	readonly ModelRes: string; //模型资源
	readonly DeConposeNum: number; //分解碎片数量
	readonly Chip_id: number; //关联碎片ID
	readonly skill: number; //关联技能
	readonly Attr: number; //初始属性
}
export const UltraWeapon_UWBasic: { readonly [index: string]: IUltraWeapon_UWBasicRow } = {};
export const UltraWeapon_UWBasic_UweaponID: { readonly [index: string]: IUltraWeapon_UWBasicRow[] } = {};
/* table[UltraWeapon_UWSuit] define:  */
export interface IUltraWeapon_UWSuitRow {
	readonly UweaponID: number; //套装ID
	readonly Name: string; //套装名称
	readonly Suit: number[]; //套装组合
	readonly Effect: number[]; //升星效果
}
export const UltraWeapon_UWSuit: { readonly [index: string]: IUltraWeapon_UWSuitRow } = {};
export const UltraWeapon_UWSuit_UweaponID: { readonly [index: string]: IUltraWeapon_UWSuitRow[] } = {};
/* table[UltraWeapon_UWEffect] define:  */
export interface IUltraWeapon_UWEffectRow {
	readonly Effect: number; //效果ID
	readonly GE: number[]; //关联GE
	readonly UweaponAttr: number[][]; //关联属性
	readonly ActionCard: number; //关联选项卡
	readonly EffectDesc: string; //效果描述
}
export const UltraWeapon_UWEffect: { readonly [index: string]: IUltraWeapon_UWEffectRow } = {};
export const UltraWeapon_UWEffect_Effect: { readonly [index: string]: IUltraWeapon_UWEffectRow[] } = {};
/* table[UltraWeapon_UWSkill] define:  */
export interface IUltraWeapon_UWSkillRow {
	readonly ID: number; //ID
	readonly HskillID: number; //融合技ID
	readonly LockCondtion: number[]; //解锁条件
	readonly HskillGE: number[]; //关联效果
	readonly HskillIcon: string; //技能图标
	readonly EchoStar: number[]; //共鸣星级
	readonly EchoEffect: number[]; //共鸣效果
	readonly ShowRes: string; //融合外观展示
}
export const UltraWeapon_UWSkill: { readonly [index: string]: IUltraWeapon_UWSkillRow } = {};
export const UltraWeapon_UWSkill_ID: { readonly [index: string]: IUltraWeapon_UWSkillRow[] } = {};
/* table[UltraWeapon_UWLevelUp] define:  */
export interface IUltraWeapon_UWLevelUpRow {
	readonly ID: number; //等级
	readonly HskillID: number; //提升属性
	readonly Cost: number[][]; //升级消耗
}
export const UltraWeapon_UWLevelUp: { readonly [index: string]: IUltraWeapon_UWLevelUpRow } = {};
export const UltraWeapon_UWLevelUp_ID: { readonly [index: string]: IUltraWeapon_UWLevelUpRow[] } = {};
/* table[UltraWeapon_UWStarUp] define:  */
export interface IUltraWeapon_UWStarUpRow {
	readonly ID: number; //ID
	readonly UWID: number; //超武ID
	readonly Star: number; //星级
	readonly AddAttr: number; //提升攻击
	readonly Gift: number; //升星天赋
	readonly SkillUP: number; //技能提升
	readonly Cost: number; //升星消耗碎片
}
export const UltraWeapon_UWStarUp: { readonly [index: string]: IUltraWeapon_UWStarUpRow } = {};
export const UltraWeapon_UWStarUp_ID: { readonly [index: string]: IUltraWeapon_UWStarUpRow[] } = {};
export const UltraWeapon_UWStarUp_UWID: { readonly [index: string]: IUltraWeapon_UWStarUpRow[] } = {};
export const UltraWeapon_UWStarUp_Star: { readonly [index: string]: IUltraWeapon_UWStarUpRow[] } = {};
/* table[Wall_WallLevelUp] define:  */
export interface IWall_WallLevelUpRow {
	readonly ID: number; //ID
	readonly Name: number; //等级
	readonly Attr1: number[][]; //防线耐久
	readonly Attr2: number[][]; //固定减伤
	readonly WallEffect: number[]; //拥有建设效果
	readonly effect: number; //解锁效果
	readonly cost: number[][]; //升级消耗
}
export const Wall_WallLevelUp: { readonly [index: string]: IWall_WallLevelUpRow } = {};
export const Wall_WallLevelUp_ID: { readonly [index: string]: IWall_WallLevelUpRow[] } = {};
/* table[Wall_WallEffect] define:  */
export interface IWall_WallEffectRow {
	readonly ID: number; //ID
	readonly Desc: string; //效果描述
	readonly UnlockLevel: number; //解锁等级
}
export const Wall_WallEffect: { readonly [index: string]: IWall_WallEffectRow } = {};
export const Wall_WallEffect_ID: { readonly [index: string]: IWall_WallEffectRow[] } = {};
/* table[Wall_WallEffectLevel] define:  */
export interface IWall_WallEffectLevelRow {
	readonly ID: number; //ID
	readonly WallAttr: number; //所属效果
	readonly Level: number; //等级
	readonly ValueType: number; //数值类型
	readonly Value: number; //效果数值
	readonly cost: number[][]; //升级消耗
}
export const Wall_WallEffectLevel: { readonly [index: string]: IWall_WallEffectLevelRow } = {};
export const Wall_WallEffectLevel_ID: { readonly [index: string]: IWall_WallEffectLevelRow[] } = {};
export const Wall_WallEffectLevel_WallAttr: { readonly [index: string]: IWall_WallEffectLevelRow[] } = {};
export const Wall_WallEffectLevel_Level: { readonly [index: string]: IWall_WallEffectLevelRow[] } = {};
/* table[Wall_WallSkin] define:  */
export interface IWall_WallSkinRow {
	readonly ID: number; //ID
	readonly Name: string; //皮肤名称
	readonly Quality: number; //皮肤品质
	readonly SkinRes: string; //皮肤资源
	readonly Skill: number[][]; //解锁技能
	readonly Cost: number[][]; //解锁/升星消耗
}
export const Wall_WallSkin: { readonly [index: string]: IWall_WallSkinRow } = {};
export const Wall_WallSkin_ID: { readonly [index: string]: IWall_WallSkinRow[] } = {};
/* table[Wall_WallSkinUp] define:  */
export interface IWall_WallSkinUpRow {
	readonly ID: number; //ID
	readonly SkinID: number; //皮肤ID
	readonly Star: number; //皮肤星级
	readonly SkinRes: string; //皮肤资源
	readonly Skill: number; //解锁技能
	readonly SkillName: string; //技能名
	readonly SkillDesc: string; //技能描述
	readonly Cost: number[][]; //升星消耗
	readonly CostReplace: number[][]; //升星消耗替代
	readonly SkinAttr: number[][]; //属性加成
}
export const Wall_WallSkinUp: { readonly [index: string]: IWall_WallSkinUpRow } = {};
export const Wall_WallSkinUp_ID: { readonly [index: string]: IWall_WallSkinUpRow[] } = {};
export const Wall_WallSkinUp_SkinID: { readonly [index: string]: IWall_WallSkinUpRow[] } = {};
export const Wall_WallSkinUp_Star: { readonly [index: string]: IWall_WallSkinUpRow[] } = {};
/* table[ZhongMo_Constant] define:  */
export interface IZhongMo_ConstantRow {
	readonly ID: number; //ID
	readonly Name: string; //常量名
	readonly value3: number; //常量int数值
	readonly Value1: number[][]; //常量值Int数组
	readonly Value2: number[]; //常量值Int数组2
}
export const ZhongMo_Constant: { readonly [index: string]: IZhongMo_ConstantRow } = {};
export const ZhongMo_Constant_ID: { readonly [index: string]: IZhongMo_ConstantRow[] } = {};
/* table[ZhongMo_ZhongMoRank] define:  */
export interface IZhongMo_ZhongMoRankRow {
	readonly ID: number; //ID
	readonly Rank: number[]; //排名区间
	readonly AchieveRewards: number; //奖励
}
export const ZhongMo_ZhongMoRank: { readonly [index: string]: IZhongMo_ZhongMoRankRow } = {};
export const ZhongMo_ZhongMoRank_ID: { readonly [index: string]: IZhongMo_ZhongMoRankRow[] } = {};

/**
 * 错误
 * @enum const
 */
export const enum ErrorType {
    /** 数据格式错误 */
    ErrorData = "incorrect format for excel data.",
    /** 资源不存在 */
    NoExist = "file of excel doesn't exist."
}

/*
* 设置只读对象
* @param obj 要设置为只读的对象
*/
function MakeReadonly(obj){
    Object.freeze(obj);
    for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
            if(typeof obj[key] == "object"){
                MakeReadonly(obj[key])
            }
        }
    }
}

/**
 * 解析数据
 * @param data JSON 数据
 * @throws excel.ErrorType.ErrorData
 */
export function parse(data: any): void {
  try {
		for (const r of data.ActionCard_Build){
			(<any>ActionCard_Build[r[0]]) = {BuildID: r[0], ActionCardType: r[1], MainBuild: r[2], UnlockType: r[3], UnlockAndLock: r[4], MutualAndFront: r[5], SkillName: r[6], SkillDesc1: r[7], SkillDesc: r[8], Char: r[9], SKillChar: r[10], SkillGe: r[11], SkillRes: r[12] };

		}
		MakeReadonly(ActionCard_Build);

		for (const r of data.ActionCard_ActionCardDrop){
			(<any>ActionCard_ActionCardDrop[r[0]]) = {ID: r[0], ActionCardTemplate: r[1], ActionCardID: r[2], Weight: r[3], IsRepeat: r[4] };

		}
		MakeReadonly(ActionCard_ActionCardDrop);

		for (const r of data.ActionCard_ActionCardCMDrop){
			(<any>ActionCard_ActionCardCMDrop[r[0]]) = {ID: r[0], ACDropGroup: r[1], isFull: r[2], HaveSkillNum: r[3], RandomType: r[4], Weight: r[5], NewParam: r[6], OldParam: r[7] };

		}
		MakeReadonly(ActionCard_ActionCardCMDrop);

		for (const r of data.ActionCard_RandomTypeEnum){
			(<any>ActionCard_RandomTypeEnum[r[0]]) = {ID: r[0], type: r[1] };

		}
		MakeReadonly(ActionCard_RandomTypeEnum);

		for (const r of data.Activity_Activity){
			(<any>Activity_Activity[r[0]]) = {id: r[0], act_name: r[1], act_icon: r[2], act_type: r[3], act_day: r[4], act_hours: r[5], act_interval_days: r[6], needlevel: r[7], needlayer: r[8], cost_id: r[9] };

        if(!(<any>Activity_Activity_act_type)[r[3]]){
          (<any>Activity_Activity_act_type)[r[3]] = [];
        }
        (<any>Activity_Activity_act_type)[r[3]].push({id: r[0], act_name: r[1], act_icon: r[2], act_type: r[3], act_day: r[4], act_hours: r[5], act_interval_days: r[6], needlevel: r[7], needlayer: r[8], cost_id: r[9] });
        

        if(!(<any>Activity_Activity_cost_id)[r[9]]){
          (<any>Activity_Activity_cost_id)[r[9]] = [];
        }
        (<any>Activity_Activity_cost_id)[r[9]].push({id: r[0], act_name: r[1], act_icon: r[2], act_type: r[3], act_day: r[4], act_hours: r[5], act_interval_days: r[6], needlevel: r[7], needlayer: r[8], cost_id: r[9] });
        

		}
		MakeReadonly(Activity_Activity);

		for (const r of data.Activity_activityitem){
			(<any>Activity_activityitem[r[0]]) = {act_item_id: r[0], act_id: r[1], RewardEmail: r[2], act_condition: r[3], limit: r[4], OldPrice: r[5], Price: r[6], act_condition_min: r[7], act_condition_max: r[8], Reward: r[9], act_order: r[10], act_item: r[11], act_is_last_file: r[12] };

        if(!(<any>Activity_activityitem_act_id)[r[1]]){
          (<any>Activity_activityitem_act_id)[r[1]] = [];
        }
        (<any>Activity_activityitem_act_id)[r[1]].push({act_item_id: r[0], act_id: r[1], RewardEmail: r[2], act_condition: r[3], limit: r[4], OldPrice: r[5], Price: r[6], act_condition_min: r[7], act_condition_max: r[8], Reward: r[9], act_order: r[10], act_item: r[11], act_is_last_file: r[12] });
        

		}
		MakeReadonly(Activity_activityitem);

		for (const r of data.Activity_activitytime){
			(<any>Activity_activitytime[r[0]]) = {id: r[0], act_s_time: r[1], act_e_time: r[2], act_gs_time: r[3], act_ge_time: r[4] };

		}
		MakeReadonly(Activity_activitytime);

		for (const r of data.Alliance_AllianceHall){
			(<any>Alliance_AllianceHall[r[0]]) = {ID: r[0], HallLV: r[1], UpGradeEx: r[2], MemberNums: r[3], AssistantrNums: r[4], EliteNums: r[5], LevelDesc: r[6] };

        if(!(<any>Alliance_AllianceHall_HallLV)[r[1]]){
          (<any>Alliance_AllianceHall_HallLV)[r[1]] = [];
        }
        (<any>Alliance_AllianceHall_HallLV)[r[1]].push({ID: r[0], HallLV: r[1], UpGradeEx: r[2], MemberNums: r[3], AssistantrNums: r[4], EliteNums: r[5], LevelDesc: r[6] });
        

		}
		MakeReadonly(Alliance_AllianceHall);

		for (const r of data.Alliance_AllianceActive){
			(<any>Alliance_AllianceActive[r[0]]) = {ID: r[0], lv: r[1], ActiveRward: r[2], ActiveRwardNum: r[3] };

		}
		MakeReadonly(Alliance_AllianceActive);

		for (const r of data.Alliance_AllianceTask){
			(<any>Alliance_AllianceTask[r[0]]) = {ID: r[0], TaskType: r[1], desc: r[2], lv: r[3], TaskRward: r[4], is_regular: r[5], GuideType: r[6] };

        if(!(<any>Alliance_AllianceTask_TaskType)[r[1]]){
          (<any>Alliance_AllianceTask_TaskType)[r[1]] = [];
        }
        (<any>Alliance_AllianceTask_TaskType)[r[1]].push({ID: r[0], TaskType: r[1], desc: r[2], lv: r[3], TaskRward: r[4], is_regular: r[5], GuideType: r[6] });
        

		}
		MakeReadonly(Alliance_AllianceTask);

		for (const r of data.Alliance_AllianceHelp){
			(<any>Alliance_AllianceHelp[r[0]]) = {ID: r[0], HelpNums: r[1], TaskRward: r[2], TaskRwardNum: r[3] };

		}
		MakeReadonly(Alliance_AllianceHelp);

		for (const r of data.Alliance_AllianceAchieve){
			(<any>Alliance_AllianceAchieve[r[0]]) = {ID: r[0], HelpNums: r[1], AchieveRward: r[2], GuildHitNum: r[3], GuildHitReward: r[4] };

        if(!(<any>Alliance_AllianceAchieve_HelpNums)[r[1]]){
          (<any>Alliance_AllianceAchieve_HelpNums)[r[1]] = [];
        }
        (<any>Alliance_AllianceAchieve_HelpNums)[r[1]].push({ID: r[0], HelpNums: r[1], AchieveRward: r[2], GuildHitNum: r[3], GuildHitReward: r[4] });
        

        if(!(<any>Alliance_AllianceAchieve_GuildHitNum)[r[3]]){
          (<any>Alliance_AllianceAchieve_GuildHitNum)[r[3]] = [];
        }
        (<any>Alliance_AllianceAchieve_GuildHitNum)[r[3]].push({ID: r[0], HelpNums: r[1], AchieveRward: r[2], GuildHitNum: r[3], GuildHitReward: r[4] });
        

		}
		MakeReadonly(Alliance_AllianceAchieve);

		for (const r of data.Alliance_constant){
			(<any>Alliance_constant[r[0]]) = {ID: r[0], Name: r[1], Value1: r[2], Value2: r[3], Value3: r[4], Value4: r[5] };

		}
		MakeReadonly(Alliance_constant);

		for (const r of data.Alliance_AllianceBargainGoods){
			(<any>Alliance_AllianceBargainGoods[r[0]]) = {ID: r[0], GoodType: r[1], GoodNums: r[2] };

		}
		MakeReadonly(Alliance_AllianceBargainGoods);

		for (const r of data.Alliance_AllianceBoss){
			(<any>Alliance_AllianceBoss[r[0]]) = {week: r[0], ID: r[1], BossName: r[2], Scale: r[3] };

		}
		MakeReadonly(Alliance_AllianceBoss);

		for (const r of data.Alliance_GuildPrivilege){
			(<any>Alliance_GuildPrivilege[r[0]]) = {ID: r[0], privilegeType: r[1], desc: r[2] };

		}
		MakeReadonly(Alliance_GuildPrivilege);

		for (const r of data.Alliance_Flag){
			(<any>Alliance_Flag[r[0]]) = {FlagID: r[0], FlagDesc: r[1], GuildRes: r[2], LockCondtion: r[3], LimitedTime: r[4], unlocking: r[5] };

        if(!(<any>Alliance_Flag_unlocking)[r[5]]){
          (<any>Alliance_Flag_unlocking)[r[5]] = [];
        }
        (<any>Alliance_Flag_unlocking)[r[5]].push({FlagID: r[0], FlagDesc: r[1], GuildRes: r[2], LockCondtion: r[3], LimitedTime: r[4], unlocking: r[5] });
        

		}
		MakeReadonly(Alliance_Flag);

		for (const r of data.Alliance_EventType){
			(<any>Alliance_EventType[r[0]]) = {EventID: r[0], desc: r[1] };

		}
		MakeReadonly(Alliance_EventType);

		for (const r of data.Alliance_Permission){
			(<any>Alliance_Permission[r[0]]) = {ID: r[0], Name: r[1], Permission: r[2] };

		}
		MakeReadonly(Alliance_Permission);

		for (const r of data.Attr_Attr){
			(<any>Attr_Attr[r[0]]) = {ID: r[0], key: r[1], name: r[2], notes: r[3], valuetype: r[4], Default: r[5], SelectObject: r[6], MaxValue: r[7], IsTime: r[8], AddValue: r[9], AttrIbutte: r[10], attr_type: r[11], Attribute_icon: r[12], AttrShow: r[13] };

		}
		MakeReadonly(Attr_Attr);

		for (const r of data.Attr_Instance){
			(<any>Attr_Instance[r[0]]) = {attr_id: r[0], Attack: r[1], CriticalStrike: r[2], CriticalDamage: r[3], IceDamage: r[4], ElectricityDamage: r[5], WindDamage: r[6], FireDamage: r[7], EnergyDamage: r[8], OutputDamage: r[9], SpearDamage: r[10], PhysicsDamage: r[11], SkillCooling: r[12], FirearmsAttack: r[13], GunPenetration: r[14], WYDDamage: r[15], BurstDamage: r[16], DCCCDamage: r[17], GBDDamage: r[18], ReloadSpeed: r[19], BulletNum: r[20] };

		}
		MakeReadonly(Attr_Instance);

		for (const r of data.BattleField_Constant){
			(<any>BattleField_Constant[r[0]]) = {ID: r[0], Name: r[1], value3: r[2], Value1: r[3], Value2: r[4] };

		}
		MakeReadonly(BattleField_Constant);

		for (const r of data.BattleField_BattelRank){
			(<any>BattleField_BattelRank[r[0]]) = {ID: r[0], Rank: r[1], AchieveRewards: r[2] };

		}
		MakeReadonly(BattleField_BattelRank);

		for (const r of data.BattleField_BattelSteting){
			(<any>BattleField_BattelSteting[r[0]]) = {ID: r[0], Reward: r[1], AchieveRewards: r[2] };

		}
		MakeReadonly(BattleField_BattelSteting);

		for (const r of data.BattleField_BattelMatch){
			(<any>BattleField_BattelMatch[r[0]]) = {ID: r[0], OwnRank: r[1], RelativePosition: r[2], RankingCoefficient: r[3], VictoryProp: r[4], LoseProp: r[5] };

		}
		MakeReadonly(BattleField_BattelMatch);

		for (const r of data.BattleField_MonsterList){
			(<any>BattleField_MonsterList[r[0]]) = {id: r[0], MonsterName: r[1], MonsterID: r[2], Condition: r[3], sort: r[4] };

		}
		MakeReadonly(BattleField_MonsterList);

		for (const r of data.ChapTerReward_ChapterReward){
			(<any>ChapTerReward_ChapterReward[r[0]]) = {id: r[0], ChapterID: r[1], ChapterName: r[2], ChapterShow: r[3], ChapterReward: r[4] };

		}
		MakeReadonly(ChapTerReward_ChapterReward);

		for (const r of data.ChapTerReward_StarReward){
			(<any>ChapTerReward_StarReward[r[0]]) = {id: r[0], Chapter: r[1], StarNum: r[2], ChapterReward: r[3], MaxStarAttr: r[4] };

		}
		MakeReadonly(ChapTerReward_StarReward);

		for (const r of data.chat_channel){
			(<any>chat_channel[r[0]]) = {ChannelID: r[0], Name: r[1], Cooling: r[2], Chats: r[3], SortTip: r[4] };

		}
		MakeReadonly(chat_channel);

		for (const r of data.chat_expression){
			(<any>chat_expression[r[0]]) = {ID: r[0], Name: r[1], CardImage: r[2] };

		}
		MakeReadonly(chat_expression);

		for (const r of data.chat_constant){
			(<any>chat_constant[r[0]]) = {ID: r[0], Name: r[1], Value1: r[2], Value2: r[3], Value3: r[4], Value4: r[5], Value5: r[6] };

        if(!(<any>chat_constant_Value1)[r[2]]){
          (<any>chat_constant_Value1)[r[2]] = [];
        }
        (<any>chat_constant_Value1)[r[2]].push({ID: r[0], Name: r[1], Value1: r[2], Value2: r[3], Value3: r[4], Value4: r[5], Value5: r[6] });
        

		}
		MakeReadonly(chat_constant);

		for (const r of data.Constant_constant){
			(<any>Constant_constant[r[0]]) = {ID: r[0], Name: r[1], Value1: r[2], Value2: r[3], Value3: r[4], Value4: r[5], Value5: r[6], Value6: r[7] };

        if(!(<any>Constant_constant_Value1)[r[2]]){
          (<any>Constant_constant_Value1)[r[2]] = [];
        }
        (<any>Constant_constant_Value1)[r[2]].push({ID: r[0], Name: r[1], Value1: r[2], Value2: r[3], Value3: r[4], Value4: r[5], Value5: r[6], Value6: r[7] });
        

		}
		MakeReadonly(Constant_constant);

		for (const r of data.Core_Core){
			(<any>Core_Core[r[0]]) = {ID: r[0], IsCore: r[1], Name: r[2], MinionType: r[3], quality: r[4], Detail: r[5], NeedLevel: r[6], SkillRange: r[7], SkillCDTag: r[8], SkillCDMin: r[9], Res: r[10], Model: r[11], model2: r[12], CountSpeed: r[13] };

		}
		MakeReadonly(Core_Core);

		for (const r of data.Core_CoreLevel){
			(<any>Core_CoreLevel[r[0]]) = {ID: r[0], Name: r[1], Level: r[2], CriticalDamage: r[3], LevelCost: r[4], Attr1: r[5], Attr2: r[6], Attr3: r[7], EffectName: r[8], UnlockEffect: r[9], EffectShow: r[10], EffectDesc1: r[11], EffectDesc2: r[12] };

		}
		MakeReadonly(Core_CoreLevel);

		for (const r of data.Core_CoreSkin){
			(<any>Core_CoreSkin[r[0]]) = {ID: r[0], CoreName: r[1], Quality: r[2], SkinRes: r[3], SkillID: r[4], DefaultShow: r[5], Sort: r[6] };

		}
		MakeReadonly(Core_CoreSkin);

		for (const r of data.Core_CoreSkinLevel){
			(<any>Core_CoreSkinLevel[r[0]]) = {ID: r[0], CoreName: r[1], Skin_id: r[2], Stage: r[3], BaseAttr: r[4], SPAttr: r[5], UnlockCard: r[6], SkillAttr: r[7], SkillName: r[8], SkillDesc: r[9], Cost: r[10], CostReplace: r[11] };

        if(!(<any>Core_CoreSkinLevel_Skin_id)[r[2]]){
          (<any>Core_CoreSkinLevel_Skin_id)[r[2]] = [];
        }
        (<any>Core_CoreSkinLevel_Skin_id)[r[2]].push({ID: r[0], CoreName: r[1], Skin_id: r[2], Stage: r[3], BaseAttr: r[4], SPAttr: r[5], UnlockCard: r[6], SkillAttr: r[7], SkillName: r[8], SkillDesc: r[9], Cost: r[10], CostReplace: r[11] });
        

        if(!(<any>Core_CoreSkinLevel_Stage)[r[3]]){
          (<any>Core_CoreSkinLevel_Stage)[r[3]] = [];
        }
        (<any>Core_CoreSkinLevel_Stage)[r[3]].push({ID: r[0], CoreName: r[1], Skin_id: r[2], Stage: r[3], BaseAttr: r[4], SPAttr: r[5], UnlockCard: r[6], SkillAttr: r[7], SkillName: r[8], SkillDesc: r[9], Cost: r[10], CostReplace: r[11] });
        

		}
		MakeReadonly(Core_CoreSkinLevel);

		for (const r of data.DailyRecharge_DailyRecharge){
			(<any>DailyRecharge_DailyRecharge[r[0]]) = {ID: r[0], GearType: r[1], days: r[2], RechargeNeed: r[3], reward: r[4] };

		}
		MakeReadonly(DailyRecharge_DailyRecharge);

		for (const r of data.DailyRecharge_DailyAccumulate){
			(<any>DailyRecharge_DailyAccumulate[r[0]]) = {ID: r[0], GearType: r[1], days: r[2], reward: r[3] };

		}
		MakeReadonly(DailyRecharge_DailyAccumulate);

		for (const r of data.DailyRecharge_AccumulateRecharge){
			(<any>DailyRecharge_AccumulateRecharge[r[0]]) = {ID: r[0], RechargeNeed: r[1], reward: r[2] };

		}
		MakeReadonly(DailyRecharge_AccumulateRecharge);

		for (const r of data.DailyRecharge_WarPlan){
			(<any>DailyRecharge_WarPlan[r[0]]) = {ID: r[0], days: r[1], Reward1: r[2], Reward2: r[3], SignInCost: r[4] };

		}
		MakeReadonly(DailyRecharge_WarPlan);

		for (const r of data.Drop_Drop){
			(<any>Drop_Drop[r[0]]) = {Index: r[0], BootyID: r[1], BootyType: r[2], RandParam: r[3], ItemID: r[4], ItemCnt: r[5], ItemParam: r[6], BootyItemType: r[7], MinLevel: r[8] };

        if(!(<any>Drop_Drop_BootyID)[r[1]]){
          (<any>Drop_Drop_BootyID)[r[1]] = [];
        }
        (<any>Drop_Drop_BootyID)[r[1]].push({Index: r[0], BootyID: r[1], BootyType: r[2], RandParam: r[3], ItemID: r[4], ItemCnt: r[5], ItemParam: r[6], BootyItemType: r[7], MinLevel: r[8] });
        

		}
		MakeReadonly(Drop_Drop);

		for (const r of data.Equip_Forge){
			(<any>Equip_Forge[r[0]]) = {ID: r[0], level: r[1], position: r[2], property: r[3], expenseitem: r[4], RoleLevel: r[5] };

        if(!(<any>Equip_Forge_level)[r[1]]){
          (<any>Equip_Forge_level)[r[1]] = [];
        }
        (<any>Equip_Forge_level)[r[1]].push({ID: r[0], level: r[1], position: r[2], property: r[3], expenseitem: r[4], RoleLevel: r[5] });
        

        if(!(<any>Equip_Forge_position)[r[2]]){
          (<any>Equip_Forge_position)[r[2]] = [];
        }
        (<any>Equip_Forge_position)[r[2]].push({ID: r[0], level: r[1], position: r[2], property: r[3], expenseitem: r[4], RoleLevel: r[5] });
        

		}
		MakeReadonly(Equip_Forge);

		for (const r of data.Equip_Suit){
			(<any>Equip_Suit[r[0]]) = {id: r[0], condition: r[1], effect: r[2], quality: r[3], name: r[4] };

		}
		MakeReadonly(Equip_Suit);

		for (const r of data.Equip_Equip){
			(<any>Equip_Equip[r[0]]) = {id: r[0], Position: r[1], stage: r[2], Icon: r[3], SchemeID: r[4], Name: r[5] };

        if(!(<any>Equip_Equip_Position)[r[1]]){
          (<any>Equip_Equip_Position)[r[1]] = [];
        }
        (<any>Equip_Equip_Position)[r[1]].push({id: r[0], Position: r[1], stage: r[2], Icon: r[3], SchemeID: r[4], Name: r[5] });
        

        if(!(<any>Equip_Equip_stage)[r[2]]){
          (<any>Equip_Equip_stage)[r[2]] = [];
        }
        (<any>Equip_Equip_stage)[r[2]].push({id: r[0], Position: r[1], stage: r[2], Icon: r[3], SchemeID: r[4], Name: r[5] });
        

		}
		MakeReadonly(Equip_Equip);

		for (const r of data.Equip_Recast){
			(<any>Equip_Recast[r[0]]) = {id: r[0], stage: r[1], Quality: r[2], Q_Cost: r[3], C_Cost: r[4], SchemeID: r[5] };

        if(!(<any>Equip_Recast_stage)[r[1]]){
          (<any>Equip_Recast_stage)[r[1]] = [];
        }
        (<any>Equip_Recast_stage)[r[1]].push({id: r[0], stage: r[1], Quality: r[2], Q_Cost: r[3], C_Cost: r[4], SchemeID: r[5] });
        

        if(!(<any>Equip_Recast_Quality)[r[2]]){
          (<any>Equip_Recast_Quality)[r[2]] = [];
        }
        (<any>Equip_Recast_Quality)[r[2]].push({id: r[0], stage: r[1], Quality: r[2], Q_Cost: r[3], C_Cost: r[4], SchemeID: r[5] });
        

		}
		MakeReadonly(Equip_Recast);

		for (const r of data.Equip_EquipPrefix){
			(<any>Equip_EquipPrefix[r[0]]) = {id: r[0], BasicAttrRatio: r[1], AddAttrRatio: r[2], AttrNum: r[3] };

		}
		MakeReadonly(Equip_EquipPrefix);

		for (const r of data.Equip_AddScheme){
			(<any>Equip_AddScheme[r[0]]) = {id: r[0], BasicAttr: r[1], AddAttr1: r[2], AddAttr2: r[3], AddAttr3: r[4], AddAttr3Type: r[5] };

		}
		MakeReadonly(Equip_AddScheme);

		for (const r of data.Experience_Experience){
			(<any>Experience_Experience[r[0]]) = {ID: r[0], LevelName: r[1], functionID: r[2], ShowReward: r[3], DailyTimes: r[4], BuyTimesCost: r[5], BuyTimeLimit: r[6] };

		}
		MakeReadonly(Experience_Experience);

		for (const r of data.Experience_AbyssReward){
			(<any>Experience_AbyssReward[r[0]]) = {ID: r[0], Level: r[1], Reward: r[2] };

		}
		MakeReadonly(Experience_AbyssReward);

		for (const r of data.Experience_AbyssLevelGE){
			(<any>Experience_AbyssLevelGE[r[0]]) = {ID: r[0], type: r[1], level: r[2], name: r[3], desc: r[4], effect: r[5], icon: r[6] };

		}
		MakeReadonly(Experience_AbyssLevelGE);

		for (const r of data.Experience_Constant){
			(<any>Experience_Constant[r[0]]) = {ID: r[0], Value1: r[1], Value2: r[2], Value3: r[3], Value4: r[4], Value5: r[5] };

		}
		MakeReadonly(Experience_Constant);

		for (const r of data.FirstRecharge_FirstRecharge){
			(<any>FirstRecharge_FirstRecharge[r[0]]) = {Id: r[0], RewardType: r[1], Price: r[2], Reward: r[3], Openlevel: r[4], costid: r[5] };

        if(!(<any>FirstRecharge_FirstRecharge_costid)[r[5]]){
          (<any>FirstRecharge_FirstRecharge_costid)[r[5]] = [];
        }
        (<any>FirstRecharge_FirstRecharge_costid)[r[5]].push({Id: r[0], RewardType: r[1], Price: r[2], Reward: r[3], Openlevel: r[4], costid: r[5] });
        

		}
		MakeReadonly(FirstRecharge_FirstRecharge);

		for (const r of data.FogMaze_Grid){
			(<any>FogMaze_Grid[r[0]]) = {ID: r[0], Level: r[1], Content1: r[2], Content2: r[3], Content3: r[4], Content4: r[5], NextGrid: r[6] };

		}
		MakeReadonly(FogMaze_Grid);

		for (const r of data.FogMaze_Event){
			(<any>FogMaze_Event[r[0]]) = {ID: r[0], EventDesc: r[1], Select: r[2] };

		}
		MakeReadonly(FogMaze_Event);

		for (const r of data.FogMaze_Monster){
			(<any>FogMaze_Monster[r[0]]) = {ID: r[0], EnemyRandom: r[1], EliteNum: r[2], BossRandom: r[3], sceneID: r[4], ChooseCard: r[5] };

		}
		MakeReadonly(FogMaze_Monster);

		for (const r of data.FogMaze_Option){
			(<any>FogMaze_Option[r[0]]) = {ID: r[0], Desc: r[1], EffectDesc: r[2], Effect: r[3] };

		}
		MakeReadonly(FogMaze_Option);

		for (const r of data.FogMaze_CapsuleAndAgent){
			(<any>FogMaze_CapsuleAndAgent[r[0]]) = {ID: r[0], Type: r[1], Name: r[2], Quality: r[3], Desc: r[4], Price: r[5] };

        if(!(<any>FogMaze_CapsuleAndAgent_Type)[r[1]]){
          (<any>FogMaze_CapsuleAndAgent_Type)[r[1]] = [];
        }
        (<any>FogMaze_CapsuleAndAgent_Type)[r[1]].push({ID: r[0], Type: r[1], Name: r[2], Quality: r[3], Desc: r[4], Price: r[5] });
        

		}
		MakeReadonly(FogMaze_CapsuleAndAgent);

		for (const r of data.FogMaze_FogMazeReward){
			(<any>FogMaze_FogMazeReward[r[0]]) = {ID: r[0], Point: r[1], Reward: r[2] };

		}
		MakeReadonly(FogMaze_FogMazeReward);

		for (const r of data.FogMaze_Constant){
			(<any>FogMaze_Constant[r[0]]) = {ID: r[0], Name: r[1], value3: r[2], Value1: r[3], Value2: r[4] };

		}
		MakeReadonly(FogMaze_Constant);

		for (const r of data.formula_formula){
			(<any>formula_formula[r[0]]) = {Id: r[0], FormulaString: r[1], ParamSource1: r[2], ParamSource2: r[3], ParamSource3: r[4], ParamSource4: r[5], ParamSource5: r[6], ParamSource6: r[7] };

        if(!(<any>formula_formula_FormulaString)[r[1]]){
          (<any>formula_formula_FormulaString)[r[1]] = [];
        }
        (<any>formula_formula_FormulaString)[r[1]].push({Id: r[0], FormulaString: r[1], ParamSource1: r[2], ParamSource2: r[3], ParamSource3: r[4], ParamSource4: r[5], ParamSource5: r[6], ParamSource6: r[7] });
        

		}
		MakeReadonly(formula_formula);

		for (const r of data.Fuction_function){
			(<any>Fuction_function[r[0]]) = {ID: r[0], FunctionName: r[1], condition: r[2], condition_num: r[3], Desc: r[4], icon: r[5], is_regular: r[6], order: r[7], is_show: r[8], Reward: r[9], AxisXY: r[10], text: r[11] };

		}
		MakeReadonly(Fuction_function);

		for (const r of data.Gem_GemSkill){
			(<any>Gem_GemSkill[r[0]]) = {ID: r[0], SkillDesc: r[1], AttrValue: r[2], effcttype: r[3], rate: r[4], is_regular: r[5] };

		}
		MakeReadonly(Gem_GemSkill);

		for (const r of data.Gem_Gem){
			(<any>Gem_Gem[r[0]]) = {ID: r[0], quality: r[1], GemDesc: r[2], Part: r[3], Gem_Type: r[4], Gem_Attr: r[5], Gem_Effect: r[6], EffectSkill: r[7], rate: r[8], is_regular: r[9] };

		}
		MakeReadonly(Gem_Gem);

		for (const r of data.Gem_GemPond){
			(<any>Gem_GemPond[r[0]]) = {ID: r[0], quality: r[1], Part: r[2], GemPool: r[3] };

        if(!(<any>Gem_GemPond_quality)[r[1]]){
          (<any>Gem_GemPond_quality)[r[1]] = [];
        }
        (<any>Gem_GemPond_quality)[r[1]].push({ID: r[0], quality: r[1], Part: r[2], GemPool: r[3] });
        

        if(!(<any>Gem_GemPond_Part)[r[2]]){
          (<any>Gem_GemPond_Part)[r[2]] = [];
        }
        (<any>Gem_GemPond_Part)[r[2]].push({ID: r[0], quality: r[1], Part: r[2], GemPool: r[3] });
        

		}
		MakeReadonly(Gem_GemPond);

		for (const r of data.GlobalRescue_GlobalRescue){
			(<any>GlobalRescue_GlobalRescue[r[0]]) = {ID: r[0], Level: r[1], NeedExp: r[2], Reward: r[3] };

		}
		MakeReadonly(GlobalRescue_GlobalRescue);

		for (const r of data.GlobalRescue_Constant){
			(<any>GlobalRescue_Constant[r[0]]) = {ID: r[0], Name: r[1], value3: r[2], Value1: r[3], Value2: r[4] };

		}
		MakeReadonly(GlobalRescue_Constant);

		for (const r of data.GlobalRescue_GlobalRescueTask){
			(<any>GlobalRescue_GlobalRescueTask[r[0]]) = {ID: r[0], Type: r[1], IsAccumulative: r[2], Value: r[3], TaskText: r[4], TaskAwards: r[5], Is_Regular: r[6], boss_id: r[7] };

        if(!(<any>GlobalRescue_GlobalRescueTask_Type)[r[1]]){
          (<any>GlobalRescue_GlobalRescueTask_Type)[r[1]] = [];
        }
        (<any>GlobalRescue_GlobalRescueTask_Type)[r[1]].push({ID: r[0], Type: r[1], IsAccumulative: r[2], Value: r[3], TaskText: r[4], TaskAwards: r[5], Is_Regular: r[6], boss_id: r[7] });
        

		}
		MakeReadonly(GlobalRescue_GlobalRescueTask);

		for (const r of data.GlobalRescue_GlobalRescueRank){
			(<any>GlobalRescue_GlobalRescueRank[r[0]]) = {ID: r[0], Rank: r[1], AchieveRewards: r[2] };

		}
		MakeReadonly(GlobalRescue_GlobalRescueRank);

		for (const r of data.GlobalRescue_GlobalRescueEffect){
			(<any>GlobalRescue_GlobalRescueEffect[r[0]]) = {ID: r[0], type: r[1], res: r[2], name: r[3], desc1: r[4], desc2: r[5], effect: r[6], is_regular: r[7] };

		}
		MakeReadonly(GlobalRescue_GlobalRescueEffect);

		for (const r of data.guide_guide){
			(<any>guide_guide[r[0]]) = {ID: r[0], text: r[1], sort: r[2], offset: r[3], options_type: r[4], options_params: r[5], options_values: r[6], option_check: r[7], guide_mode: r[8], model: r[9], isMust: r[10] };

		}
		MakeReadonly(guide_guide);

		for (const r of data.guide_constant){
			(<any>guide_constant[r[0]]) = {ID: r[0], Name: r[1], Value1: r[2], Value2: r[3], Value3: r[4] };

		}
		MakeReadonly(guide_constant);

		for (const r of data.help_help){
			(<any>help_help[r[0]]) = {HelpID: r[0], HelpTitle: r[1], HelpText: r[2], IconHelp: r[3] };

		}
		MakeReadonly(help_help);

		for (const r of data.HongBao_HongBao){
			(<any>HongBao_HongBao[r[0]]) = {ID: r[0], Type1: r[1], Type2: r[2], Value: r[3], Num: r[4], Reward: r[5], ReceiveTime: r[6], SendTime: r[7] };

		}
		MakeReadonly(HongBao_HongBao);

		for (const r of data.HongBao_Type){
			(<any>HongBao_Type[r[0]]) = {ID: r[0], Name: r[1], Content: r[2] };

		}
		MakeReadonly(HongBao_Type);

		for (const r of data.Item_item){
			(<any>Item_item[r[0]]) = {Item_id: r[0], I_Type: r[1], Name: r[2], QualityType: r[3], Icon: r[4], Desc: r[5], SearchID: r[6], Getway: r[7], Quality: r[8], useparameter: r[9], Uselevel: r[10], jump: r[11], is_Notice: r[12], MaxStack: r[13], stage: r[14], EquipAttr: r[15], Attr: r[16], AttrNum: r[17], AddAttr: r[18], AddAttrValue: r[19], position: r[20], next_id: r[21], UpQuality: r[22], EquipWashCost: r[23], SuitType: r[24], SuitDesc1: r[25], SuitDesc2: r[26], ChipAttr: r[27], ChipExp: r[28], AttrUnlockLevel: r[29], GemWashCost: r[30], red: r[31], BreakItem: r[32] };

        if(!(<any>Item_item_I_Type)[r[1]]){
          (<any>Item_item_I_Type)[r[1]] = [];
        }
        (<any>Item_item_I_Type)[r[1]].push({Item_id: r[0], I_Type: r[1], Name: r[2], QualityType: r[3], Icon: r[4], Desc: r[5], SearchID: r[6], Getway: r[7], Quality: r[8], useparameter: r[9], Uselevel: r[10], jump: r[11], is_Notice: r[12], MaxStack: r[13], stage: r[14], EquipAttr: r[15], Attr: r[16], AttrNum: r[17], AddAttr: r[18], AddAttrValue: r[19], position: r[20], next_id: r[21], UpQuality: r[22], EquipWashCost: r[23], SuitType: r[24], SuitDesc1: r[25], SuitDesc2: r[26], ChipAttr: r[27], ChipExp: r[28], AttrUnlockLevel: r[29], GemWashCost: r[30], red: r[31], BreakItem: r[32] });
        

		}
		MakeReadonly(Item_item);

		for (const r of data.LevelExp_levelExp){
			(<any>LevelExp_levelExp[r[0]]) = {ID: r[0], role_exp: r[1], reward: r[2], iconType: r[3], UnlockRes: r[4], UnlockRewardDesc: r[5], PreviewRewardIcon1: r[6], PreviewRewardDesc1: r[7], PreviewRewardIcon2: r[8], PreviewRewardDesc2: r[9] };

		}
		MakeReadonly(LevelExp_levelExp);

		for (const r of data.LevelGiftPack_Levelgiftpack){
			(<any>LevelGiftPack_Levelgiftpack[r[0]]) = {ID: r[0], Name: r[1], Reward: r[2], Limit: r[3], condition: r[4], price: r[5], ShowLevel: r[6] };

		}
		MakeReadonly(LevelGiftPack_Levelgiftpack);

		for (const r of data.Mail_mail){
			(<any>Mail_mail[r[0]]) = {MailID: r[0], title: r[1], theme: r[2], content: r[3], LimitTime: r[4], prize: r[5] };

		}
		MakeReadonly(Mail_mail);

		for (const r of data.Mecha_Mecha){
			(<any>Mecha_Mecha[r[0]]) = {ID: r[0], Name: r[1], QualityType: r[2], Quality: r[3], ResModel: r[4], ResICON: r[5] };

		}
		MakeReadonly(Mecha_Mecha);

		for (const r of data.Mecha_MechaStarLevel){
			(<any>Mecha_MechaStarLevel[r[0]]) = {ID: r[0], Name: r[1], Star: r[2], MechaAttr: r[3], Skill: r[4], StarCost: r[5], CostReplace: r[6] };

		}
		MakeReadonly(Mecha_MechaStarLevel);

		for (const r of data.Mecha_MechaLevel){
			(<any>Mecha_MechaLevel[r[0]]) = {ID: r[0], Level: r[1], Attr: r[2], LevelCost: r[3] };

		}
		MakeReadonly(Mecha_MechaLevel);

		for (const r of data.Mecha_MechaSkill){
			(<any>Mecha_MechaSkill[r[0]]) = {ID: r[0], Name: r[1], MechaID: r[2], SkillType: r[3], SkillName: r[4], UnlockLevel: r[5], SkillLevelLimit: r[6], SkillDesc: r[7], SkillValue1: r[8], LevelCost: r[9] };

        if(!(<any>Mecha_MechaSkill_MechaID)[r[2]]){
          (<any>Mecha_MechaSkill_MechaID)[r[2]] = [];
        }
        (<any>Mecha_MechaSkill_MechaID)[r[2]].push({ID: r[0], Name: r[1], MechaID: r[2], SkillType: r[3], SkillName: r[4], UnlockLevel: r[5], SkillLevelLimit: r[6], SkillDesc: r[7], SkillValue1: r[8], LevelCost: r[9] });
        

		}
		MakeReadonly(Mecha_MechaSkill);

		for (const r of data.Mecha_ChipSuit){
			(<any>Mecha_ChipSuit[r[0]]) = {ID: r[0], condition: r[1], effect: r[2] };

		}
		MakeReadonly(Mecha_ChipSuit);

		for (const r of data.Mecha_ChipLevel){
			(<any>Mecha_ChipLevel[r[0]]) = {ID: r[0], Level: r[1], Value: r[2], NeedExp: r[3] };

		}
		MakeReadonly(Mecha_ChipLevel);

		for (const r of data.Mecha_ChipAttach){
			(<any>Mecha_ChipAttach[r[0]]) = {ID: r[0], AttachAttr: r[1] };

		}
		MakeReadonly(Mecha_ChipAttach);

		for (const r of data.Message_mes){
			(<any>Message_mes[r[0]]) = {id: r[0], message_type: r[1], message_range_type: r[2], message_zh_CN: r[3] };

		}
		MakeReadonly(Message_mes);

		for (const r of data.ModelUpgrade_ModelUpgrade){
			(<any>ModelUpgrade_ModelUpgrade[r[0]]) = {ID: r[0], ModelID: r[1], UnlockLV: r[2], Cost: r[3], LvupParam: r[4], Desc: r[5], PublicParam: r[6] };

		}
		MakeReadonly(ModelUpgrade_ModelUpgrade);

		for (const r of data.Monster_Monster){
			(<any>Monster_Monster[r[0]]) = {id: r[0], MonsterName: r[1], ID1: r[2], ID2: r[3], MonsterType: r[4], PosType: r[5], BasicHp: r[6], BasicAttack: r[7], AttrType2: r[8], AttrValue2: r[9], SkillID: r[10], UnlockLv: r[11], UnlockLevelID: r[12], DeathSound: r[13], GameExp: r[14], Avatar: r[15], Model: r[16], ATKActionTime: r[17], moveType: r[18], moveParams: r[19], Scale: r[20], illustratedScale: r[21], colliderType: r[22], colliderParams: r[23], MonsterDescribe: r[24], CollectReward: r[25], SuggestSkill: r[26], enemypos: r[27] };

        if(!(<any>Monster_Monster_ID1)[r[2]]){
          (<any>Monster_Monster_ID1)[r[2]] = [];
        }
        (<any>Monster_Monster_ID1)[r[2]].push({id: r[0], MonsterName: r[1], ID1: r[2], ID2: r[3], MonsterType: r[4], PosType: r[5], BasicHp: r[6], BasicAttack: r[7], AttrType2: r[8], AttrValue2: r[9], SkillID: r[10], UnlockLv: r[11], UnlockLevelID: r[12], DeathSound: r[13], GameExp: r[14], Avatar: r[15], Model: r[16], ATKActionTime: r[17], moveType: r[18], moveParams: r[19], Scale: r[20], illustratedScale: r[21], colliderType: r[22], colliderParams: r[23], MonsterDescribe: r[24], CollectReward: r[25], SuggestSkill: r[26], enemypos: r[27] });
        

		}
		MakeReadonly(Monster_Monster);

		for (const r of data.MonthCard_MonthCard){
			(<any>MonthCard_MonthCard[r[0]]) = {ID: r[0], CardName: r[1], PrivilegeCard: r[2], DuartionDays: r[3], ImmediatelyAward: r[4], DailyAward: r[5], ActivityID: r[6], MailID: r[7] };

		}
		MakeReadonly(MonthCard_MonthCard);

		for (const r of data.Name_name){
			(<any>Name_name[r[0]]) = {ID: r[0], Txt_type: r[1], content: r[2] };

        if(!(<any>Name_name_Txt_type)[r[1]]){
          (<any>Name_name_Txt_type)[r[1]] = [];
        }
        (<any>Name_name_Txt_type)[r[1]].push({ID: r[0], Txt_type: r[1], content: r[2] });
        

		}
		MakeReadonly(Name_name);

		for (const r of data.Notice_Notice){
			(<any>Notice_Notice[r[0]]) = {ID: r[0], Name: r[1], context: r[2], lock: r[3], prioritize: r[4] };

		}
		MakeReadonly(Notice_Notice);

		for (const r of data.PassReward_PassReward){
			(<any>PassReward_PassReward[r[0]]) = {ID: r[0], Stage: r[1], ActivityID: r[2], BuyType: r[3], Cost: r[4], cost_id: r[5] };

        if(!(<any>PassReward_PassReward_cost_id)[r[5]]){
          (<any>PassReward_PassReward_cost_id)[r[5]] = [];
        }
        (<any>PassReward_PassReward_cost_id)[r[5]].push({ID: r[0], Stage: r[1], ActivityID: r[2], BuyType: r[3], Cost: r[4], cost_id: r[5] });
        

		}
		MakeReadonly(PassReward_PassReward);

		for (const r of data.PassReward_PassLevel){
			(<any>PassReward_PassLevel[r[0]]) = {ID: r[0], PassType: r[1], Stage: r[2], LevelType: r[3], NeedExp: r[4], Reward1: r[5], Reward2: r[6], Reward3: r[7] };

        if(!(<any>PassReward_PassLevel_PassType)[r[1]]){
          (<any>PassReward_PassLevel_PassType)[r[1]] = [];
        }
        (<any>PassReward_PassLevel_PassType)[r[1]].push({ID: r[0], PassType: r[1], Stage: r[2], LevelType: r[3], NeedExp: r[4], Reward1: r[5], Reward2: r[6], Reward3: r[7] });
        

		}
		MakeReadonly(PassReward_PassLevel);

		for (const r of data.Playerinfo_Avata){
			(<any>Playerinfo_Avata[r[0]]) = {AvatarId: r[0], AvatarName: r[1], AvatarRes: r[2], Condition: r[3], Default: r[4], Lockdesc: r[5] };

		}
		MakeReadonly(Playerinfo_Avata);

		for (const r of data.Playerinfo_AvataKuang){
			(<any>Playerinfo_AvataKuang[r[0]]) = {AvatarId: r[0], KuangName: r[1], KuangRes: r[2], Condition: r[3], Default: r[4], LimitTime: r[5] };

		}
		MakeReadonly(Playerinfo_AvataKuang);

		for (const r of data.Playerinfo_ChatBG){
			(<any>Playerinfo_ChatBG[r[0]]) = {AvatarId: r[0], ChatbgName: r[1], ChatbgRes: r[2], Condition: r[3], Default: r[4], LimitTime: r[5], Attr: r[6] };

		}
		MakeReadonly(Playerinfo_ChatBG);

		for (const r of data.Playerinfo_Title){
			(<any>Playerinfo_Title[r[0]]) = {AvatarId: r[0], TitleName: r[1], TitleRes: r[2], Condition: r[3], Attr: r[4], desc: r[5], LimitTime: r[6] };

		}
		MakeReadonly(Playerinfo_Title);

		for (const r of data.Price_price){
			(<any>Price_price[r[0]]) = {ID: r[0], Name: r[1], Price: r[2], Recharge_type: r[3] };

		}
		MakeReadonly(Price_price);

		for (const r of data.Quality_quality){
			(<any>Quality_quality[r[0]]) = {ID: r[0], QualityType: r[1], Quality: r[2], Name: r[3], QualityColor: r[4], QualityBg: r[5], QuityBigPic: r[6], QualityDiFrame: r[7], QualityFrame: r[8], QualityLogo: r[9], QualityString: r[10] };

        if(!(<any>Quality_quality_QualityType)[r[1]]){
          (<any>Quality_quality_QualityType)[r[1]] = [];
        }
        (<any>Quality_quality_QualityType)[r[1]].push({ID: r[0], QualityType: r[1], Quality: r[2], Name: r[3], QualityColor: r[4], QualityBg: r[5], QuityBigPic: r[6], QualityDiFrame: r[7], QualityFrame: r[8], QualityLogo: r[9], QualityString: r[10] });
        

        if(!(<any>Quality_quality_Quality)[r[2]]){
          (<any>Quality_quality_Quality)[r[2]] = [];
        }
        (<any>Quality_quality_Quality)[r[2]].push({ID: r[0], QualityType: r[1], Quality: r[2], Name: r[3], QualityColor: r[4], QualityBg: r[5], QuityBigPic: r[6], QualityDiFrame: r[7], QualityFrame: r[8], QualityLogo: r[9], QualityString: r[10] });
        

		}
		MakeReadonly(Quality_quality);

		for (const r of data.RandomEvent_RandomEvent){
			(<any>RandomEvent_RandomEvent[r[0]]) = {ID: r[0], Eventtype: r[1], Person: r[2], Story: r[3], reward_1: r[4], price: r[5], reward_2: r[6] };

        if(!(<any>RandomEvent_RandomEvent_Eventtype)[r[1]]){
          (<any>RandomEvent_RandomEvent_Eventtype)[r[1]] = [];
        }
        (<any>RandomEvent_RandomEvent_Eventtype)[r[1]].push({ID: r[0], Eventtype: r[1], Person: r[2], Story: r[3], reward_1: r[4], price: r[5], reward_2: r[6] });
        

		}
		MakeReadonly(RandomEvent_RandomEvent);

		for (const r of data.Rank_Rank){
			(<any>Rank_Rank[r[0]]) = {ID: r[0], RankType: r[1], Rank: r[2], AchieveRewards: r[3] };

        if(!(<any>Rank_Rank_RankType)[r[1]]){
          (<any>Rank_Rank_RankType)[r[1]] = [];
        }
        (<any>Rank_Rank_RankType)[r[1]].push({ID: r[0], RankType: r[1], Rank: r[2], AchieveRewards: r[3] });
        

		}
		MakeReadonly(Rank_Rank);

		for (const r of data.Rank_RankReward){
			(<any>Rank_RankReward[r[0]]) = {ID: r[0], LevelProgress: r[1], AchieveRewards: r[2] };

		}
		MakeReadonly(Rank_RankReward);

		for (const r of data.Recharge_Recharge){
			(<any>Recharge_Recharge[r[0]]) = {ID: r[0], Name: r[1], desc: r[2], icon: r[3], num: r[4], RewardNum: r[5], Gift: r[6] };

		}
		MakeReadonly(Recharge_Recharge);

		for (const r of data.Recruit_Recruit){
			(<any>Recruit_Recruit[r[0]]) = {autoid: r[0], LuckyType: r[1], Reward: r[2], Rate: r[3], is_show: r[4], TextColor: r[5] };

        if(!(<any>Recruit_Recruit_LuckyType)[r[1]]){
          (<any>Recruit_Recruit_LuckyType)[r[1]] = [];
        }
        (<any>Recruit_Recruit_LuckyType)[r[1]].push({autoid: r[0], LuckyType: r[1], Reward: r[2], Rate: r[3], is_show: r[4], TextColor: r[5] });
        

		}
		MakeReadonly(Recruit_Recruit);

		for (const r of data.Recruit_Constant){
			(<any>Recruit_Constant[r[0]]) = {ID: r[0], Name: r[1], value3: r[2], Value1: r[3], Value2: r[4] };

		}
		MakeReadonly(Recruit_Constant);

		for (const r of data.Resources_Resources){
			(<any>Resources_Resources[r[0]]) = {id: r[0], desc: r[1], type: r[2], Res: r[3] };

		}
		MakeReadonly(Resources_Resources);

		for (const r of data.Scene_Scene){
			(<any>Scene_Scene[r[0]]) = {Scene_id: r[0], Scene_type: r[1], ChapterID: r[2], ChapterName: r[3], InteriorID: r[4], NormalACDropGroup: r[5], LuckyACDropGroup: r[6], enemyatk: r[7], enemyhp: r[8], enemyatk1: r[9], enemyhp1: r[10], enemyatk2: r[11], enemyhp2: r[12], ActionCardTemplate: r[13], scene_order: r[14], Sub_type: r[15], initialenemies: r[16], enemypos: r[17], Scene_name: r[18], LevelBG: r[19], time: r[20], scene_no: r[21], enemylist: r[22], is_challenge: r[23], Rank_reward: r[24], is_boss: r[25], UnitChooseWaves: r[26], drop_item: r[27], prize1: r[28], prize2: r[29], prize3: r[30], SpecialReward: r[31], TeamReward: r[32], GameExp: r[33], RewardLimit: r[34], GetGold: r[35], Reward_Show: r[36], GetBook: r[37], drop_id: r[38], PowerNeed: r[39], JYhpBar: r[40], BossHpBar: r[41], cost: r[42], onlock: r[43] };

        if(!(<any>Scene_Scene_Scene_type)[r[1]]){
          (<any>Scene_Scene_Scene_type)[r[1]] = [];
        }
        (<any>Scene_Scene_Scene_type)[r[1]].push({Scene_id: r[0], Scene_type: r[1], ChapterID: r[2], ChapterName: r[3], InteriorID: r[4], NormalACDropGroup: r[5], LuckyACDropGroup: r[6], enemyatk: r[7], enemyhp: r[8], enemyatk1: r[9], enemyhp1: r[10], enemyatk2: r[11], enemyhp2: r[12], ActionCardTemplate: r[13], scene_order: r[14], Sub_type: r[15], initialenemies: r[16], enemypos: r[17], Scene_name: r[18], LevelBG: r[19], time: r[20], scene_no: r[21], enemylist: r[22], is_challenge: r[23], Rank_reward: r[24], is_boss: r[25], UnitChooseWaves: r[26], drop_item: r[27], prize1: r[28], prize2: r[29], prize3: r[30], SpecialReward: r[31], TeamReward: r[32], GameExp: r[33], RewardLimit: r[34], GetGold: r[35], Reward_Show: r[36], GetBook: r[37], drop_id: r[38], PowerNeed: r[39], JYhpBar: r[40], BossHpBar: r[41], cost: r[42], onlock: r[43] });
        

        if(!(<any>Scene_Scene_scene_order)[r[14]]){
          (<any>Scene_Scene_scene_order)[r[14]] = [];
        }
        (<any>Scene_Scene_scene_order)[r[14]].push({Scene_id: r[0], Scene_type: r[1], ChapterID: r[2], ChapterName: r[3], InteriorID: r[4], NormalACDropGroup: r[5], LuckyACDropGroup: r[6], enemyatk: r[7], enemyhp: r[8], enemyatk1: r[9], enemyhp1: r[10], enemyatk2: r[11], enemyhp2: r[12], ActionCardTemplate: r[13], scene_order: r[14], Sub_type: r[15], initialenemies: r[16], enemypos: r[17], Scene_name: r[18], LevelBG: r[19], time: r[20], scene_no: r[21], enemylist: r[22], is_challenge: r[23], Rank_reward: r[24], is_boss: r[25], UnitChooseWaves: r[26], drop_item: r[27], prize1: r[28], prize2: r[29], prize3: r[30], SpecialReward: r[31], TeamReward: r[32], GameExp: r[33], RewardLimit: r[34], GetGold: r[35], Reward_Show: r[36], GetBook: r[37], drop_id: r[38], PowerNeed: r[39], JYhpBar: r[40], BossHpBar: r[41], cost: r[42], onlock: r[43] });
        

		}
		MakeReadonly(Scene_Scene);

		for (const r of data.Scene_Waves){
			(<any>Scene_Waves[r[0]]) = {wave_id: r[0], Scene_id: r[1], wave: r[2], time: r[3], enemy_id: r[4], enemy_qty: r[5], enemy_num: r[6], time_lag: r[7], enemy_atk: r[8], enemy_hp: r[9], addType: r[10], type: r[11], road: r[12], finishgold: r[13], finishdrop: r[14], finishdrop2: r[15], finishdrop3: r[16], MonsterNunRangeRatio: r[17], TriggerTurntable: r[18] };

        if(!(<any>Scene_Waves_Scene_id)[r[1]]){
          (<any>Scene_Waves_Scene_id)[r[1]] = [];
        }
        (<any>Scene_Waves_Scene_id)[r[1]].push({wave_id: r[0], Scene_id: r[1], wave: r[2], time: r[3], enemy_id: r[4], enemy_qty: r[5], enemy_num: r[6], time_lag: r[7], enemy_atk: r[8], enemy_hp: r[9], addType: r[10], type: r[11], road: r[12], finishgold: r[13], finishdrop: r[14], finishdrop2: r[15], finishdrop3: r[16], MonsterNunRangeRatio: r[17], TriggerTurntable: r[18] });
        

		}
		MakeReadonly(Scene_Waves);

		for (const r of data.Scene_Leveldrop){
			(<any>Scene_Leveldrop[r[0]]) = {wave_id: r[0], drop1: r[1], drop2: r[2], drop3: r[3], drop4: r[4], drop5: r[5], drop6: r[6], drop7: r[7], drop8: r[8], drop9: r[9] };

		}
		MakeReadonly(Scene_Leveldrop);

		for (const r of data.SevenDaysReward_Task){
			(<any>SevenDaysReward_Task[r[0]]) = {ID: r[0], categories: r[1], days: r[2], text: r[3], request: r[4], reward: r[5], GuideType: r[6], IsAccumulative: r[7], Delivery: r[8] };

        if(!(<any>SevenDaysReward_Task_categories)[r[1]]){
          (<any>SevenDaysReward_Task_categories)[r[1]] = [];
        }
        (<any>SevenDaysReward_Task_categories)[r[1]].push({ID: r[0], categories: r[1], days: r[2], text: r[3], request: r[4], reward: r[5], GuideType: r[6], IsAccumulative: r[7], Delivery: r[8] });
        

		}
		MakeReadonly(SevenDaysReward_Task);

		for (const r of data.SevenDaysReward_Active){
			(<any>SevenDaysReward_Active[r[0]]) = {ID: r[0], ActiveNum: r[1], reward: r[2] };

		}
		MakeReadonly(SevenDaysReward_Active);

		for (const r of data.Shop_shop){
			(<any>Shop_shop[r[0]]) = {ID: r[0], shoptype: r[1], Buytype: r[2], item: r[3], CurrencyNum: r[4], Buytimestype: r[5], Buytimes: r[6], sort: r[7], is_regular: r[8], tage: r[9], profit_func: r[10], condition: r[11] };

        if(!(<any>Shop_shop_shoptype)[r[1]]){
          (<any>Shop_shop_shoptype)[r[1]] = [];
        }
        (<any>Shop_shop_shoptype)[r[1]].push({ID: r[0], shoptype: r[1], Buytype: r[2], item: r[3], CurrencyNum: r[4], Buytimestype: r[5], Buytimes: r[6], sort: r[7], is_regular: r[8], tage: r[9], profit_func: r[10], condition: r[11] });
        

		}
		MakeReadonly(Shop_shop);

		for (const r of data.signin_daily){
			(<any>signin_daily[r[0]]) = {Day: r[0], Goods: r[1] };

		}
		MakeReadonly(signin_daily);

		for (const r of data.Skill_Skill){
			(<any>Skill_Skill[r[0]]) = {ID: r[0], Name: r[1], skilltype: r[2], Probability: r[3], SkillGE: r[4], SkillCDTag: r[5], skillicon: r[6], Desc: r[7] };

		}
		MakeReadonly(Skill_Skill);

		for (const r of data.Skin_Skin){
			(<any>Skin_Skin[r[0]]) = {ID: r[0], SkinName: r[1], Quality: r[2], SkinRes: r[3], SkillID: r[4], SkillIconRes: r[5], LockAvata: r[6], DefaultShow: r[7], Sort: r[8] };

		}
		MakeReadonly(Skin_Skin);

		for (const r of data.Skin_SkinLevel){
			(<any>Skin_SkinLevel[r[0]]) = {ID: r[0], SkinName: r[1], Skin_id: r[2], Stage: r[3], BaseAttr: r[4], UnlockSkill: r[5], SkillAttr: r[6], SkillName: r[7], SkillDesc: r[8], Cost: r[9], CostReplace: r[10] };

        if(!(<any>Skin_SkinLevel_Skin_id)[r[2]]){
          (<any>Skin_SkinLevel_Skin_id)[r[2]] = [];
        }
        (<any>Skin_SkinLevel_Skin_id)[r[2]].push({ID: r[0], SkinName: r[1], Skin_id: r[2], Stage: r[3], BaseAttr: r[4], UnlockSkill: r[5], SkillAttr: r[6], SkillName: r[7], SkillDesc: r[8], Cost: r[9], CostReplace: r[10] });
        

        if(!(<any>Skin_SkinLevel_Stage)[r[3]]){
          (<any>Skin_SkinLevel_Stage)[r[3]] = [];
        }
        (<any>Skin_SkinLevel_Stage)[r[3]].push({ID: r[0], SkinName: r[1], Skin_id: r[2], Stage: r[3], BaseAttr: r[4], UnlockSkill: r[5], SkillAttr: r[6], SkillName: r[7], SkillDesc: r[8], Cost: r[9], CostReplace: r[10] });
        

		}
		MakeReadonly(Skin_SkinLevel);

		for (const r of data.Soldier_Soldier){
			(<any>Soldier_Soldier[r[0]]) = {ID: r[0], Name: r[1], QuityType: r[2], StartQuity: r[3], Res: r[4] };

		}
		MakeReadonly(Soldier_Soldier);

		for (const r of data.Soldier_SoldierQuity){
			(<any>Soldier_SoldierQuity[r[0]]) = {ID: r[0], Name: r[1], QuityType: r[2], Quity: r[3], InheritAtk: r[4], PlayerAttr: r[5], Skill: r[6], QuityCost: r[7] };

		}
		MakeReadonly(Soldier_SoldierQuity);

		for (const r of data.Soldier_SoldierSkill){
			(<any>Soldier_SoldierSkill[r[0]]) = {ID: r[0], Name: r[1], SkillName: r[2], SkillDesc: r[3], Res: r[4] };

		}
		MakeReadonly(Soldier_SoldierSkill);

		for (const r of data.Soldier_SoldierLevel){
			(<any>Soldier_SoldierLevel[r[0]]) = {ID: r[0], Level: r[1], Attr: r[2], LevelCost: r[3] };

		}
		MakeReadonly(Soldier_SoldierLevel);

		for (const r of data.Spear_TechUp){
			(<any>Spear_TechUp[r[0]]) = {ID: r[0], Name: r[1], Tech: r[2], Res: r[3], Type: r[4], Desc: r[5], Attr: r[6], UnlockEffect: r[7], cost: r[8] };

		}
		MakeReadonly(Spear_TechUp);

		for (const r of data.Spear_SpearSkin){
			(<any>Spear_SpearSkin[r[0]]) = {ID: r[0], Name: r[1], Skin_id: r[2], Quality: r[3], Stage: r[4], Attr: r[5], Cost: r[6], CostReplace: r[7] };

		}
		MakeReadonly(Spear_SpearSkin);

		for (const r of data.Spear_SkinRes){
			(<any>Spear_SkinRes[r[0]]) = {ID: r[0], SkinID: r[1], sort_id: r[2], CoreName: r[3], IconRes: r[4], SkinRes: r[5], ModelShowRes: r[6], FightShowRes: r[7], BullRes: r[8], is_show: r[9] };

		}
		MakeReadonly(Spear_SkinRes);

		for (const r of data.SpecialPower_SpecialPower){
			(<any>SpecialPower_SpecialPower[r[0]]) = {ID: r[0], PrivilegeName: r[1], NumType: r[2], Stacking: r[3] };

		}
		MakeReadonly(SpecialPower_SpecialPower);

		for (const r of data.Task_Task){
			(<any>Task_Task[r[0]]) = {ID: r[0], categories: r[1], text: r[2], request: r[3], reward: r[4], Delivery: r[5] };

        if(!(<any>Task_Task_categories)[r[1]]){
          (<any>Task_Task_categories)[r[1]] = [];
        }
        (<any>Task_Task_categories)[r[1]].push({ID: r[0], categories: r[1], text: r[2], request: r[3], reward: r[4], Delivery: r[5] });
        

		}
		MakeReadonly(Task_Task);

		for (const r of data.Task_TaskActive){
			(<any>Task_TaskActive[r[0]]) = {ID: r[0], ActiveNum: r[1], reward: r[2] };

		}
		MakeReadonly(Task_TaskActive);

		for (const r of data.Task_WeekActive){
			(<any>Task_WeekActive[r[0]]) = {ID: r[0], ActiveNum: r[1], reward: r[2] };

		}
		MakeReadonly(Task_WeekActive);

		for (const r of data.Task_maintask){
			(<any>Task_maintask[r[0]]) = {ID: r[0], Type: r[1], IsAccumulative: r[2], Value: r[3], TaskTitle: r[4], TaskText: r[5], TaskAwards: r[6], GuideType: r[7] };

        if(!(<any>Task_maintask_Type)[r[1]]){
          (<any>Task_maintask_Type)[r[1]] = [];
        }
        (<any>Task_maintask_Type)[r[1]].push({ID: r[0], Type: r[1], IsAccumulative: r[2], Value: r[3], TaskTitle: r[4], TaskText: r[5], TaskAwards: r[6], GuideType: r[7] });
        

		}
		MakeReadonly(Task_maintask);

		for (const r of data.UltraWeapon_UWBasic){
			(<any>UltraWeapon_UWBasic[r[0]]) = {UweaponID: r[0], Name: r[1], Order: r[2], Quality: r[3], UIcon: r[4], CostItem: r[5], CostChip: r[6], ModelRes: r[7], DeConposeNum: r[8], Chip_id: r[9], skill: r[10], Attr: r[11] };

		}
		MakeReadonly(UltraWeapon_UWBasic);

		for (const r of data.UltraWeapon_UWSuit){
			(<any>UltraWeapon_UWSuit[r[0]]) = {UweaponID: r[0], Name: r[1], Suit: r[2], Effect: r[3] };

		}
		MakeReadonly(UltraWeapon_UWSuit);

		for (const r of data.UltraWeapon_UWEffect){
			(<any>UltraWeapon_UWEffect[r[0]]) = {Effect: r[0], GE: r[1], UweaponAttr: r[2], ActionCard: r[3], EffectDesc: r[4] };

		}
		MakeReadonly(UltraWeapon_UWEffect);

		for (const r of data.UltraWeapon_UWSkill){
			(<any>UltraWeapon_UWSkill[r[0]]) = {ID: r[0], HskillID: r[1], LockCondtion: r[2], HskillGE: r[3], HskillIcon: r[4], EchoStar: r[5], EchoEffect: r[6], ShowRes: r[7] };

		}
		MakeReadonly(UltraWeapon_UWSkill);

		for (const r of data.UltraWeapon_UWLevelUp){
			(<any>UltraWeapon_UWLevelUp[r[0]]) = {ID: r[0], HskillID: r[1], Cost: r[2] };

		}
		MakeReadonly(UltraWeapon_UWLevelUp);

		for (const r of data.UltraWeapon_UWStarUp){
			(<any>UltraWeapon_UWStarUp[r[0]]) = {ID: r[0], UWID: r[1], Star: r[2], AddAttr: r[3], Gift: r[4], SkillUP: r[5], Cost: r[6] };

        if(!(<any>UltraWeapon_UWStarUp_UWID)[r[1]]){
          (<any>UltraWeapon_UWStarUp_UWID)[r[1]] = [];
        }
        (<any>UltraWeapon_UWStarUp_UWID)[r[1]].push({ID: r[0], UWID: r[1], Star: r[2], AddAttr: r[3], Gift: r[4], SkillUP: r[5], Cost: r[6] });
        

        if(!(<any>UltraWeapon_UWStarUp_Star)[r[2]]){
          (<any>UltraWeapon_UWStarUp_Star)[r[2]] = [];
        }
        (<any>UltraWeapon_UWStarUp_Star)[r[2]].push({ID: r[0], UWID: r[1], Star: r[2], AddAttr: r[3], Gift: r[4], SkillUP: r[5], Cost: r[6] });
        

		}
		MakeReadonly(UltraWeapon_UWStarUp);

		for (const r of data.Wall_WallLevelUp){
			(<any>Wall_WallLevelUp[r[0]]) = {ID: r[0], Name: r[1], Attr1: r[2], Attr2: r[3], WallEffect: r[4], effect: r[5], cost: r[6] };

		}
		MakeReadonly(Wall_WallLevelUp);

		for (const r of data.Wall_WallEffect){
			(<any>Wall_WallEffect[r[0]]) = {ID: r[0], Desc: r[1], UnlockLevel: r[2] };

		}
		MakeReadonly(Wall_WallEffect);

		for (const r of data.Wall_WallEffectLevel){
			(<any>Wall_WallEffectLevel[r[0]]) = {ID: r[0], WallAttr: r[1], Level: r[2], ValueType: r[3], Value: r[4], cost: r[5] };

        if(!(<any>Wall_WallEffectLevel_WallAttr)[r[1]]){
          (<any>Wall_WallEffectLevel_WallAttr)[r[1]] = [];
        }
        (<any>Wall_WallEffectLevel_WallAttr)[r[1]].push({ID: r[0], WallAttr: r[1], Level: r[2], ValueType: r[3], Value: r[4], cost: r[5] });
        

        if(!(<any>Wall_WallEffectLevel_Level)[r[2]]){
          (<any>Wall_WallEffectLevel_Level)[r[2]] = [];
        }
        (<any>Wall_WallEffectLevel_Level)[r[2]].push({ID: r[0], WallAttr: r[1], Level: r[2], ValueType: r[3], Value: r[4], cost: r[5] });
        

		}
		MakeReadonly(Wall_WallEffectLevel);

		for (const r of data.Wall_WallSkin){
			(<any>Wall_WallSkin[r[0]]) = {ID: r[0], Name: r[1], Quality: r[2], SkinRes: r[3], Skill: r[4], Cost: r[5] };

		}
		MakeReadonly(Wall_WallSkin);

		for (const r of data.Wall_WallSkinUp){
			(<any>Wall_WallSkinUp[r[0]]) = {ID: r[0], SkinID: r[1], Star: r[2], SkinRes: r[3], Skill: r[4], SkillName: r[5], SkillDesc: r[6], Cost: r[7], CostReplace: r[8], SkinAttr: r[9] };

        if(!(<any>Wall_WallSkinUp_SkinID)[r[1]]){
          (<any>Wall_WallSkinUp_SkinID)[r[1]] = [];
        }
        (<any>Wall_WallSkinUp_SkinID)[r[1]].push({ID: r[0], SkinID: r[1], Star: r[2], SkinRes: r[3], Skill: r[4], SkillName: r[5], SkillDesc: r[6], Cost: r[7], CostReplace: r[8], SkinAttr: r[9] });
        

        if(!(<any>Wall_WallSkinUp_Star)[r[2]]){
          (<any>Wall_WallSkinUp_Star)[r[2]] = [];
        }
        (<any>Wall_WallSkinUp_Star)[r[2]].push({ID: r[0], SkinID: r[1], Star: r[2], SkinRes: r[3], Skill: r[4], SkillName: r[5], SkillDesc: r[6], Cost: r[7], CostReplace: r[8], SkinAttr: r[9] });
        

		}
		MakeReadonly(Wall_WallSkinUp);

		for (const r of data.ZhongMo_Constant){
			(<any>ZhongMo_Constant[r[0]]) = {ID: r[0], Name: r[1], value3: r[2], Value1: r[3], Value2: r[4] };

		}
		MakeReadonly(ZhongMo_Constant);

		for (const r of data.ZhongMo_ZhongMoRank){
			(<any>ZhongMo_ZhongMoRank[r[0]]) = {ID: r[0], Rank: r[1], AchieveRewards: r[2] };

		}
		MakeReadonly(ZhongMo_ZhongMoRank);

  } catch (e) {
      throw new Error(ErrorType.ErrorData + e);
  }
}

/**
 * 公式
 */
export const formats = {
	formula_formula: {
		101: {FormulaString:(PB: number,PA: number,pow: funType) => {return (0.9*PB-PA+0.5)/pow(0.9*PB,2)} },
		102: {FormulaString:(MAX: funType,Ceil: funType,PA: number,PB: number) => {return MAX(Ceil(PA*PB*0.99),1)} },
		103: {FormulaString:(MAX: funType,Ceil: funType,PA: number,PB: number) => {return MAX(Ceil(PA*PB*1.06),2)} },
	},
};
}