
//枚举所有UI
export const UIEnum = {
  ///////////////////////////////////////框架内部UI//////////////////////////////////////


  /////////////////////////////////////普通UI////////////////////////////////////////////

  /** 登录UI */
  UILogin: {
    name: 'UILogin',
    prefab: 'modules/Login/prefab/UILogin',
  },

  /** 游客登录UI */
  UIGuestLogin: {
    name: 'UIGuestLogin',
    prefab: 'modules/Login/prefab/UIGuestLogin',
  },

  /** 加载UI */
  UILoad: {
    name: 'UILoad',
    prefab: 'modules/Load/prefab/UILoad',
  },

  /** 起始UI */
  UIOpen: {
    name: 'UIOpen',
    prefab: 'modules/Open/prefab/UIOpen',
  },

  /** 玩家信息 */
  UIPlayerInfo: {
    name: 'PlayerInfo',
    prefab: 'modules/Player/PlayerInfo',
  },

  /** 主页UI */
  UIHome: {
    name: 'UIHome',
    prefab: 'modules/Home/prefab/Main/UIHome',
  },

  /** 主页战斗 */
  UIMain: {
    name: 'UIMain',
    prefab: 'modules/Home/prefab/Main/UImain',
  },

  /** 主页关卡选择页面 */
  UILevelList: {
    name: 'UILevelList',
    prefab: 'modules/Home/prefab/UILevelList',
  },

  /** 关卡详情 */
  UILevelDetail: {
    name: 'UILevelDetail',
    prefab: 'modules/Home/prefab/UILevelDetail',
  },

  /** 怪物详情 */
  UIEnemyTip: {
    name: 'UIEnemyTip',
    prefab: 'modules/Home/prefab/UIEnemyTip',
  },

  /** 关卡宝箱奖励预览 */
  UILevelRewardShow: {
    name: 'UILevelRewardShow',
    prefab: 'modules/Home/prefab/UILevelRewardShow',
  },

  /**通用文字提示 */
  UITips: {
    name: 'UITips',
    prefab: 'modules/Common/TextTips/UITips',
  },

  /**随机事件 */
  UIRandomEvent: {
    name: 'RandomEvent',
    prefab: 'modules/Home/prefab/RandomEvent',
  },

  /**每日任务 */
  UIDailyTask: {
    name: 'DailyTask',
    prefab: 'modules/Task/prefab/DailyTask',
  },

  /** 新手任务 */
  UIMainTask: {
    name: 'MainTask',
    prefab: 'modules/Task/prefab/MainTask',
  },

  /**邮件系统 */
  UIMailSystem: {
    name: 'UIMailSystem',
    prefab: 'modules/mail/prefab/UIMailSystem',
  },

  /**系统邮件 */
  UIMailSystemmail: {
    name: 'UIMailSystemmail',
    prefab: 'modules/mail/prefab/UIMailSystemmail',
  },

  /**体力界面 */
  UIEnergy: {
    name: 'Energy',
    prefab: 'modules/Energy/Energy',
  },

  /**体力购买界面 */
  UIBuyEnergy: {
    name: 'BuyEnergy',
    prefab: 'modules/Energy/BuyEnergy',
  },

  /**食堂界面 */
  UISavedEnergy: {
    name: 'SavedEnergy',
    prefab: 'modules/Energy/SavedEnergy',
  },

  /**玩法预览 */
  UIWay: {
    name: 'Way',
    prefab: 'modules/Way/Way',
  },

  /**金砖购买 */
  UIGoldStoreshop: {
    name: 'UIGoldStoreshop',
    prefab: 'modules/Store/prefab/Main/UIGoldStoreshop',
  },

  /**商城物品详情 */
  UIStoreDetails: {
    name: 'UIStoreDetails',
    prefab: 'modules/Store/prefab/UIStoreDetails',
  },

  /**商城购买物品 */
  UIPurchase: {
    name: 'UIPurchase',
    prefab: 'modules/Store/prefab/UIPurchase',
  },

  //商城抽奖页面
  UIRecruitgain: {
    name: 'UIRecruitgain',
    prefab: 'modules/Store/prefab/UIRecruitgain',
  },

  //商城提示
  UIStoreTip: {
    name: 'UIStoreTip',
    prefab: 'modules/Store/prefab/UIStoreTip',
  },

  //商城宝箱详情
  UIChestIntroduct: {
    name: 'UIChestIntroduct',
    prefab: 'modules/Store/prefab/UIChestIntroduct',
  },
  //首充
  UIDiamondShop: {
    name: 'UIDiamondShop',
    prefab: 'modules/Store/prefab/UIDiamondShop',
  },

  //聊天详情
  UIChatParticulars: {
    name: 'UIChatParticulars',
    prefab: 'modules/chat/prefab/UIChatParticulars',
  },

  //道具详情页
  UIItemtip: {
    name: 'UIItemtip',
    prefab: 'modules/Equipment/prefab/UIItemtip',
  },
  //皮肤详情页
  UIGreatItemDetail: {
    name: 'GreatItemDetail',
    prefab: 'modules/Common/item/item/GreatItemDetail',
  },

  //宝石镶嵌页
  UIEquipGemSetting: {
    name: 'UIEquipGemSetting',
    prefab: 'modules/Equipment/prefab/UIEquipGemSetting',
  },

  // 技能描述tip
  UISkillDescTip: {
    name: 'UISkillDescTip',
    prefab: 'modules/Equipment/prefab/UISkillDescTip',
  },

  //装备详情页
  UIEquipmentDetails: {
    name: 'UIEquipmentDetails',
    prefab: 'modules/Equipment/prefab/UIEquipmentDetails',
  },

  //跑马灯
  UIHorseRaceLamp: {
    name: 'UIHorseRaceLamp',
    prefab: 'modules/Common/HorseRaceLamp/UIHorseRaceLamp',
  },

  //枪械养成的属性弹窗界面
  UISpearAttrtips: {
    name: 'UISpearAttrtips',
    prefab: 'modules/Spear/prefab/UISpearAttrtips',
  },
  //枪械养成的涂装界面
  // UISpearCoating: {
  //     name: 'UISpearCoating',
  //     prefab: 'modules/Spear/prefab/UISpearCoating',
  // },

  //枪械养成的研发界面
  // UISpearResearch: {
  //     name: 'UISpearResearch',
  //     prefab: 'modules/Spear/prefab/UISpearResearch',
  // },

  //枪械养成主界面
  UISpearMain: {
    name: 'UISpearMain',
    prefab: 'modules/Spear/prefab/UISpearMain',
  },

  //枪械养成研发弹窗
  UISpearTip: {
    name: 'UISpearTip',
    prefab: 'modules/Spear/prefab/UISpearTip',
  },
  //枪械养成研发属性弹窗
  UISpearLevelUp: {
    name: 'UISpearLevelUp',
    prefab: 'modules/Spear/prefab/UISpearLevelUp',
  },
  //枪械养成改装弹窗界面
  UISpearCoatTip: {
    name: 'UISpearCoatTip',
    prefab: 'modules/Spear/prefab/UISpearCoatTip',
  },

  //枪械解锁道具详情界面
  UISpearItemTip: {
    name: 'UISpearItemTip',
    prefab: 'modules/Spear/prefab/UISpearItemtip',
  },

  //枪械解锁道具详情界面
  UISpearUse: {
    name: 'UISpearUse',
    prefab: 'modules/Spear/prefab/UISpearUse',
  },

  //枪械解锁道具详情界面
  UISpearDecompose: {
    name: 'UISpearDecompose',
    prefab: 'modules/Spear/prefab/UISpearDecompose',
  },

  //枪械解锁道具详情界面
  UISpearActivation: {
    name: 'UISpearActivation',
    prefab: 'modules/Spear/prefab/UISpearActivation',
  },

  //枪械解锁道具详情界面
  UISpearStarUp: {
    name: 'UISpearStarUp',
    prefab: 'modules/Spear/prefab/UISpearStarUp',
  },

  //公用tab底界面
  UIShowTab: {
    name: 'UIShowTab',
    prefab: 'modules/Common/ShowTab/UIShowTab',
  },
  //图鉴专用界面
  UIResShowTab: {
    name: 'UIResShowTab',
    prefab: 'modules/Common/ShowTab/UIResShowTab',
  },
  //聊天专用界面
  UIShowTabChat: {
    name: 'UIShowTabChat',
    prefab: 'modules/Common/ShowTab/UIShowTabChat',
  },
  // 个人信息页面
  UIShowTabBottom: {
    name: 'UIShowTabBottom',
    prefab: 'modules/Common/ShowTab/UIShowTabBottom',
  },
  // 个人信息页面
  UIShowTabGuildBossReward: {
    name: 'UIShowTabGuildBossReward',
    prefab: 'modules/Common/ShowTab/UIShowTabGuildBossReward',
  },
  //装备锻造界面
  UIEquipmentForge: {
    name: 'UIEquipmentForge',
    prefab: 'modules/Equipment/prefab/UIEquipmentForge',
  },

  //装备洗练弹窗界面
  UIEquipRefine: {
    name: 'UIEquipRefine',
    prefab: 'modules/Equipment/prefab/UIEquipRefine',
  },

  //装备主界面
  UIEquipmentMain: {
    name: 'UIEquipmentMain',
    prefab: 'modules/Equipment/prefab/Main/UIEquipmentMain',
  },

  //装备套装效果页面
  UIEquipmentSuitDetail: {
    name: 'UIEquipmentSuitDetail',
    prefab: 'modules/Equipment/prefab/UIEquipmentSuitDetail',
  },

  //装备分解奖励提示弹窗
  UIEquipDecomposeTip: {
    name: 'UIEquipDecomposeTip',
    prefab: 'modules/Equipment/prefab/UIEuipDecompseTip',
  },

  //装备分解界面
  Equipment_sell: {
    name: 'Equipment_sell',
    prefab: 'modules/Equipment/prefab/Equipment_sell',
  },

  //装备战力界面
  UIAttrShow: {
    name: 'UIAttrShow',
    prefab: 'modules/Equipment/prefab/UIAttrShow',
  },

  //装备详情界面
  UIEquipmentDetailsSelf: {
    name: 'UIEquipmentDetailsSelf',
    prefab: 'modules/Equipment/prefab/UIEquipmentDetailsSelf',
  },

  //挂机界面
  UIHangUp: {
    name: 'UIHangUp',
    prefab: 'modules/Home/prefab/UIHangUp',
  },

  //领取挂机奖励页面
  UIShowRewardsAllItem: {
    name: 'UIShowRewardsAllItem',
    prefab: 'modules/Common/prefab/UIShowRewardsAllItem',
  },

  //宝石属性总览界面
  UIGemAttrsDetails: {
    name: 'UIGemAttrsDetails',
    prefab: 'modules/Equipment/prefab/UIGemAttrsDetails',
  },

  //当前装备的详情界面
  UIWearEquipDetails: {
    name: 'UIWearEquipDetails',
    prefab: 'modules/Equipment/prefab/UIWearEquipDetails',
  },

  //一键合成宝石界面
  UIEquipGemMixTip: {
    name: 'UIEquipGemMixTip',
    prefab: 'modules/Equipment/prefab/UIEquipGemMixTip',
  },

  //宝石洗练弹窗界面
  UIEquipGemRefineTip: {
    name: 'UIEquipGemRefineTip',
    prefab: 'modules/Equipment/prefab/UIEquipGemRefineTip',
  },

  //核心界面
  UICore: {
    name: 'Core',
    prefab: 'modules/Core/prefab/Main/Core',
  },

  //核心升级界面
  UICoreLevelUp: {
    name: 'CoreLevelUp',
    prefab: 'modules/Core/prefab/CoreLevelUp',
  },
  //核心升级界面
  UICoreLevelUpEffect: {
    name: 'UICoreLevelUpEffect',
    prefab: 'modules/Core/prefab/UICoreLevelUp',
  },
  //核心人物升级界面
  UICorePeopleLevelUp: {
    name: 'CorePeopleLevelUp',
    prefab: 'modules/Core/prefab/CorePeopleLevelUp',
  },

  //核心升级技能详情界面
  UICoreDetail: {
    name: 'CoreDetail',
    prefab: 'modules/Core/prefab/CoreDetail',
  },

  //核心升级属性详情界面
  UICoreAttrDetail: {
    name: 'CoreAttrDetail',
    prefab: 'modules/Core/prefab/CoreAttrDetail',
  },

  //核心幻形界面
  UICoreCoreSkin: {
    name: 'CoreSkin',
    prefab: 'modules/Core/prefab/CoreSkin',
  },

  //超武主界面
  UISuperWeaponMain: {
    name: 'UISuperWeaponMain',
    prefab: 'modules/SuperWeapon/prefab/UISuperWeaponMain',
  },

  //超武提升界面
  UISuperWeaponUp: {
    name: 'UISuperWeaponUp',
    prefab: 'modules/SuperWeapon/prefab/UISuperWeaponUp',
  },

  //超武套装界面
  UISuperWeaponSuit: {
    name: 'UISuperWeaponSuit',
    prefab: 'modules/SuperWeapon/prefab/UISuperWeaponSuit',
  },

  //核心升级详情界面
  UICoreCoatTip: {
    name: 'UICoreCoatTip',
    prefab: 'modules/Core/prefab/UICoreCoatTip',
  },

  //升级成功界面
  UIGreatItemRiseSucess: {
    name: 'UIGreatItemRiseSucess',
    prefab: 'modules/Common/item/item/UIGreatItemRiseSucess',
  },

  /**领取体力弹窗界面(暂无) */
  UIGetEnergyTip: {
    name: 'UIGetEnergyTip',
    prefab: 'modules/UIGetEnergyTip',
  },

  /**月卡界面 */
  UIMonthCard: {
    name: 'UIMonthCard',
    prefab: 'modules/Activity/MonthCard/prefab/UIMonthCard',
  },

  /**好友申请列表界面(暂无) */
  UIFriendApplyTip: {
    name: 'UIFriendApplyTip',
    prefab: 'modules/UIFriendApplyTip',
  },

  /**好友界面 */
  UIFriend: {
    name: 'Friend',
    prefab: 'modules/Friend/Friend',
  },

  /**好友申请界面 */
  UIFriendAdd: {
    name: 'FriendAdd',
    prefab: 'modules/Friend/FriendAdd',
  },

  /**好友领取体力界面 */
  UIFriendEnergy: {
    name: 'FriendEnergy',
    prefab: 'modules/Friend/FriendEnergy',
  },
  /**好友分享界面 */
  UIFriendShare: {
    name: 'UIFriendShare',
    prefab: 'modules/Friend/FriendShare',
  },

  /**好友测试拉黑界面 */
  UItestFriend: {
    name: 'testFriend',
    prefab: 'modules/Friend/testFriend',
  },
  /**普通宝石弹窗界面 */
  UIGemDetailsTip: {
    name: 'UIGemDetailsTip',
    prefab: 'modules/Equipment/prefab/UIGemDetailsTip',
  },

  /**购买界面 */
  UIShopBuy: {
    name: 'UIShopBuy',
    prefab: 'modules/shop/ShopBuy',
  },

  /**奖励界面 */
  UIGetRewards: {
    name: 'UIGetRewards',
    prefab: 'modules/Common/prefab/UIGetRewards',
  },

  /** 通用确认弹窗UI */
  UIConfirm: {
    name: 'UIConfirm',
    prefab: 'modules/Common/prefab/UIConfirm',
  },

  /**军团大厅等级预览弹窗界面 */
  UIGuildLevelPreviewTip: {
    name: 'UIGuildLevelPreviewTip',
    prefab: 'modules/Guild/UIGuildLevelPreviewTip',
  },

  /**军团大厅管理界面 */
  UIGuildManageMain: {
    name: 'UIGuildManageMain',
    prefab: 'modules/Guild/UIGuildManageMain',
  },

  /** 军团修改内容页面 */
  UIGuildChangeContent: {
    name: 'UIGuildChangeContent',
    prefab: 'modules/Guild/UIGuildChangeContent',
  },

  /** 军团商店页面 */
  UIGuildShop: {
    name: 'UIGuildShop',
    prefab: 'modules/Guild/UIGuildShop',
  },

  /** 军团商店页面 */
  UIGuildTask: {
    name: 'UIGuildTask',
    prefab: 'modules/Guild/UIGuildTask',
  },

  /** 军团主页面 */
  UIGuildMain: {
    name: 'UIGuildMain',
    prefab: 'modules/Guild/UIGuildMain',
  },

  /** 军团异域挑战页面 */
  UIGuildBoss: {
    name: 'UIGuildBoss',
    prefab: 'modules/Guild/UIGuildBoss',
  },

  /** 军团异域挑战奖励页面 */
  UIGuildBossReward: {
    name: 'UIGuildBossReward',
    prefab: 'modules/Guild/UIGuildBossReward',
  },



  /** 军团异域挑战排行榜页面 */
  UIGuildBossRank: {
    name: 'UIGuildBossRank',
    prefab: 'modules/Guild/UIGuildBossRank',
  },

  /**基地界面 */
  UIBase: {
    name: 'UIBase',
    prefab: 'modules/Home/prefab/Main/UIbase',
  },

  /**军团大厅界面 */
  UIGuildHall: {
    name: 'UIGuildHall',
    prefab: 'modules/Guild/UIGuildHall',
  },

  /**军团创建界面 */
  UIGuildCreate: {
    name: 'UIGuildCreate',
    prefab: 'modules/Guild/UIGuildCreate',
  },

  /**军团职位变更界面 */
  UIGuildPost: {
    name: 'UIGuildPost',
    prefab: 'modules/Guild/UIGuildPost',
  },

  /**军团详情界面 */
  UIGuildPlayerInfo: {
    name: 'UIGuildPlayerInfo',
    prefab: 'modules/Guild/UIGuildPlayerInfo',
  },

  /**终末危机主界面 */
  UIZhongMoMain: {
    name: 'UIZhongMoMain',
    prefab: 'modules/ZhongMoWeiJi/UIZhongMoMain',
  },

  /**终末危机商店界面 */
  UIZhongMoShop: {
    name: 'UIZhongMoShop',
    prefab: 'modules/ZhongMoWeiJi/UIZhongMoShop',
  },

  /**战场争霸主界面 */
  UIBattleRank: {
    name: 'UIBattleRank',
    prefab: 'modules/BattleRank/prefab/UIBattleRank',
  },

  /**战场争霸挑战选择界面 */
  UIBattleDetail: {
    name: 'UIBattleDetail',
    prefab: 'modules/BattleRank/prefab/UIBattleDetail',
  },

  /**战场争霸我的战场界面 */
  UIBattletip: {
    name: 'UIBattletip',
    prefab: 'modules/BattleRank/prefab/UIBattletip',
  },

  /**战场争霸战斗记录界面 */
  UIBattleRecord: {
    name: 'UIBattleRecord',
    prefab: 'modules/BattleRank/prefab/UIBattleRecord',
  },

  /**战场争霸商店界面 */
  UIBatttleShop: {
    name: 'UIBatttleShop',
    prefab: 'modules/BattleRank/prefab/UIBatttleShop',
  },

  /**玩家详情信息界面 */
  UIPlayerInfoTip: {
    name: 'UIPlayerInfoTip',
    prefab: 'modules/Player/PlayerInfoTip',
  },
  /**解锁新豆兵界面 */
  PlayerNewBeans: {
    name: 'PlayerNewBeans',
    prefab: 'modules/Player/PlayerNewBeans',
  },

  /**军团砍一刀界面 */
  UIGuildGem: {
    name: 'UIGuildGem',
    prefab: 'modules/Guild/UIGuildGem',
  },

  /**军团信息界面 */
  UIGuildApply: {
    name: 'UIGuildApply',
    prefab: 'modules/Guild/UIGuildApply',
  },

  /**军团加入界面 */
  UIGuildList: {
    name: 'UIGuildList',
    prefab: 'modules/Guild/UIGuildList',
  },

  /**军团申请列表 */
  UIGuildApplicationList: {
    name: 'UIGuildApplicationList',
    prefab: 'modules/Guild/UIGuildApplicationList',
  },

  /**军团捐献 */
  UIGuildDonate: {
    name: 'UIGuildDonate',
    prefab: 'modules/Guild/UIGuildDonate',
  },

  /**军团旗帜 */
  UIGuildFlag: {
    name: 'UIGuildFlag',
    prefab: 'modules/Guild/UIGuildFlag',
  },

  /**军团旗帜 */
  UIGuildRank: {
    name: 'UIGuildRank',
    prefab: 'modules/Guild/UIGuildRank',
  },
  /**军团交易调整数量 */
  UIExchangeNum: {
    name: 'UIExchangeNum',
    prefab: 'modules/Guild/UIExchangeNum',
  },
  /**军团交换选择道具页面 */
  UIGuildExchange: {
    name: 'UIGuildExchange',
    prefab: 'modules/Guild/UIGuildExchange',
  },
  /**军团交易成功页面 */
  UIGuildExchangeNotice: {
    name: 'UIGuildExchangeNotice',
    prefab: 'modules/Guild/UIGuildExchangeNotice',
  },
  /**军团交易发起页面 */
  UIGuildExchangeSend: {
    name: 'UIGuildExchangeSend',
    prefab: 'modules/Guild/UIGuildExchangeSend',
  },
  /**个人信息 */
  UISetSelfInfo: {
    name: 'UISetSelfInfo',
    prefab: 'modules/setting/UISetSelfInfo',
  },
  /**个人信息设置 */
  UISetting: {
    name: 'UISetting',
    prefab: 'modules/setting/UISetting',
  },
  /**个人信息设置称号 */
  UISettingTitle: {
    name: 'UISettingTitle',
    prefab: 'modules/setting/UISettingTitle',
  },
  /**修改个人信息 */
  UIChangeSelfInfo: {
    name: 'UIChangeSelfInfo',
    prefab: 'modules/setting/UIChangeSelfInfo',
  },
  /**首充页面 */
  UIFirstRecharge: {
    name: 'UIFirstRecharge',
    prefab: 'modules/Activity/FirstRecharge/prefab/FirstRecharge',
  },

  /**特惠礼包 */
  UIExGratia: {
    name: 'UIExGratia',
    prefab: 'modules/Activity/ExGratia/prefab/UIExGratia',
  },

  /**研究所主页面 */
  UIResearchLaboratory: {
    name: 'UIResearchLaboratory',
    prefab: 'modules/ResearchLaboratory/UIResearchLaboratory',
  },
  /**敌人详情页面 */
  UIEnemyInfo: {
    name: 'UIEnemyInfo',
    prefab: 'modules/ResearchLaboratory/UIEnemyInfo',
  },
  /**酒馆主页面 */
  UIPub: {
    name: 'UIPub',
    prefab: 'modules/Soldier/prefab/UIPub',
  },
  /**酒馆概率页面 */
  UIPubIntroduct: {
    name: 'UIPubIntroduct',
    prefab: 'modules/Soldier/prefab/UIPubIntroduct',
  },
  /**酒馆奖励页面 */
  UIPubGetRewards: {
    name: 'UIPubGetRewards',
    prefab: 'modules/Soldier/prefab/UIPubGetRewards',
  },
  /**敌人详情页面 */
  UIPubNotice: {
    name: 'UIPubNotice',
    prefab: 'modules/Soldier/prefab/UIPubNotice',
  },
  /**规则介绍页面 */
  UIRule: {
    name: 'rule',
    prefab: 'modules/agreement/rule',
  },
  /**佣兵主页面 */
  UISoldiermain: {
    name: 'Soldier_main',
    prefab: 'modules/Soldier/prefab/Soldier_main',
  },
  /**佣兵升级页面 */
  UISoldierUP: {
    name: 'Soldier_UP',
    prefab: 'modules/Soldier/prefab/Soldier_UP',
  },
  /**佣兵预览页面 */
  UISoldiershow: {
    name: 'Soldier_show',
    prefab: 'modules/Soldier/prefab/Soldier_show',
  },
  /**战斗页面 */
  UIFight: {
    name: 'UIFight',
    prefab: 'modules/Fight/prefab/UIFight',
  },
  /**战斗结算页面 */
  UIFightResult: {
    name: 'UIFightResult',
    prefab: 'modules/Fight/prefab/UIFightResult',
  },
  /**战斗失败页面 */
  UIFightLose: {
    name: 'UIFightLose',
    prefab: 'modules/Fight/prefab/UIFightLose',
  },
  /**战斗技能3选1页面 */
  UIChooseOneOfThree: {
    name: 'UIChooseOneOfThree',
    prefab: 'modules/Fight/prefab/UIChooseOneOfThree',
  },
  /**战斗小兵技能3选1页面 */
  UIUnitChooseOneOfThree: {
    name: 'UIUnitChooseOneOfThree',
    prefab: 'modules/Fight/prefab/UIUnitChooseOneOfThree',
  },
  /**战斗暂停页面 */
  UIFightPause: {
    name: 'UIFightPause',
    prefab: 'modules/Fight/prefab/UIFightPause',
  },
  /**邀请战斗页面 */
  UITeamUp: {
    name: 'UITeamUp',
    prefab: 'modules/Home/prefab/TeamUp',
  },
  /**被邀请战斗提示 */
  UIInviteTip: {
    name: 'UIInviteTip',
    prefab: 'modules/Home/prefab/UIInviteTip',
  },
  /**邀请战斗详情 */
  UITeamInvite: {
    name: 'TeamInvite',
    prefab: 'modules/Home/prefab/TeamInvite',
  },
  /**薪火 */
  UITeamNewFire: {
    name: 'TeamNewFire',
    prefab: 'modules/Home/prefab/TeamNewFire',
  },
  /**薪火商店 */
  UITeamNewFireShop: {
    name: 'TeamNewFireShop',
    prefab: 'modules/Home/prefab/TeamNewFireShop',
  },
  /**人物皮肤页面 */
  UIPlayerSkin: {
    name: 'PlayerSkin',
    prefab: 'modules/Player/PlayerSkin/PlayerSkin',
  },
  /**人物皮肤升级页面 */
  UIPlayerSkinCoatTip: {
    name: 'UIPlayerSkinCoatTip',
    prefab: 'modules/Player/PlayerSkin/UIPlayerSkinCoatTip',
  },
  /**防线主页面 */
  UIWall: {
    name: 'UIWall',
    prefab: 'modules/Wall/prefab/UIWall',
  },
  /**机甲主页面 */
  UIMechaMain: {
    name: 'UIMechaMain',
    prefab: 'modules/Mecha/prefab/MechaMain',
  },
  /**机甲详情页面 */
  UIMechaUP: {
    name: 'UIMechaUP',
    prefab: 'modules/Mecha/prefab/MechaUP',
  },
  /**机甲星级预览页面 */
  UIMechaUPDetail: {
    name: 'UIMechaUPDetail',
    prefab: 'modules/Mecha/prefab/MechaUPDetail',
  },
  /**机甲技能升级页面 */
  UIMechaSkillRise: {
    name: 'UIMechaSkillRise',
    prefab: 'modules/Mecha/prefab/MechaSkillRise',
  },
  /**芯片默认显示页面 */
  UIMechaChipDetails: {
    name: 'UIMechaChipDetails',
    prefab: 'modules/Mecha/prefab/MechaChipDetails',
  },
  /**芯片分解页面 */
  UIMechaChipDecompose: {
    name: 'UIMechaChipDecompose',
    prefab: 'modules/Mecha/prefab/MechaChipDecompose',
  },
  /**芯片打造页面 */
  UIMechaChipUP: {
    name: 'UIMechaChipUP',
    prefab: 'modules/Mecha/prefab/MechaChipUP',
  },
  /**芯片单个详情页面 */
  UIMechaChipOne: {
    name: 'UIMechaChipOne',
    prefab: 'modules/Mecha/prefab/MechaChipOne',
  },
  /**芯片两个详情页面 */
  UIMechaChipDetail: {
    name: 'UIMechaChipDetail',
    prefab: 'modules/Mecha/prefab/MechaChipDetail',
  },
  /**机甲芯片属性总预览页面 */
  UIMechaChipAttrDetail: {
    name: 'UIMechaChipAttrDetail',
    prefab: 'modules/Mecha/prefab/MechaChipAttrDetail',
  },
  /**c城墙升星弹窗 */
  UIWallSkinCoatTip: {
    name: 'UIWallSkinCoatTip',
    prefab: 'modules/Wall/prefab/UIWallSkinCoatTip',
  },
  /**历练大厅界面 */
  UIExperienceMain: {
    name: 'UIExperienceMain',
    prefab: 'modules/Experience/prefab/UIExperienceMain',
  },
  /**历练大厅商城页面 */
  UIExperienceShop: {
    name: 'UIExperienceShop',
    prefab: 'modules/Experience/prefab/UIExperienceShop',
  },
  /**深渊挑战页面 */
  UIAbyssChallenge: {
    name: 'UIAbyssChallenge',
    prefab: 'modules/Experience/prefab/UIAbyssChallenge',
  },
  //次数购买页面
  UIBuyTimes: {
    name: 'UIBuyTimes',
    prefab: 'modules/Experience/prefab/UIBuyTimes',
  },
  //排名界面
  UIRank: {
    name: 'UIRank',
    prefab: 'modules/Rank/prefab/UIRank',
  },
  //分享配置界面
  UIShare: {
    name: 'UIShare',
    prefab: 'modules/setting/UIShare',
  },
  //弹窗礼包界面
  UILimitPack: {
    name: 'UILimitPack',
    prefab: 'modules/LimitPack/prefab/LimitSencePack',
  },
  //红包界面
  UIHongBaoMain: {
    name: 'HongBaoMain',
    prefab: 'modules/HongBao/prefab/HongBaoMain',
  },
  //红包发送界面
  UIHongBaoSend: {
    name: 'HongBaoSend',
    prefab: 'modules/HongBao/prefab/HongBaoSend',
  },
  //红包获得界面
  UIHongBaoGet: {
    name: 'HongBaoGet',
    prefab: 'modules/HongBao/prefab/HongBaoGet',
  },
  //七日礼包界面
  UISevenDaysReward: {
    name: 'UISevenDaysReward',
    prefab: 'modules/Activity/SevenDaysReward/prefab/SevenDaysReward',
  },
  //七日礼包界面
  UIGoodsList: {
    name: 'UIGoodsList',
    prefab: 'modules/Activity/SevenDaysReward/prefab/GoosList',
  },
  //章节奖励界面
  UICollectReward: {
    name: 'CollectReward',
    prefab: 'modules/Home/prefab/CollectReward',
  },
  //集星界面
  UICollectTask: {
    name: 'CollectTask',
    prefab: 'modules/Home/prefab/CollectTask',
  },
  //章节boss展示界面
  UIBossTips: {
    name: 'UIBossTips',
    prefab: 'modules/Home/prefab/UIBossTips',
  },
  //卡牌奖励展示界面
  UICardReward: {
    name: 'UICardReward',
    prefab: 'modules/Home/prefab/UICardReward',
  },
  //升级展示界面
  UIPlayerLevelUP: {
    name: 'UIPlayerLevelUP',
    prefab: 'modules/Player/PlayerLevelUP',
  },
  //升级功能开放展示界面
  UIPlayerFuctionUnlock: {
    name: 'UIPlayerFuctionUnlock',
    prefab: 'modules/Player/PlayerFuctionUnlock',
  },
  //宝箱预览页面
  UIBoxItemtip: {
    name: 'UIBoxItemtip',
    prefab: 'modules/Equipment/prefab/UIBoxItemtip',
  },
  //宝箱自选使用页面
  UIOptionalItemPop: {
    name: 'UIOptionalItemPop',
    prefab: 'modules/Common/item/item/UIOptionalItemPop',
  },
  //宝箱碎片合成页面
  UIMixItemPop: {
    name: 'UIMixItemPop',
    prefab: 'modules/Common/item/item/UIMixItemPop',
  },
  //升级宝箱奖励预览页面
  UILevelUPBoxPreview: {
    name: 'UILevelUPBoxPreview',
    prefab: 'modules/Common/item/item/UILevelUPBoxPreview',
  },
  //升级宝箱页面
  UILevelUPBoxMain: {
    name: 'UILevelUPBoxMain',
    prefab: 'modules/Common/item/item/UILevelUPBoxMain',
  },
  //升级提示
  UILvUpEffect: {
    name: 'UILvUpEffect',
    prefab: 'modules/Home/prefab/LvUpEffect',
  },
  //深渊挑战怪物预览页面
  UIAbyssLevelDetail: {
    name: 'UIAbyssLevelDetail',
    prefab: 'modules/Experience/prefab/UIAbyssLevelDetail',
  },
  //排行奖励页面
  UIRankMainReward: {
    name: 'UIRankMainReward',
    prefab: 'modules/Rank/prefab/UIRankMainReward',
  },
  //寰球救援奖励页面
  UIRankRewardShow: {
    name: 'UIRankRewardShow',
    prefab: 'modules/GlobalRescue/prefab/RankRewardShow',
  },
  //终末危机奖励页面
  ZhongMoRewardShow: {
    name: 'ZhongMoRewardShow',
    prefab: 'modules/ZhongMoWeiJi/ZhongMoRewardShow',
  },
  //排行奖励页面
  UIRankMainRewardDetail: {
    name: 'UIRankMainRewardDetail',
    prefab: 'modules/Rank/prefab/UIRankMainRewardDetail',
  },
  //战斗技能4选2页面
  UIChooseTwoOfFour: {
    name: 'UIChooseTwoOfFour',
    prefab: 'modules/Fight/prefab/UIChooseTwoOfFour',
  },
  //技能转盘页面
  UITurntable: {
    name: 'UITurntable',
    prefab: 'modules/Fight/prefab/UITurntable',
  },
  //法阵突破属性
  WallLvUpEffect: {
    name: 'WallLvUpEffect',
    prefab: 'modules/Home/prefab/WallLvUpEffect',
  },
  //寰球救援
  UIGlobalRescueMain: {
    name: 'UIGlobalRescueMain',
    prefab: 'modules/GlobalRescue/prefab/UIGlobalRescueMain',
  },
  // 深渊特殊效果tip
  UIAbyssSkillDescTip: {
    name: 'UIAbyssSkillDescTip',
    prefab: 'modules/Equipment/prefab/UIAbyssSkillDescTip',
  },
  //寰球救援成就
  UIGlobalAch: {
    name: 'UIGlobalAch',
    prefab: 'modules/GlobalRescue/prefab/UIGlobalAch',
  },
  //寰球救援成就等级奖励预览
  UIGlobalReward: {
    name: 'UIGlobalReward',
    prefab: 'modules/GlobalRescue/prefab/UIGlobalReward',
  },
  //雾镜迷宫
  UIFogMazeMain: {
    name: 'UIFogMazeMain',
    prefab: 'modules/FogMaze/prefab/UIFogMazeMain',
  },
  //雾镜迷宫选择格子
  UIFogMazeConfirmPop: {
    name: 'UIFogMazeConfirmPop',
    prefab: 'modules/FogMaze/prefab/UIFogMazeConfirmPop',
  },
  //雾镜迷宫选择事件
  UIFogMazeEvent: {
    name: 'UIFogMazeEvent',
    prefab: 'modules/FogMaze/prefab/UIFogMazeEvent',
  },
  //雾镜迷宫三选一
  UIFogMazeChooseAgent: {
    name: 'UIFogMazeChooseAgent',
    prefab: 'modules/FogMaze/prefab/UIFogMazeChooseAgent',
  },
  //雾镜迷宫获得药剂
  UIFogMazeChooseAgentAward: {
    name: 'UIFogMazeChooseAgentAward',
    prefab: 'modules/FogMaze/prefab/UIFogMazeChooseAgentAward',
  },
  //雾镜迷宫安全区
  UIFogMazeSafePop: {
    name: 'UIFogMazeSafePop',
    prefab: 'modules/FogMaze/prefab/UIFogMazeSafePop',
  },
  //雾镜迷宫商店
  UIFogMazeLaboratory: {
    name: 'UIFogMazeLaboratory',
    prefab: 'modules/FogMaze/prefab/UIFogMazeLaboratory',
  },
  //雾镜迷宫背包
  UIFogMazeBag: {
    name: 'UIFogMazeBag',
    prefab: 'modules/FogMaze/prefab/UIFogMazeBag',
  },
  //雾镜迷宫敌人详情
  UIFogMazeMonster: {
    name: 'UIFogMazeMonster',
    prefab: 'modules/FogMaze/prefab/UIFogMazeMonster',
  },
}