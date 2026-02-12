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
/* table[ActionCard_ActionCardDrop] define:  */
export interface IActionCard_ActionCardDropRow {
	readonly ID: number; //主键ID
	readonly ActionCardTemplate: number; //行动卡模板
	readonly ActionCardID: number; //对应选项卡ID
	readonly Weight: number; //权重
	readonly IsRepeat: number; //是否会重复刷
}
export const ActionCard_ActionCardDrop: { readonly [index: string]: IActionCard_ActionCardDropRow } = {};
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
/* table[ActionCard_RandomTypeEnum] define:  */
export interface IActionCard_RandomTypeEnumRow {
	readonly ID: number; //主键ID
	readonly type: number; //事件类型
}
export const ActionCard_RandomTypeEnum: { readonly [index: string]: IActionCard_RandomTypeEnumRow } = {};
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
/* table[Activity_activitytime] define:  */
export interface IActivity_activitytimeRow {
	readonly id: number; //活动ID
	readonly act_s_time: string; //活动开始时间
	readonly act_e_time: string; //活动结束时间
	readonly act_gs_time: string; //活动(领奖)起始时间
	readonly act_ge_time: string; //活动(领奖)截止时间
}
export const Activity_activitytime: { readonly [index: string]: IActivity_activitytimeRow } = {};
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
/* table[Alliance_AllianceActive] define:  */
export interface IAlliance_AllianceActiveRow {
	readonly ID: number; //ID
	readonly lv: number; //任务数量
	readonly ActiveRward: number[]; //活跃度奖励
	readonly ActiveRwardNum: number[]; //活跃度奖励数量
}
export const Alliance_AllianceActive: { readonly [index: string]: IAlliance_AllianceActiveRow } = {};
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
/* table[Alliance_AllianceHelp] define:  */
export interface IAlliance_AllianceHelpRow {
	readonly ID: number; //ID
	readonly HelpNums: number; //协助次数
	readonly TaskRward: number[]; //任务奖励道具类型
	readonly TaskRwardNum: number[]; //任务奖励道具数量
}
export const Alliance_AllianceHelp: { readonly [index: string]: IAlliance_AllianceHelpRow } = {};
/* table[Alliance_AllianceAchieve] define:  */
export interface IAlliance_AllianceAchieveRow {
	readonly ID: number; //ID
	readonly HelpNums: number; //个人伤害值条件
	readonly AchieveRward: number[][]; //成就奖励
	readonly GuildHitNum: number; //军团伤害值条件
	readonly GuildHitReward: number[][]; //奖励
}
export const Alliance_AllianceAchieve: { readonly [index: string]: IAlliance_AllianceAchieveRow } = {};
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
/* table[Alliance_AllianceBargainGoods] define:  */
export interface IAlliance_AllianceBargainGoodsRow {
	readonly ID: number; //ID
	readonly GoodType: number[]; //道具类型
	readonly GoodNums: number[]; //道具数
}
export const Alliance_AllianceBargainGoods: { readonly [index: string]: IAlliance_AllianceBargainGoodsRow } = {};
/* table[Alliance_AllianceBoss] define:  */
export interface IAlliance_AllianceBossRow {
	readonly week: number; //星期几
	readonly ID: number; //bossid
	readonly BossName: number; //关卡id
	readonly Scale: number; //怪物骨骼缩放
}
export const Alliance_AllianceBoss: { readonly [index: string]: IAlliance_AllianceBossRow } = {};
/* table[Alliance_GuildPrivilege] define:  */
export interface IAlliance_GuildPrivilegeRow {
	readonly ID: number; //ID
	readonly privilegeType: number; //特权类型
	readonly desc: string; //特权描述
}
export const Alliance_GuildPrivilege: { readonly [index: string]: IAlliance_GuildPrivilegeRow } = {};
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
/* table[Alliance_EventType] define:  */
export interface IAlliance_EventTypeRow {
	readonly EventID: number; //事件ID
	readonly desc: string; //显示文本
}
export const Alliance_EventType: { readonly [index: string]: IAlliance_EventTypeRow } = {};
/* table[Alliance_Permission] define:  */
export interface IAlliance_PermissionRow {
	readonly ID: number; //ID
	readonly Name: number; //名称
	readonly Permission: number[]; //权限
}
export const Alliance_Permission: { readonly [index: string]: IAlliance_PermissionRow } = {};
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
	readonly AttrIbutte: number[][]; //属性关联
	readonly attr_type: number; //属性类型
	readonly Attribute_icon: string; //属性图标
}
export const Attr_Attr: { readonly [index: string]: IAttr_AttrRow } = {};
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
/* table[ChapTerReward_ChapterReward] define:  */
export interface IChapTerReward_ChapterRewardRow {
	readonly id: number; //ID
	readonly ChapterID: number; //章节关卡ID
	readonly ChapterName: string; //章节名称
	readonly ChapterShow: string; //章节奖励展示
	readonly ChapterReward: number[][]; //章节属性权益
}
export const ChapTerReward_ChapterReward: { readonly [index: string]: IChapTerReward_ChapterRewardRow } = {};
/* table[ChapTerReward_StarReward] define:  */
export interface IChapTerReward_StarRewardRow {
	readonly id: number; //ID
	readonly Chapter: number; //章节
	readonly StarNum: number; //要求星级
	readonly ChapterReward: number[][]; //章节权益
	readonly MaxStarAttr: number[][]; //满星属性权益
}
export const ChapTerReward_StarReward: { readonly [index: string]: IChapTerReward_StarRewardRow } = {};
/* table[chat_channel] define:  */
export interface Ichat_channelRow {
	readonly ChannelID: number; //ID
	readonly Name: string; //名字
	readonly Cooling: number; //冷却时间
	readonly Chats: number; //是否可聊天
	readonly SortTip: string; //不可聊天提示
}
export const chat_channel: { readonly [index: string]: Ichat_channelRow } = {};
/* table[chat_expression] define:  */
export interface Ichat_expressionRow {
	readonly ID: number; //ID
	readonly Name: string; //表情文字
	readonly CardImage: string; //表情图片
}
export const chat_expression: { readonly [index: string]: Ichat_expressionRow } = {};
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
	readonly Res: string; //核心ICON
	readonly Model: string; //展示模型
}
export const Core_Core: { readonly [index: string]: ICore_CoreRow } = {};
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
/* table[Core_CoreSkin] define:  */
export interface ICore_CoreSkinRow {
	readonly ID: number; //ID
	readonly CoreName: string; //皮肤名称
	readonly Quality: number; //皮肤品质
	readonly SkinRes: string; //皮肤资源
	readonly SkillIconRes: string; //技能图标
	readonly DefaultShow: number; //默认显示
}
export const Core_CoreSkin: { readonly [index: string]: ICore_CoreSkinRow } = {};
/* table[Core_CoreSkinLevel] define:  */
export interface ICore_CoreSkinLevelRow {
	readonly ID: number; //ID
	readonly CoreName: string; //皮肤名称
	readonly Stage: number; //星级
	readonly BaseAttr: number[][]; //基础属性加成
	readonly SPAttr: number[][]; //特殊属性加成
	readonly UnlockSkill: number[][]; //解锁技能
	readonly SkillType: number; //技能类型
	readonly SkillName: string; //技能名
	readonly SkillDesc: string; //技能描述
	readonly Cost: number[][]; //解锁消耗
	readonly CostReplace: number[][]; //升星消耗替代
}
export const Core_CoreSkinLevel: { readonly [index: string]: ICore_CoreSkinLevelRow } = {};
/* table[DailyRecharge_DailyRecharge] define:  */
export interface IDailyRecharge_DailyRechargeRow {
	readonly ID: number; //ID
	readonly GearType: number; //档位类型
	readonly days: number; //第几天
	readonly RechargeNeed: number; //所需充值数量
	readonly reward: number[][]; //奖励
}
export const DailyRecharge_DailyRecharge: { readonly [index: string]: IDailyRecharge_DailyRechargeRow } = {};
/* table[DailyRecharge_DailyAccumulate] define:  */
export interface IDailyRecharge_DailyAccumulateRow {
	readonly ID: number; //ID
	readonly GearType: number; //档位类型
	readonly days: number; //累计天数
	readonly reward: number[][]; //奖励
}
export const DailyRecharge_DailyAccumulate: { readonly [index: string]: IDailyRecharge_DailyAccumulateRow } = {};
/* table[DailyRecharge_AccumulateRecharge] define:  */
export interface IDailyRecharge_AccumulateRechargeRow {
	readonly ID: number; //ID
	readonly RechargeNeed: number; //所需充值数量
	readonly reward: number[][]; //奖励
}
export const DailyRecharge_AccumulateRecharge: { readonly [index: string]: IDailyRecharge_AccumulateRechargeRow } = {};
/* table[DailyRecharge_WarPlan] define:  */
export interface IDailyRecharge_WarPlanRow {
	readonly ID: number; //ID
	readonly days: number; //第几天
	readonly Reward1: number[][]; //免费奖励
	readonly Reward2: number[][]; //付费奖励
	readonly SignInCost: number[][]; //补签花费
}
export const DailyRecharge_WarPlan: { readonly [index: string]: IDailyRecharge_WarPlanRow } = {};
/* table[Drop_Drop] define:  */
export interface IDrop_DropRow {
	readonly ID: number; //掉落ID
	readonly name: string; //备注
	readonly RewardType: number; //奖励类型
	readonly D_drop: number; //随机类型
	readonly D_item: number[][]; //掉落物品
	readonly rate_type: number; //权重类型
	readonly rate_num: number[]; //权重分配
	readonly D_num: number[]; //产出数量
	readonly D_numrate: number[]; //产出数量权重
	readonly BoxIcon: string; //宝箱图标
}
export const Drop_Drop: { readonly [index: string]: IDrop_DropRow } = {};
/* table[Equip_Forge] define:  */
export interface IEquip_ForgeRow {
	readonly ID: number; //ID
	readonly level: number; //锻造等级
	readonly position: number; //装备部位
	readonly property: number[][]; //属性加成
	readonly expenseitem: number[][]; //锻造消耗
}
export const Equip_Forge: { readonly [index: string]: IEquip_ForgeRow } = {};
/* table[Equip_Suit] define:  */
export interface IEquip_SuitRow {
	readonly id: number; //id
	readonly condition: number[][]; //套装条件
	readonly effect: number[][]; //套装效果
	readonly quality: number; //套装品质
	readonly name: string; //套装名称
}
export const Equip_Suit: { readonly [index: string]: IEquip_SuitRow } = {};
/* table[Experience_Experience] define:  */
export interface IExperience_ExperienceRow {
	readonly ID: number; //ID
	readonly LevelName: string; //关卡名称
	readonly functionID: number; //功能表id
	readonly ShowReward: number[][]; //展示道具
	readonly DailyTimes: number; //每日挑战次数
	readonly BuyTimesCost: number[][]; //次数购买花费
	readonly BuyTimeLimit: number; //每日购买次数
}
export const Experience_Experience: { readonly [index: string]: IExperience_ExperienceRow } = {};
/* table[Experience_AbyssReward] define:  */
export interface IExperience_AbyssRewardRow {
	readonly ID: number; //ID
	readonly Level: number; //层数
	readonly Reward: number[][]; //奖励
}
export const Experience_AbyssReward: { readonly [index: string]: IExperience_AbyssRewardRow } = {};
/* table[Experience_AbyssLevelGE] define:  */
export interface IExperience_AbyssLevelGERow {
	readonly ID: number; //ID
	readonly type: number; //类型
	readonly name: string; //名字
	readonly desc: string; //描述
	readonly effect: number; //GE效果
	readonly icon: string; //技能icon
}
export const Experience_AbyssLevelGE: { readonly [index: string]: IExperience_AbyssLevelGERow } = {};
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
/* table[Gem_GemPond] define:  */
export interface IGem_GemPondRow {
	readonly ID: number; //id
	readonly quality: number; //品质
	readonly Part: number; //部位
	readonly GemPool: number[]; //宝石池
}
export const Gem_GemPond: { readonly [index: string]: IGem_GemPondRow } = {};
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
/* table[guide_constant] define:  */
export interface Iguide_constantRow {
	readonly ID: number; //ID
	readonly Name: string; //常量名
	readonly Value1: number; //常量值Int
	readonly Value2: number; //结束引导ID
	readonly Value3: number[]; //常量值Int数组
}
export const guide_constant: { readonly [index: string]: Iguide_constantRow } = {};
/* table[help_help] define:  */
export interface Ihelp_helpRow {
	readonly HelpID: number; //ID
	readonly HelpTitle: string; //标题
	readonly HelpText: string; //文本内容
	readonly IconHelp: string; //资源字段
}
export const help_help: { readonly [index: string]: Ihelp_helpRow } = {};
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
/* table[HongBao_Type] define:  */
export interface IHongBao_TypeRow {
	readonly ID: number; //类型ID
	readonly Name: string; //红包名称
	readonly Content: string; //红包内容
}
export const HongBao_Type: { readonly [index: string]: IHongBao_TypeRow } = {};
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
/* table[LevelExp_levelExp] define:  */
export interface ILevelExp_levelExpRow {
	readonly ID: number; //等级
	readonly role_exp: number; //所需经验
	readonly reward: number[][]; //升级奖励
	readonly UnlockRes: string; //解锁内容icon
	readonly UnlockTitle: string; //解锁内容标题
	readonly UnlockRewardDesc: string; //解锁内容描述
	readonly PreviewRewardIcon1: string; //内容预览icon1
	readonly PreviewTitle1: string; //内容预览标题1
	readonly PreviewRewardDesc1: string; //功能预览描述1
	readonly PreviewRewardIcon2: string; //内容预览icon2
	readonly PreviewTitle2: string; //内容预览标题2
	readonly PreviewRewardDesc2: string; //功能预览描述2
}
export const LevelExp_levelExp: { readonly [index: string]: ILevelExp_levelExpRow } = {};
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
/* table[Mail_mail] define:  */
export interface IMail_mailRow {
	readonly MailID: number; //邮件ID
	readonly title: string; //邮件标题
	readonly theme: string; //邮件主题
	readonly content: string; //邮件内容
	readonly prize: number[]; //附件奖励
}
export const Mail_mail: { readonly [index: string]: IMail_mailRow } = {};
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
/* table[Mecha_MechaLevel] define:  */
export interface IMecha_MechaLevelRow {
	readonly ID: number; //ID
	readonly Level: number; //等级
	readonly Attr: number[][]; //属性
	readonly LevelCost: number[][]; //升级花费
}
export const Mecha_MechaLevel: { readonly [index: string]: IMecha_MechaLevelRow } = {};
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
/* table[Mecha_ChipSuit] define:  */
export interface IMecha_ChipSuitRow {
	readonly ID: number; //ID
	readonly condition: number[][]; //套装条件
	readonly effect: number[][]; //套装效果
}
export const Mecha_ChipSuit: { readonly [index: string]: IMecha_ChipSuitRow } = {};
/* table[Mecha_ChipLevel] define:  */
export interface IMecha_ChipLevelRow {
	readonly ID: number; //ID
	readonly Level: number; //等级
	readonly Value: number; //基础属性数值
	readonly NeedExp: number; //升级所需经验
}
export const Mecha_ChipLevel: { readonly [index: string]: IMecha_ChipLevelRow } = {};
/* table[Mecha_ChipAttach] define:  */
export interface IMecha_ChipAttachRow {
	readonly ID: number; //ID
	readonly AttachAttr: number[][]; //芯片附加属性
}
export const Mecha_ChipAttach: { readonly [index: string]: IMecha_ChipAttachRow } = {};
/* table[Message_mes] define:  */
export interface IMessage_mesRow {
	readonly id: number; //文本id
	readonly message_type: number; //消息类型
	readonly message_range_type: number; //消息模块
	readonly message_zh_CN: string; //中文文本
}
export const Message_mes: { readonly [index: string]: IMessage_mesRow } = {};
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
/* table[Monster_Monster] define:  */
export interface IMonster_MonsterRow {
	readonly id: number; //ID
	readonly MonsterName: string; //怪物名称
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
}
export const Monster_Monster: { readonly [index: string]: IMonster_MonsterRow } = {};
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
/* table[Name_name] define:  */
export interface IName_nameRow {
	readonly ID: number; //ID
	readonly Txt_type: number; //文本类型
	readonly content: string; //文本内容
}
export const Name_name: { readonly [index: string]: IName_nameRow } = {};
/* table[Notice_Notice] define:  */
export interface INotice_NoticeRow {
	readonly ID: number; //id
	readonly Name: string; //模块
	readonly context: string; //公告内容
	readonly lock: number[][]; //解锁条件
	readonly prioritize: number; //优先级
}
export const Notice_Notice: { readonly [index: string]: INotice_NoticeRow } = {};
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
/* table[Price_price] define:  */
export interface IPrice_priceRow {
	readonly ID: number; //id
	readonly Name: string; //名字
	readonly Price: number; //购买价格
	readonly Recharge_type: number; //购买成功反馈
}
export const Price_price: { readonly [index: string]: IPrice_priceRow } = {};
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
/* table[Rank_Rank] define:  */
export interface IRank_RankRow {
	readonly ID: number; //ID
	readonly RankType: number; //排行榜类型
	readonly Rank: number[]; //排名区间
	readonly AchieveRewards: number[][]; //奖励
}
export const Rank_Rank: { readonly [index: string]: IRank_RankRow } = {};
/* table[Rank_RankReward] define:  */
export interface IRank_RankRewardRow {
	readonly ID: number; //ID
	readonly LevelProgress: number[]; //关卡进度
	readonly AchieveRewards: number[][]; //奖励
}
export const Rank_RankReward: { readonly [index: string]: IRank_RankRewardRow } = {};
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
/* table[Recruit_Constant] define:  */
export interface IRecruit_ConstantRow {
	readonly ID: number; //ID
	readonly Name: string; //常量名
	readonly value3: number; //常量int数值
	readonly Value1: number[][]; //常量值Int数组
	readonly Value2: number[]; //常量值Int数组2
}
export const Recruit_Constant: { readonly [index: string]: IRecruit_ConstantRow } = {};
/* table[Resources_Resources] define:  */
export interface IResources_ResourcesRow {
	readonly id: number; //ID
	readonly desc: string; //描述
	readonly type: number; //类型
	readonly Res: string; //资源
}
export const Resources_Resources: { readonly [index: string]: IResources_ResourcesRow } = {};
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
	readonly sublevelWaves: number[]; //关卡包含波次id
	readonly ActionCardTemplate: number; //关卡行为卡模板
	readonly scene_order: number; //关卡序号
	readonly Sub_type: number; //关卡难度类型
	readonly Scene_name: string; //关卡名称
	readonly LevelBG: string; //关卡小背景图
	readonly time: number; //关卡限时
	readonly scene_no: string; //资源编号
	readonly enemylist: number[]; //敌方单位展示
	readonly is_challenge: number; //是否挑战关
	readonly is_boss: number; //是否boss关
	readonly UnitChooseWaves: number[]; //小兵三选一触发波次
	readonly drop_item: number[][]; //关卡掉落
	readonly prize1: number[][]; //1星奖励
	readonly prize2: number[][]; //2星奖励
	readonly prize3: number[][]; //3星奖励
	readonly SpecialReward: number[][]; //特殊节点奖励
	readonly TeamReward: number[][]; //组队通关奖励
	readonly GameExp: number[]; //局内升级经验
	readonly RewardLimit: number; //薪火之证获得上限
	readonly GetGold: number; //挂机金币收益/时
	readonly GetBook: number; //挂机技能手册收益/时
	readonly drop_id: number[]; //掉落ID
	readonly PowerNeed: number; //快速通关战力
	readonly JYhpBar: number; //局内精英血条数
	readonly BossHpBar: number; //局内首领血条数
	readonly Rank_reward: number[][]; //关卡记录奖励
}
export const Scene_Scene: { readonly [index: string]: IScene_SceneRow } = {};
/* table[Scene_Waves] define:  */
export interface IScene_WavesRow {
	readonly wave_id: number; //波次ID
	readonly wave: number; //波数
	readonly time: number; //初始时间
	readonly enemy_id: number; //怪物ID
	readonly enemy_qty: number; //出怪总数量
	readonly enemy_num: number; //单次出怪数量
	readonly time_lag: number; //出怪间隔
	readonly enemy_atk: number; //敌人攻击系数(百分比)
	readonly enemy_hp: number; //敌人生命系数(百分比)
	readonly type: number; //类型
	readonly road: number[]; //刷新赛道
}
export const Scene_Waves: { readonly [index: string]: IScene_WavesRow } = {};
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
/* table[SevenDaysReward_Active] define:  */
export interface ISevenDaysReward_ActiveRow {
	readonly ID: number; //ID
	readonly ActiveNum: number; //活跃达标值
	readonly reward: number[][]; //奖励
}
export const SevenDaysReward_Active: { readonly [index: string]: ISevenDaysReward_ActiveRow } = {};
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
/* table[signin_daily] define:  */
export interface Isignin_dailyRow {
	readonly Day: number; //天数
	readonly Goods: number[][]; //奖励物品
}
export const signin_daily: { readonly [index: string]: Isignin_dailyRow } = {};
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
/* table[Skin_Skin] define:  */
export interface ISkin_SkinRow {
	readonly ID: number; //ID
	readonly SkinName: string; //皮肤名称
	readonly Quality: number; //皮肤品质
	readonly SkinRes: string; //皮肤资源
	readonly SkillIconRes: string; //技能图标
	readonly LockAvata: number; //解锁头像
	readonly DefaultShow: number; //默认显示
}
export const Skin_Skin: { readonly [index: string]: ISkin_SkinRow } = {};
/* table[Skin_SkinLevel] define:  */
export interface ISkin_SkinLevelRow {
	readonly ID: number; //ID
	readonly SkinName: string; //皮肤名称
	readonly Stage: number; //星级
	readonly BaseAttr: number[][]; //基础属性加成
	readonly UnlockSkill: number[][]; //解锁技能
	readonly SkillType: number; //技能类型
	readonly SkillName: string; //技能名
	readonly SkillDesc: string; //技能描述
	readonly Cost: number[][]; //解锁消耗
	readonly CostReplace: number[][]; //升星消耗替代
}
export const Skin_SkinLevel: { readonly [index: string]: ISkin_SkinLevelRow } = {};
/* table[Soldier_Soldier] define:  */
export interface ISoldier_SoldierRow {
	readonly ID: number; //ID
	readonly Name: string; //佣兵名称
	readonly QuityType: number; //品质类型
	readonly StartQuity: number; //初始品质
	readonly Res: string; //佣兵ICON
}
export const Soldier_Soldier: { readonly [index: string]: ISoldier_SoldierRow } = {};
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
/* table[Soldier_SoldierSkill] define:  */
export interface ISoldier_SoldierSkillRow {
	readonly ID: number; //ID
	readonly Name: string; //所属佣兵
	readonly SkillName: string; //技能名称
	readonly SkillDesc: string; //技能描述
	readonly Res: string; //技能ICON
}
export const Soldier_SoldierSkill: { readonly [index: string]: ISoldier_SoldierSkillRow } = {};
/* table[Soldier_SoldierLevel] define:  */
export interface ISoldier_SoldierLevelRow {
	readonly ID: number; //ID
	readonly Level: number; //等级
	readonly Attr: number[][]; //属性
	readonly LevelCost: number[][]; //升级花费
}
export const Soldier_SoldierLevel: { readonly [index: string]: ISoldier_SoldierLevelRow } = {};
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
/* table[Spear_SpearSkin] define:  */
export interface ISpear_SpearSkinRow {
	readonly ID: number; //ID
	readonly Name: string; //皮肤名称
	readonly Quality: number; //皮肤品质
	readonly Stage: number; //星级
	readonly SkinRes: string; //皮肤资源
	readonly Attr: number[][]; //属性加成
	readonly Cost: number[][]; //解锁消耗
	readonly CostReplace: number[][]; //升星消耗替代
}
export const Spear_SpearSkin: { readonly [index: string]: ISpear_SpearSkinRow } = {};
/* table[SpecialPower_SpecialPower] define:  */
export interface ISpecialPower_SpecialPowerRow {
	readonly ID: number; //特权ID
	readonly PrivilegeName: string; //特权名称
	readonly NumType: number; //数值类型
	readonly Stacking: number; //唯一
}
export const SpecialPower_SpecialPower: { readonly [index: string]: ISpecialPower_SpecialPowerRow } = {};
/* table[Task_Task] define:  */
export interface ITask_TaskRow {
	readonly ID: number; //每日任务ID
	readonly categories: number; //任务类型
	readonly text: string; //任务文本
	readonly request: number; //条件参数值
	readonly reward: number[][]; //奖励
	readonly Delivery: number; //功能投放
}
export const Task_Task: { readonly [index: string]: ITask_TaskRow } = {};
/* table[Task_TaskActive] define:  */
export interface ITask_TaskActiveRow {
	readonly ID: number; //ID
	readonly ActiveNum: number; //活跃达标值
	readonly reward: number[][]; //奖励
}
export const Task_TaskActive: { readonly [index: string]: ITask_TaskActiveRow } = {};
/* table[Task_maintask] define:  */
export interface ITask_maintaskRow {
	readonly ID: number; //任务ID
	readonly Type: number; //任务枚举ID
	readonly IsAccumulative: number; //是否可累计
	readonly Value: number[]; //条件参数
	readonly TaskTitle: string; //任务标题
	readonly TaskText: string; //任务文本
	readonly TaskAwards: number[][]; //任务奖励
	readonly GuideType: number; //跳转类型
}
export const Task_maintask: { readonly [index: string]: ITask_maintaskRow } = {};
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
/* table[Wall_WallEffect] define:  */
export interface IWall_WallEffectRow {
	readonly ID: number; //ID
	readonly Desc: string; //效果描述
	readonly UnlockLevel: number; //解锁等级
}
export const Wall_WallEffect: { readonly [index: string]: IWall_WallEffectRow } = {};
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
		}
		MakeReadonly(Activity_Activity);

		for (const r of data.Activity_activityitem){
			(<any>Activity_activityitem[r[0]]) = {act_item_id: r[0], act_id: r[1], RewardEmail: r[2], act_condition: r[3], limit: r[4], OldPrice: r[5], Price: r[6], act_condition_min: r[7], act_condition_max: r[8], Reward: r[9], act_order: r[10], act_item: r[11], act_is_last_file: r[12] };
		}
		MakeReadonly(Activity_activityitem);

		for (const r of data.Activity_activitytime){
			(<any>Activity_activitytime[r[0]]) = {id: r[0], act_s_time: r[1], act_e_time: r[2], act_gs_time: r[3], act_ge_time: r[4] };
		}
		MakeReadonly(Activity_activitytime);

		for (const r of data.Alliance_AllianceHall){
			(<any>Alliance_AllianceHall[r[0]]) = {ID: r[0], HallLV: r[1], UpGradeEx: r[2], MemberNums: r[3], AssistantrNums: r[4], EliteNums: r[5], LevelDesc: r[6] };
		}
		MakeReadonly(Alliance_AllianceHall);

		for (const r of data.Alliance_AllianceActive){
			(<any>Alliance_AllianceActive[r[0]]) = {ID: r[0], lv: r[1], ActiveRward: r[2], ActiveRwardNum: r[3] };
		}
		MakeReadonly(Alliance_AllianceActive);

		for (const r of data.Alliance_AllianceTask){
			(<any>Alliance_AllianceTask[r[0]]) = {ID: r[0], TaskType: r[1], desc: r[2], lv: r[3], TaskRward: r[4], is_regular: r[5], GuideType: r[6] };
		}
		MakeReadonly(Alliance_AllianceTask);

		for (const r of data.Alliance_AllianceHelp){
			(<any>Alliance_AllianceHelp[r[0]]) = {ID: r[0], HelpNums: r[1], TaskRward: r[2], TaskRwardNum: r[3] };
		}
		MakeReadonly(Alliance_AllianceHelp);

		for (const r of data.Alliance_AllianceAchieve){
			(<any>Alliance_AllianceAchieve[r[0]]) = {ID: r[0], HelpNums: r[1], AchieveRward: r[2], GuildHitNum: r[3], GuildHitReward: r[4] };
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
			(<any>Attr_Attr[r[0]]) = {ID: r[0], key: r[1], name: r[2], notes: r[3], valuetype: r[4], Default: r[5], SelectObject: r[6], MaxValue: r[7], IsTime: r[8], AttrIbutte: r[9], attr_type: r[10], Attribute_icon: r[11] };
		}
		MakeReadonly(Attr_Attr);

		for (const r of data.Attr_Instance){
			(<any>Attr_Instance[r[0]]) = {attr_id: r[0], Attack: r[1], CriticalStrike: r[2], CriticalDamage: r[3], IceDamage: r[4], ElectricityDamage: r[5], WindDamage: r[6], FireDamage: r[7], EnergyDamage: r[8], OutputDamage: r[9], SpearDamage: r[10], PhysicsDamage: r[11], SkillCooling: r[12], FirearmsAttack: r[13], GunPenetration: r[14], WYDDamage: r[15], BurstDamage: r[16], DCCCDamage: r[17], GBDDamage: r[18], ReloadSpeed: r[19], BulletNum: r[20] };
		}
		MakeReadonly(Attr_Instance);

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
		}
		MakeReadonly(chat_constant);

		for (const r of data.Constant_constant){
			(<any>Constant_constant[r[0]]) = {ID: r[0], Name: r[1], Value1: r[2], Value2: r[3], Value3: r[4], Value4: r[5], Value5: r[6], Value6: r[7] };
		}
		MakeReadonly(Constant_constant);

		for (const r of data.Core_Core){
			(<any>Core_Core[r[0]]) = {ID: r[0], IsCore: r[1], Name: r[2], MinionType: r[3], quality: r[4], Detail: r[5], NeedLevel: r[6], SkillRange: r[7], SkillCDTag: r[8], Res: r[9], Model: r[10] };
		}
		MakeReadonly(Core_Core);

		for (const r of data.Core_CoreLevel){
			(<any>Core_CoreLevel[r[0]]) = {ID: r[0], Name: r[1], Level: r[2], CriticalDamage: r[3], LevelCost: r[4], Attr1: r[5], Attr2: r[6], Attr3: r[7], EffectName: r[8], UnlockEffect: r[9], EffectShow: r[10], EffectDesc1: r[11], EffectDesc2: r[12] };
		}
		MakeReadonly(Core_CoreLevel);

		for (const r of data.Core_CoreSkin){
			(<any>Core_CoreSkin[r[0]]) = {ID: r[0], CoreName: r[1], Quality: r[2], SkinRes: r[3], SkillIconRes: r[4], DefaultShow: r[5] };
		}
		MakeReadonly(Core_CoreSkin);

		for (const r of data.Core_CoreSkinLevel){
			(<any>Core_CoreSkinLevel[r[0]]) = {ID: r[0], CoreName: r[1], Stage: r[2], BaseAttr: r[3], SPAttr: r[4], UnlockSkill: r[5], SkillType: r[6], SkillName: r[7], SkillDesc: r[8], Cost: r[9], CostReplace: r[10] };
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
			(<any>Drop_Drop[r[0]]) = {ID: r[0], name: r[1], RewardType: r[2], D_drop: r[3], D_item: r[4], rate_type: r[5], rate_num: r[6], D_num: r[7], D_numrate: r[8], BoxIcon: r[9] };
		}
		MakeReadonly(Drop_Drop);

		for (const r of data.Equip_Forge){
			(<any>Equip_Forge[r[0]]) = {ID: r[0], level: r[1], position: r[2], property: r[3], expenseitem: r[4] };
		}
		MakeReadonly(Equip_Forge);

		for (const r of data.Equip_Suit){
			(<any>Equip_Suit[r[0]]) = {id: r[0], condition: r[1], effect: r[2], quality: r[3], name: r[4] };
		}
		MakeReadonly(Equip_Suit);

		for (const r of data.Experience_Experience){
			(<any>Experience_Experience[r[0]]) = {ID: r[0], LevelName: r[1], functionID: r[2], ShowReward: r[3], DailyTimes: r[4], BuyTimesCost: r[5], BuyTimeLimit: r[6] };
		}
		MakeReadonly(Experience_Experience);

		for (const r of data.Experience_AbyssReward){
			(<any>Experience_AbyssReward[r[0]]) = {ID: r[0], Level: r[1], Reward: r[2] };
		}
		MakeReadonly(Experience_AbyssReward);

		for (const r of data.Experience_AbyssLevelGE){
			(<any>Experience_AbyssLevelGE[r[0]]) = {ID: r[0], type: r[1], name: r[2], desc: r[3], effect: r[4], icon: r[5] };
		}
		MakeReadonly(Experience_AbyssLevelGE);

		for (const r of data.Experience_Constant){
			(<any>Experience_Constant[r[0]]) = {ID: r[0], Value1: r[1], Value2: r[2], Value3: r[3], Value4: r[4], Value5: r[5] };
		}
		MakeReadonly(Experience_Constant);

		for (const r of data.FirstRecharge_FirstRecharge){
			(<any>FirstRecharge_FirstRecharge[r[0]]) = {Id: r[0], RewardType: r[1], Price: r[2], Reward: r[3], Openlevel: r[4], costid: r[5] };
		}
		MakeReadonly(FirstRecharge_FirstRecharge);

		for (const r of data.formula_formula){
			(<any>formula_formula[r[0]]) = {Id: r[0], FormulaString: r[1], ParamSource1: r[2], ParamSource2: r[3], ParamSource3: r[4], ParamSource4: r[5], ParamSource5: r[6], ParamSource6: r[7] };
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
		}
		MakeReadonly(Gem_GemPond);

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
		}
		MakeReadonly(Item_item);

		for (const r of data.LevelExp_levelExp){
			(<any>LevelExp_levelExp[r[0]]) = {ID: r[0], role_exp: r[1], reward: r[2], UnlockRes: r[3], UnlockTitle: r[4], UnlockRewardDesc: r[5], PreviewRewardIcon1: r[6], PreviewTitle1: r[7], PreviewRewardDesc1: r[8], PreviewRewardIcon2: r[9], PreviewTitle2: r[10], PreviewRewardDesc2: r[11] };
		}
		MakeReadonly(LevelExp_levelExp);

		for (const r of data.LevelGiftPack_Levelgiftpack){
			(<any>LevelGiftPack_Levelgiftpack[r[0]]) = {ID: r[0], Name: r[1], Reward: r[2], Limit: r[3], condition: r[4], price: r[5], ShowLevel: r[6] };
		}
		MakeReadonly(LevelGiftPack_Levelgiftpack);

		for (const r of data.Mail_mail){
			(<any>Mail_mail[r[0]]) = {MailID: r[0], title: r[1], theme: r[2], content: r[3], prize: r[4] };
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
			(<any>Monster_Monster[r[0]]) = {id: r[0], MonsterName: r[1], MonsterType: r[2], PosType: r[3], BasicHp: r[4], BasicAttack: r[5], AttrType2: r[6], AttrValue2: r[7], SkillID: r[8], UnlockLv: r[9], UnlockLevelID: r[10], DeathSound: r[11], GameExp: r[12], Avatar: r[13], Model: r[14], ATKActionTime: r[15], moveType: r[16], moveParams: r[17], Scale: r[18], illustratedScale: r[19], colliderType: r[20], colliderParams: r[21], MonsterDescribe: r[22], CollectReward: r[23], SuggestSkill: r[24] };
		}
		MakeReadonly(Monster_Monster);

		for (const r of data.MonthCard_MonthCard){
			(<any>MonthCard_MonthCard[r[0]]) = {ID: r[0], CardName: r[1], PrivilegeCard: r[2], DuartionDays: r[3], ImmediatelyAward: r[4], DailyAward: r[5], ActivityID: r[6], MailID: r[7] };
		}
		MakeReadonly(MonthCard_MonthCard);

		for (const r of data.Name_name){
			(<any>Name_name[r[0]]) = {ID: r[0], Txt_type: r[1], content: r[2] };
		}
		MakeReadonly(Name_name);

		for (const r of data.Notice_Notice){
			(<any>Notice_Notice[r[0]]) = {ID: r[0], Name: r[1], context: r[2], lock: r[3], prioritize: r[4] };
		}
		MakeReadonly(Notice_Notice);

		for (const r of data.PassReward_PassReward){
			(<any>PassReward_PassReward[r[0]]) = {ID: r[0], Stage: r[1], ActivityID: r[2], BuyType: r[3], Cost: r[4], cost_id: r[5] };
		}
		MakeReadonly(PassReward_PassReward);

		for (const r of data.PassReward_PassLevel){
			(<any>PassReward_PassLevel[r[0]]) = {ID: r[0], PassType: r[1], Stage: r[2], LevelType: r[3], NeedExp: r[4], Reward1: r[5], Reward2: r[6], Reward3: r[7] };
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
		}
		MakeReadonly(Quality_quality);

		for (const r of data.RandomEvent_RandomEvent){
			(<any>RandomEvent_RandomEvent[r[0]]) = {ID: r[0], Eventtype: r[1], Person: r[2], Story: r[3], reward_1: r[4], price: r[5], reward_2: r[6] };
		}
		MakeReadonly(RandomEvent_RandomEvent);

		for (const r of data.Rank_Rank){
			(<any>Rank_Rank[r[0]]) = {ID: r[0], RankType: r[1], Rank: r[2], AchieveRewards: r[3] };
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
			(<any>Scene_Scene[r[0]]) = {Scene_id: r[0], Scene_type: r[1], ChapterID: r[2], ChapterName: r[3], InteriorID: r[4], NormalACDropGroup: r[5], LuckyACDropGroup: r[6], enemyatk: r[7], enemyhp: r[8], enemyatk1: r[9], enemyhp1: r[10], enemyatk2: r[11], enemyhp2: r[12], sublevelWaves: r[13], ActionCardTemplate: r[14], scene_order: r[15], Sub_type: r[16], Scene_name: r[17], LevelBG: r[18], time: r[19], scene_no: r[20], enemylist: r[21], is_challenge: r[22], is_boss: r[23], UnitChooseWaves: r[24], drop_item: r[25], prize1: r[26], prize2: r[27], prize3: r[28], SpecialReward: r[29], TeamReward: r[30], GameExp: r[31], RewardLimit: r[32], GetGold: r[33], GetBook: r[34], drop_id: r[35], PowerNeed: r[36], JYhpBar: r[37], BossHpBar: r[38], Rank_reward: r[39] };
		}
		MakeReadonly(Scene_Scene);

		for (const r of data.Scene_Waves){
			(<any>Scene_Waves[r[0]]) = {wave_id: r[0], wave: r[1], time: r[2], enemy_id: r[3], enemy_qty: r[4], enemy_num: r[5], time_lag: r[6], enemy_atk: r[7], enemy_hp: r[8], type: r[9], road: r[10] };
		}
		MakeReadonly(Scene_Waves);

		for (const r of data.Scene_Leveldrop){
			(<any>Scene_Leveldrop[r[0]]) = {wave_id: r[0], drop1: r[1], drop2: r[2], drop3: r[3], drop4: r[4], drop5: r[5], drop6: r[6], drop7: r[7], drop8: r[8], drop9: r[9] };
		}
		MakeReadonly(Scene_Leveldrop);

		for (const r of data.SevenDaysReward_Task){
			(<any>SevenDaysReward_Task[r[0]]) = {ID: r[0], categories: r[1], days: r[2], text: r[3], request: r[4], reward: r[5], GuideType: r[6], IsAccumulative: r[7], Delivery: r[8] };
		}
		MakeReadonly(SevenDaysReward_Task);

		for (const r of data.SevenDaysReward_Active){
			(<any>SevenDaysReward_Active[r[0]]) = {ID: r[0], ActiveNum: r[1], reward: r[2] };
		}
		MakeReadonly(SevenDaysReward_Active);

		for (const r of data.Shop_shop){
			(<any>Shop_shop[r[0]]) = {ID: r[0], shoptype: r[1], Buytype: r[2], item: r[3], CurrencyNum: r[4], Buytimestype: r[5], Buytimes: r[6], sort: r[7], is_regular: r[8], tage: r[9], profit_func: r[10], condition: r[11] };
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
			(<any>Skin_Skin[r[0]]) = {ID: r[0], SkinName: r[1], Quality: r[2], SkinRes: r[3], SkillIconRes: r[4], LockAvata: r[5], DefaultShow: r[6] };
		}
		MakeReadonly(Skin_Skin);

		for (const r of data.Skin_SkinLevel){
			(<any>Skin_SkinLevel[r[0]]) = {ID: r[0], SkinName: r[1], Stage: r[2], BaseAttr: r[3], UnlockSkill: r[4], SkillType: r[5], SkillName: r[6], SkillDesc: r[7], Cost: r[8], CostReplace: r[9] };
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
			(<any>Spear_SpearSkin[r[0]]) = {ID: r[0], Name: r[1], Quality: r[2], Stage: r[3], SkinRes: r[4], Attr: r[5], Cost: r[6], CostReplace: r[7] };
		}
		MakeReadonly(Spear_SpearSkin);

		for (const r of data.SpecialPower_SpecialPower){
			(<any>SpecialPower_SpecialPower[r[0]]) = {ID: r[0], PrivilegeName: r[1], NumType: r[2], Stacking: r[3] };
		}
		MakeReadonly(SpecialPower_SpecialPower);

		for (const r of data.Task_Task){
			(<any>Task_Task[r[0]]) = {ID: r[0], categories: r[1], text: r[2], request: r[3], reward: r[4], Delivery: r[5] };
		}
		MakeReadonly(Task_Task);

		for (const r of data.Task_TaskActive){
			(<any>Task_TaskActive[r[0]]) = {ID: r[0], ActiveNum: r[1], reward: r[2] };
		}
		MakeReadonly(Task_TaskActive);

		for (const r of data.Task_maintask){
			(<any>Task_maintask[r[0]]) = {ID: r[0], Type: r[1], IsAccumulative: r[2], Value: r[3], TaskTitle: r[4], TaskText: r[5], TaskAwards: r[6], GuideType: r[7] };
		}
		MakeReadonly(Task_maintask);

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
		}
		MakeReadonly(Wall_WallEffectLevel);

		for (const r of data.Wall_WallSkin){
			(<any>Wall_WallSkin[r[0]]) = {ID: r[0], Name: r[1], Quality: r[2], SkinRes: r[3], Skill: r[4], Cost: r[5] };
		}
		MakeReadonly(Wall_WallSkin);

		for (const r of data.Wall_WallSkinUp){
			(<any>Wall_WallSkinUp[r[0]]) = {ID: r[0], SkinID: r[1], Star: r[2], SkinRes: r[3], Skill: r[4], SkillName: r[5], SkillDesc: r[6], Cost: r[7], CostReplace: r[8], SkinAttr: r[9] };
		}
		MakeReadonly(Wall_WallSkinUp);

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