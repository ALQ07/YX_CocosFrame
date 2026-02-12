//本文件为导出文件，切勿修改！



import proto from "./pb.js";

export const ProtocolIDEnum = {
	98: { CS: { message: null, type: null }, SC: { message: "SC_ACCOUNT_DISABLE", type: proto.pb.SC_ACCOUNT_DISABLE } }, //
	99: { CS: { message: null, type: null }, SC: { message: "SC_FORCED_OFFLINE", type: proto.pb.SC_FORCED_OFFLINE } }, //
	100: { CS: { message: "CSPING", type: proto.pb.CSPING }, SC: { message: "SCPING", type: proto.pb.SCPING } }, //// ping
	101: { CS: { message: "CSLOGIN", type: proto.pb.CSLOGIN }, SC: { message: "SCLOGIN", type: proto.pb.SCLOGIN } }, //// 登录
	102: { CS: { message: "CSSyncPlayer", type: proto.pb.CSSyncPlayer }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 同步玩家数据
	103: { CS: { message: "CSResourceDirty", type: proto.pb.CSResourceDirty }, SC: { message: "SCResourceDirty", type: proto.pb.SCResourceDirty } }, //// 资源状态推送协议
	104: { CS: { message: "CSResetPlayer", type: proto.pb.CSResetPlayer }, SC: { message: "SCResetPlayer", type: proto.pb.SCResetPlayer } }, //// 注销账号
	105: { CS: { message: "CSResourcePush", type: proto.pb.CSResourcePush }, SC: { message: "SCResourcePush", type: proto.pb.SCResourcePush } }, //// 同步玩家数据
	110: { CS: { message: "CSCommonPush", type: proto.pb.CSCommonPush }, SC: { message: "SCCommonPush", type: proto.pb.SCCommonPush } }, //// 通用push
	111: { CS: { message: "CSHeartBeat", type: proto.pb.CSHeartBeat }, SC: { message: "SCPING", type: proto.pb.SCPING } }, //// 后端发起心跳客户端回包
	10100: { CS: { message: "CSCommonShopBuy", type: proto.pb.CSCommonShopBuy }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 通用商店
	10200: { CS: { message: "CSGetLoots", type: proto.pb.CSGetLoots }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10201: { CS: { message: "CSDeleteALLMail", type: proto.pb.CSDeleteALLMail }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10202: { CS: { message: "CSReadMail", type: proto.pb.CSReadMail }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10203: { CS: { message: "CSRefreshMailList", type: proto.pb.CSRefreshMailList }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10204: { CS: { message: "CSDeleteMail", type: proto.pb.CSDeleteMail }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10300: { CS: { message: "CSSendChat", type: proto.pb.CSSendChat }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10301: { CS: { message: "CSReadChat", type: proto.pb.CSReadChat }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10302: { CS: { message: "CSDeleteChat", type: proto.pb.CSDeleteChat }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10303: { CS: { message: "CSDeleteALLChat", type: proto.pb.CSDeleteALLChat }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10304: { CS: { message: "CSSendLoots", type: proto.pb.CSSendLoots }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10400: { CS: { message: "CSSendMessage", type: proto.pb.CSSendMessage }, SC: { message: "SCSendMessage", type: proto.pb.SCSendMessage } }, //// 发送聊天
	10401: { CS: { message: "CSHistoryMessage", type: proto.pb.CSHistoryMessage }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 获取聊天记录
	10403: { CS: { message: "CSDeletePrivateChat", type: proto.pb.CSDeletePrivateChat }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 删除私聊记录
	10404: { CS: { message: "CSReadPrivateChat", type: proto.pb.CSReadPrivateChat }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 私聊消息已读
	10500: { CS: { message: "CSGetDailyReward", type: proto.pb.CSGetDailyReward }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10501: { CS: { message: "CSGetWeeklyReward", type: proto.pb.CSGetWeeklyReward }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10502: { CS: { message: "CSTaskId", type: proto.pb.CSTaskId }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10503: { CS: { message: "CSAchievementID", type: proto.pb.CSAchievementID }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10504: { CS: { message: "CSMainTaskID", type: proto.pb.CSMainTaskID }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10600: { CS: { message: "CSFlowAnnouncement", type: proto.pb.CSFlowAnnouncement }, SC: { message: "SCFlowAnnouncement", type: proto.pb.SCFlowAnnouncement } }, //// 跑马灯
	10700: { CS: { message: "CSReplaceEquip", type: proto.pb.CSReplaceEquip }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10701: { CS: { message: "CSResolveEquip", type: proto.pb.CSResolveEquip }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10702: { CS: { message: "CSUpgradeEquip", type: proto.pb.CSUpgradeEquip }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10703: { CS: { message: "CSEnhanceEquip", type: proto.pb.CSEnhanceEquip }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10704: { CS: { message: "CSEnhanceAllEquip", type: proto.pb.CSEnhanceAllEquip }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10705: { CS: { message: "CSWearOrReplaceGem", type: proto.pb.CSWearOrReplaceGem }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10706: { CS: { message: "CSRefineGem", type: proto.pb.CSRefineGem }, SC: { message: "SCRefineGem", type: proto.pb.SCRefineGem } }, //
	10707: { CS: { message: "CSLockGem", type: proto.pb.CSLockGem }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10708: { CS: { message: "CSMergeGem", type: proto.pb.CSMergeGem }, SC: { message: "SCMergeGem", type: proto.pb.SCMergeGem } }, //
	10709: { CS: { message: "CSTakeUnGem", type: proto.pb.CSTakeUnGem }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10710: { CS: { message: "CSChangeOption", type: proto.pb.CSChangeOption }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10711: { CS: { message: "CSRefreshNewGem", type: proto.pb.CSRefreshNewGem }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10712: { CS: { message: "CSRefineEquip", type: proto.pb.CSRefineEquip }, SC: { message: "SCRefineEquip", type: proto.pb.SCRefineEquip } }, //
	10713: { CS: { message: "CSVerifyRefine", type: proto.pb.CSVerifyRefine }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10750: { CS: { message: "CSSpearTraining", type: proto.pb.CSSpearTraining }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10797: { CS: { message: "CSAddGem", type: proto.pb.CSAddGem }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10798: { CS: { message: "CSAddItem", type: proto.pb.CSAddItem }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10799: { CS: { message: "CSAddEquipment", type: proto.pb.CSAddEquipment }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	10800: { CS: { message: "CSDailySign", type: proto.pb.CSDailySign }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 签到
	10900: { CS: { message: "CSBattlePassAward", type: proto.pb.CSBattlePassAward }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 赛季通行证/战令领取奖励
	10901: { CS: { message: "CSBattlePassBuy", type: proto.pb.CSBattlePassBuy }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 赛季通行证/战令购买（测试协议）
	11000: { CS: { message: "CSBuyMonthCard", type: proto.pb.CSBuyMonthCard }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 月卡购买（测试协议）
	11100: { CS: { message: "CSExtractChest", type: proto.pb.CSExtractChest }, SC: { message: "SCExtractChest", type: proto.pb.SCExtractChest } }, //// 抽宝箱
	11101: { CS: { message: "CSBuyCheckpoint", type: proto.pb.CSBuyCheckpoint }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 买关卡礼包
	11102: { CS: { message: "CSBuyMall", type: proto.pb.CSBuyMall }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 买商品
	11200: { CS: { message: "CSCreateGuild", type: proto.pb.CSCreateGuild }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-创建
	11201: { CS: { message: "CSJoinGuild", type: proto.pb.CSJoinGuild }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-申请加入
	11202: { CS: { message: "CSRandJoinGuild", type: proto.pb.CSRandJoinGuild }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-随机加入
	11203: { CS: { message: "CSUpdateGuildConfig", type: proto.pb.CSUpdateGuildConfig }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-公会配置
	11204: { CS: { message: "CSProApply", type: proto.pb.CSProApply }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-处理申请
	11205: { CS: { message: "CSGetGuildApplyList", type: proto.pb.CSGetGuildApplyList }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-获取申请列表
	11206: { CS: { message: "CSGuildRank", type: proto.pb.CSGuildRank }, SC: { message: "SCGuildRank", type: proto.pb.SCGuildRank } }, //// 公会-获取公会排行
	11207: { CS: { message: "CSFreeUpdateGuildInfo", type: proto.pb.CSFreeUpdateGuildInfo }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-修改信息
	11208: { CS: { message: "CSUpdateGuildName", type: proto.pb.CSUpdateGuildName }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-修改名字
	11209: { CS: { message: "CSSearchGuildByGuildId", type: proto.pb.CSSearchGuildByGuildId }, SC: { message: "SCSearchGuildByGuildId", type: proto.pb.SCSearchGuildByGuildId } }, //// 公会-查找公会
	11210: { CS: { message: "CSAppointmentPosition", type: proto.pb.CSAppointmentPosition }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-任命职位
	11211: { CS: { message: "CSKickOut", type: proto.pb.CSKickOut }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-踢出公会
	11212: { CS: { message: "CSDissolution", type: proto.pb.CSDissolution }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-解散公会
	11213: { CS: { message: "CSExitGuild", type: proto.pb.CSExitGuild }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-主动退出公会
	11214: { CS: { message: "CSGetGuildMemberListAndNotice", type: proto.pb.CSGetGuildMemberListAndNotice }, SC: { message: "SCGetGuildMemberListAndNotice", type: proto.pb.SCGetGuildMemberListAndNotice } }, //// 公会-成员与公告
	11215: { CS: { message: "CSTrendsInfo", type: proto.pb.CSTrendsInfo }, SC: { message: "SCTrendsInfo", type: proto.pb.SCTrendsInfo } }, //// 公会动态
	11216: { CS: { message: "CSGuildReceive", type: proto.pb.CSGuildReceive }, SC: { message: "SCGuildReceive", type: proto.pb.SCGuildReceive } }, //// 公会-任务/活跃度奖励
	11217: { CS: { message: "CSGetGuildAllActivation", type: proto.pb.CSGetGuildAllActivation }, SC: { message: "SCGetGuildAllActivation", type: proto.pb.SCGetGuildAllActivation } }, //// 公会-当日活跃度
	11218: { CS: { message: "CSGetGuildList", type: proto.pb.CSGetGuildList }, SC: { message: "SCGetGuildList", type: proto.pb.SCGetGuildList } }, //// 公会-公会列表
	11219: { CS: { message: "CSGuildPublicUpdate", type: proto.pb.CSGuildPublicUpdate }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-公会信息 公会公共信息变化，一般用于服务器推送
	11220: { CS: { message: "CSMyGuildMemberList", type: proto.pb.CSMyGuildMemberList }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-成员列表
	11221: { CS: { message: "CSUpGuildLv", type: proto.pb.CSUpGuildLv }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-公会升级（经验满的时候自动请求）
	11222: { CS: { message: "CSGuildBossEnhance", type: proto.pb.CSGuildBossEnhance }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会Boss强化加成
	11223: { CS: { message: "CSGuildBossRank", type: proto.pb.CSGuildBossRank }, SC: { message: "SCGuildBossRank", type: proto.pb.SCGuildBossRank } }, //// 公会Boss排行
	11224: { CS: { message: "CSGuildBossChallenge", type: proto.pb.CSGuildBossChallenge }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会Boss挑战（测试用）
	11225: { CS: { message: "CSGuildBargain", type: proto.pb.CSGuildBargain }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-砍价
	11226: { CS: { message: "CSGuildExchangeOffer", type: proto.pb.CSGuildExchangeOffer }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-集市-发布
	11227: { CS: { message: "CSGuildExchange", type: proto.pb.CSGuildExchange }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-集市-购买
	11228: { CS: { message: "CSGuildDonate", type: proto.pb.CSGuildDonate }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-捐献
	11229: { CS: { message: "CSAdSkipTask", type: proto.pb.CSAdSkipTask }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-看广告跳过任务
	11230: { CS: { message: "CSGuildBossSweep", type: proto.pb.CSGuildBossSweep }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 公会-公会Boss扫荡
	11300: { CS: { message: "CSRecharge", type: proto.pb.CSRecharge }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 虚拟充值(测试用)
	11400: { CS: { message: "CSOfflineAward", type: proto.pb.CSOfflineAward }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 正常领取离线挂机奖励
	11401: { CS: { message: "CSFastOfflineAward", type: proto.pb.CSFastOfflineAward }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 快速领取离线挂机奖励
	11402: { CS: { message: "CSRequestOffline", type: proto.pb.CSRequestOffline }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 更新离线挂机奖励
	11500: { CS: { message: "CSAddFriend", type: proto.pb.CSAddFriend }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	11501: { CS: { message: "CSAgreeApply", type: proto.pb.CSAgreeApply }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	11502: { CS: { message: "CSRefuseApply", type: proto.pb.CSRefuseApply }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	11503: { CS: { message: "CSRefreshRec", type: proto.pb.CSRefreshRec }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	11504: { CS: { message: "CSGoldStamina", type: proto.pb.CSGoldStamina }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	11505: { CS: { message: "CSClaimStamina", type: proto.pb.CSClaimStamina }, SC: { message: "SCClaimStamina", type: proto.pb.SCClaimStamina } }, //
	11506: { CS: { message: "CSDeleteFriend", type: proto.pb.CSDeleteFriend }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	11507: { CS: { message: "CSSearchFriend", type: proto.pb.CSSearchFriend }, SC: { message: "SCSearchFriend", type: proto.pb.SCSearchFriend } }, //
	11508: { CS: { message: "CSRefreshFList", type: proto.pb.CSRefreshFList }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	11600: { CS: { message: "CSSyncGuide", type: proto.pb.CSSyncGuide }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 同步引导
	11700: { CS: { message: "CSGetReward", type: proto.pb.CSGetReward }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 通用领奖模块
	11705: { CS: { message: "CSActivate", type: proto.pb.CSActivate }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 通用激活协议
	11709: { CS: { message: "CSFirstChargeTest", type: proto.pb.CSFirstChargeTest }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 首充充值测试，
	11710: { CS: { message: "CSEnergy", type: proto.pb.CSEnergy }, SC: { message: "SCEnergy", type: proto.pb.SCEnergy } }, //// 购买体力界面
	11719: { CS: { message: "CSPictureBook", type: proto.pb.CSPictureBook }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 图鉴解锁
	11720: { CS: { message: "CSCheckPoint", type: proto.pb.CSCheckPoint }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 关卡战斗
	11721: { CS: { message: "CSPartner", type: proto.pb.CSPartner }, SC: { message: "SCPartner", type: proto.pb.SCPartner } }, //// 邀请功能
	11722: { CS: { message: "CSDeduceRewards", type: proto.pb.CSDeduceRewards }, SC: { message: "SCDeduceRewards", type: proto.pb.SCDeduceRewards } }, //// 关卡暂停奖励推演
	11723: { CS: { message: "CSCheckoutRoom", type: proto.pb.CSCheckoutRoom }, SC: { message: "SCCheckoutRoom", type: proto.pb.SCCheckoutRoom } }, //// CheckoutRoom
	11724: { CS: { message: "CSPushRoomId", type: proto.pb.CSPushRoomId }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// PushRoomId
	11725: { CS: { message: "CSAbsoluteLeaveRoom", type: proto.pb.CSAbsoluteLeaveRoom }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 绝对退出房间
	11726: { CS: { message: "CSCheckPointStart", type: proto.pb.CSCheckPointStart }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 主线关卡开始（为埋点检测添加）
	11727: { CS: { message: "CSSyncPlayerLevel", type: proto.pb.CSSyncPlayerLevel }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 同步玩家等级(为埋点检测添加)
	11728: { CS: { message: "CSSyncFightType", type: proto.pb.CSSyncFightType }, SC: { message: "SCSyncFightType", type: proto.pb.SCSyncFightType } }, //// 开始战斗时候同步过来的战斗类型
	11730: { CS: { message: "CSRecruitReward", type: proto.pb.CSRecruitReward }, SC: { message: "SCRecruitReward", type: proto.pb.SCRecruitReward } }, //// 酒馆中奖名单
	11740: { CS: { message: "CSTrainingHall", type: proto.pb.CSTrainingHall }, SC: { message: "SCTrainingHall", type: proto.pb.SCTrainingHall } }, //// 历练大厅
	11760: { CS: { message: "CSRedEnvelope", type: proto.pb.CSRedEnvelope }, SC: { message: "SCRedEnvelope", type: proto.pb.SCRedEnvelope } }, //// 红包
	11770: { CS: { message: "CSUseItems", type: proto.pb.CSUseItems }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 使用道具
	11800: { CS: { message: "CSUseCDK", type: proto.pb.CSUseCDK }, SC: { message: "SCUseCDK", type: proto.pb.SCUseCDK } }, //// 使用兑换码
	11900: { CS: { message: "CSSearchPlayer", type: proto.pb.CSSearchPlayer }, SC: { message: "SCSearchPlayer", type: proto.pb.SCSearchPlayer } }, //
	11901: { CS: { message: "CSChangePlayerInfo", type: proto.pb.CSChangePlayerInfo }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	11902: { CS: { message: "CSBlockPlayer", type: proto.pb.CSBlockPlayer }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 将目标玩家拖入/拖出屏蔽列表
	12000: { CS: { message: "CSAdRewards", type: proto.pb.CSAdRewards }, SC: { message: "SCAdRewards", type: proto.pb.SCAdRewards } }, //
	12100: { CS: { message: "CSRankInfo", type: proto.pb.CSRankInfo }, SC: { message: "SCRankInfo", type: proto.pb.SCRankInfo } }, //}
	12101: { CS: { message: "CSRankProgress", type: proto.pb.CSRankProgress }, SC: { message: "SCRankProgress", type: proto.pb.SCRankProgress } }, //// 排行榜-进度查询
	12102: { CS: { message: "CSRankProgressAward", type: proto.pb.CSRankProgressAward }, SC: { message: "SCRankProgressAward", type: proto.pb.SCRankProgressAward } }, //// 排行榜-进度奖励领取
	12200: { CS: { message: "CSHonorBattleInfo", type: proto.pb.CSHonorBattleInfo }, SC: { message: "SCHonorBattleInfo", type: proto.pb.SCHonorBattleInfo } }, //// 荣耀战场-信息查询
	12201: { CS: { message: "CSHonorBattleSignUp", type: proto.pb.CSHonorBattleSignUp }, SC: { message: "SCHonorBattleSignUp", type: proto.pb.SCHonorBattleSignUp } }, //// 荣耀战场-报名
	12202: { CS: { message: "CSHonorBattlePrepare", type: proto.pb.CSHonorBattlePrepare }, SC: { message: "SCHonorBattlePrepare", type: proto.pb.SCHonorBattlePrepare } }, //// 荣耀战场-备战
	12203: { CS: { message: "CSHonorBattleFight", type: proto.pb.CSHonorBattleFight }, SC: { message: "SCHonorBattleFight", type: proto.pb.SCHonorBattleFight } }, //// 荣耀战场-战斗（测试协议）
	12204: { CS: { message: "CSHonorBattleRank", type: proto.pb.CSHonorBattleRank }, SC: { message: "SCHonorBattleRank", type: proto.pb.SCHonorBattleRank } }, //// 荣耀战场-排名(个人排名/军团排名/传奇榜)
	12500: { CS: { message: "CSRecruit", type: proto.pb.CSRecruit }, SC: { message: "SCRecruit", type: proto.pb.SCRecruit } }, //
	12600: { CS: { message: "CSUpLvMercenary", type: proto.pb.CSUpLvMercenary }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12601: { CS: { message: "CSUpRankMercenary", type: proto.pb.CSUpRankMercenary }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12602: { CS: { message: "CSEDITORMercenary", type: proto.pb.CSEDITORMercenary }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12603: { CS: { message: "CSUnlockMercenary", type: proto.pb.CSUnlockMercenary }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12700: { CS: { message: "CSUpWallLv", type: proto.pb.CSUpWallLv }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12701: { CS: { message: "CSWallSkill", type: proto.pb.CSWallSkill }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12702: { CS: { message: "CSUpSkin", type: proto.pb.CSUpSkin }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12703: { CS: { message: "CSSkinChange", type: proto.pb.CSSkinChange }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12800: { CS: { message: "CSChangeRoleDress", type: proto.pb.CSChangeRoleDress }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12801: { CS: { message: "CSUnlockRoleDress", type: proto.pb.CSUnlockRoleDress }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12900: { CS: { message: "CSUpLvMecha", type: proto.pb.CSUpLvMecha }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12901: { CS: { message: "CSUpStarMecha", type: proto.pb.CSUpStarMecha }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12902: { CS: { message: "CSEDITORMecha", type: proto.pb.CSEDITORMecha }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12903: { CS: { message: "CSUnlockMecha", type: proto.pb.CSUnlockMecha }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12904: { CS: { message: "CSUpKillMecha", type: proto.pb.CSUpKillMecha }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12905: { CS: { message: "CSDeployChip", type: proto.pb.CSDeployChip }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12906: { CS: { message: "CSUnloadChip", type: proto.pb.CSUnloadChip }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12907: { CS: { message: "CSForgeChip", type: proto.pb.CSForgeChip }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12908: { CS: { message: "CSSalvageChip", type: proto.pb.CSSalvageChip }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	12909: { CS: { message: "CSLockChip", type: proto.pb.CSLockChip }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	13000: { CS: { message: "CSViewShareInfo", type: proto.pb.CSViewShareInfo }, SC: { message: "SCViewShareInfo", type: proto.pb.SCViewShareInfo } }, //
	13100: { CS: { message: "CSBuyPopup", type: proto.pb.CSBuyPopup }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	13200: { CS: { message: "CSGetChapterStarReward", type: proto.pb.CSGetChapterStarReward }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	13201: { CS: { message: "CSRecordChapterStar", type: proto.pb.CSRecordChapterStar }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	13202: { CS: { message: "CSChapterSpecialReward", type: proto.pb.CSChapterSpecialReward }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	13300: { CS: { message: "CSGetSevenSingle", type: proto.pb.CSGetSevenSingle }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	13301: { CS: { message: "CSGetSevenTotal", type: proto.pb.CSGetSevenTotal }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	13400: { CS: { message: "CSReplaceSoldiers", type: proto.pb.CSReplaceSoldiers }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	13600: { CS: { message: "CSFirstClick", type: proto.pb.CSFirstClick }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //
	13700: { CS: { message: "CSSettleRescue", type: proto.pb.CSSettleRescue }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 寰球救援战斗结算
	13701: { CS: { message: "CSCollectTicket", type: proto.pb.CSCollectTicket }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 寰球救援领票
	13702: { CS: { message: "CSCollectTack", type: proto.pb.CSCollectTack }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 寰球救援领任务奖励
	13703: { CS: { message: "CSCollectPoints", type: proto.pb.CSCollectPoints }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 寰球救援领成就等级奖励
	13704: { CS: { message: "CSCheckRescue", type: proto.pb.CSCheckRescue }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 寰球救援开始战斗前检查
	13800: { CS: { message: "CSCrisisSettle", type: proto.pb.CSCrisisSettle }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 终末危机战斗结算
	13801: { CS: { message: "CSCrisisBuyTimes", type: proto.pb.CSCrisisBuyTimes }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 终末危机购买次数
	13900: { CS: { message: "CSFogMazeSelectPresent", type: proto.pb.CSFogMazeSelectPresent }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 迷宫选中格子
	13901: { CS: { message: "CSFogMazeExecuteMonster", type: proto.pb.CSFogMazeExecuteMonster }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 迷宫-怪物
	13902: { CS: { message: "CSFogMazeExecuteEvent", type: proto.pb.CSFogMazeExecuteEvent }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 迷宫-事件
	13903: { CS: { message: "CSFogMazeExecuteBuyShop", type: proto.pb.CSFogMazeExecuteBuyShop }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 迷宫-购买商店
	13904: { CS: { message: "CSFogMazeExecuteResetShop", type: proto.pb.CSFogMazeExecuteResetShop }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 迷宫-刷新商店
	13905: { CS: { message: "CSNextFogMazeFloor", type: proto.pb.CSNextFogMazeFloor }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 迷宫-下一层
	13906: { CS: { message: "CSResetFogMazeFloor", type: proto.pb.CSResetFogMazeFloor }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 迷宫-刷新层
	13907: { CS: { message: "CSGetFogMazeClaimed", type: proto.pb.CSGetFogMazeClaimed }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 迷宫-领取积分奖励
	14000: { CS: { message: "CSBFBuyTimes", type: proto.pb.CSBFBuyTimes }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 战场争霸-购买次数
	14001: { CS: { message: "CSBFGetProfit", type: proto.pb.CSBFGetProfit }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 战场争霸-领取收益
	14002: { CS: { message: "CSBFModifyLineup", type: proto.pb.CSBFModifyLineup }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 战场争霸-修改阵容
	14003: { CS: { message: "CSBFUnlockMonster", type: proto.pb.CSBFUnlockMonster }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 战场争霸-解锁怪物
	14004: { CS: { message: "CSBFRefresh", type: proto.pb.CSBFRefresh }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 战场争霸-刷新战场
	14005: { CS: { message: "CSBFGetBattle", type: proto.pb.CSBFGetBattle }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 战场争霸-获取战斗信息
	14006: { CS: { message: "CSBFChallenge", type: proto.pb.CSBFChallenge }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 战场争霸-挑战
	14007: { CS: { message: "CSBFRetrieveRecord", type: proto.pb.CSBFRetrieveRecord }, SC: { message: "SCBFRetrieveRecord", type: proto.pb.SCBFRetrieveRecord } }, //// 战场争霸-调取记录
	14100: { CS: { message: "CSActivateCoreSkin", type: proto.pb.CSActivateCoreSkin }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 穿戴核心皮肤
	14101: { CS: { message: "CSUpgradeFightCore", type: proto.pb.CSUpgradeFightCore }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 升级核心技能
	14102: { CS: { message: "CSUpgradeFightCoreSkin", type: proto.pb.CSUpgradeFightCoreSkin }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 激活升级核心皮肤
	14103: { CS: { message: "CSActivateCoreSkll", type: proto.pb.CSActivateCoreSkll }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 核心技能装备卸下换套
	14200: { CS: { message: "CSActivateUltra", type: proto.pb.CSActivateUltra }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 激活或升星
	14201: { CS: { message: "CSUpgradeUltra", type: proto.pb.CSUpgradeUltra }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 升级
	14202: { CS: { message: "CSSwitchUltra", type: proto.pb.CSSwitchUltra }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 切换或装备
	14300: { CS: { message: "CSActivateActorSkin", type: proto.pb.CSActivateActorSkin }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 穿戴角色皮肤
	14301: { CS: { message: "CSUpgradeActorSkin", type: proto.pb.CSUpgradeActorSkin }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 激活升级角色皮肤
	14302: { CS: { message: "CSActivateActorSkll", type: proto.pb.CSActivateActorSkll }, SC: { message: "SCResult", type: proto.pb.SCResult } }, //// 角色皮肤技能装备卸下换套
};

export const ProtocolTypeEnum = {
	t_Player:{
		serverInfo:{
			type: proto.pb.t_ServerInfo,
			message: "t_ServerInfo",
//			bArray: false,
//			bMap: false,
		},
		playerInfo:{
			type: proto.pb.t_PlayerInfo,
			message: "t_PlayerInfo",
//			bArray: false,
//			bMap: false,
		},
		bagMap:{
			type: proto.pb.t_Bag,
			message: "t_Bag",
//			bArray: false,
			bMap: true,
		},
		shopSystem:{
			type: proto.pb.t_ShopSystem,
			message: "t_ShopSystem",
//			bArray: false,
//			bMap: false,
		},
		mailSystem:{
			type: proto.pb.t_MailInfo,
			message: "t_MailInfo",
//			bArray: false,
			bMap: true,
		},
		chatSystem:{
			type: proto.pb.t_ChatInfo,
			message: "t_ChatInfo",
//			bArray: false,
			bMap: true,
		},
		chatChannel:{
			type: proto.pb.t_ChatChannel,
			message: "t_ChatChannel",
//			bArray: false,
//			bMap: false,
		},
		taskSystem:{
			type: proto.pb.t_TaskSystem,
			message: "t_TaskSystem",
//			bArray: false,
//			bMap: false,
		},
		equipSystem:{
			type: proto.pb.t_EquipSystem,
			message: "t_EquipSystem",
//			bArray: false,
//			bMap: false,
		},
		functionMap:{
			type: proto.pb.t_FunctionInfo,
			message: "t_FunctionInfo",
//			bArray: false,
			bMap: true,
		},
		dailySignSystem:{
			type: proto.pb.t_DailySignSystem,
			message: "t_DailySignSystem",
//			bArray: false,
//			bMap: false,
		},
		battlePassMap:{
			type: proto.pb.t_BattlePassInfo,
			message: "t_BattlePassInfo",
//			bArray: false,
			bMap: true,
		},
		monthCardMap:{
			type: proto.pb.t_MonthCard,
			message: "t_MonthCard",
//			bArray: false,
			bMap: true,
		},
		privilegeMap:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		mallSystem:{
			type: proto.pb.t_MallSystem,
			message: "t_MallSystem",
//			bArray: false,
//			bMap: false,
		},
		spearTrainingList:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		guildSystem:{
			type: proto.pb.t_GuildSystem,
			message: "t_GuildSystem",
//			bArray: false,
//			bMap: false,
		},
		offlineAwardSystem:{
			type: proto.pb.t_OfflineAward,
			message: "t_OfflineAward",
//			bArray: false,
//			bMap: false,
		},
		guideSystem:{
			type: proto.pb.t_GuideSystem,
			message: "t_GuideSystem",
//			bArray: false,
//			bMap: false,
		},
		friendSystem:{
			type: proto.pb.t_FriendSystem,
			message: "t_FriendSystem",
//			bArray: false,
//			bMap: false,
		},
		unLoopActivityMap:{
			type: proto.pb.t_UnLoopActivity,
			message: "t_UnLoopActivity",
//			bArray: false,
			bMap: true,
		},
		loopActivityMap:{
			type: proto.pb.t_LoopActivity,
			message: "t_LoopActivity",
//			bArray: false,
			bMap: true,
		},
		coreInfo:{
			type: proto.pb.t_FightCore,
			message: "t_FightCore",
//			bArray: false,
//			bMap: false,
		},
		firstCharge:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		adSystem:{
			type: proto.pb.t_AdSystem,
			message: "t_AdSystem",
//			bArray: false,
//			bMap: false,
		},
		checkPoint:{
			type: proto.pb.t_CheckPoint,
			message: "t_CheckPoint",
//			bArray: false,
//			bMap: false,
		},
		pictureBook:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		attrMap:{
			type: proto.pb.t_Int64Message,
			message: "t_Int64Message",
//			bArray: false,
			bMap: true,
		},
		redPoint:{
			type: proto.pb.t_RedPointInfo,
			message: "t_RedPointInfo",
//			bArray: false,
//			bMap: false,
		},
		reward:{
			type: proto.pb.Rewards,
			message: "Rewards",
//			bArray: false,
//			bMap: false,
		},
		mercenarySystem:{
			type: proto.pb.t_MercenarySystem,
			message: "t_MercenarySystem",
//			bArray: false,
//			bMap: false,
		},
		powerInfo:{
			type: proto.pb.t_Power,
			message: "t_Power",
//			bArray: false,
//			bMap: false,
		},
		wallSystem:{
			type: proto.pb.t_WallSystem,
			message: "t_WallSystem",
//			bArray: false,
//			bMap: false,
		},
		roleDressSystem:{
			type: proto.pb.t_RoleDressSystem,
			message: "t_RoleDressSystem",
//			bArray: false,
//			bMap: false,
		},
		characterSkin:{
			type: proto.pb.t_CharacterSkin,
			message: "t_CharacterSkin",
//			bArray: false,
//			bMap: false,
		},
		mechaSystem:{
			type: proto.pb.t_MechaSystem,
			message: "t_MechaSystem",
//			bArray: false,
//			bMap: false,
		},
		fightGroup:{
			type: proto.pb.t_fightGroup,
			message: "t_fightGroup",
//			bArray: false,
//			bMap: false,
		},
		rechargeSystem:{
			type: proto.pb.t_RechargeSystem,
			message: "t_RechargeSystem",
//			bArray: false,
//			bMap: false,
		},
		PopupSystem:{
			type: proto.pb.t_PopupSystem,
			message: "t_PopupSystem",
//			bArray: false,
			bMap: true,
		},
		redEnvelope:{
			type: proto.pb.t_myEnvelope,
			message: "t_myEnvelope",
//			bArray: false,
//			bMap: false,
		},
		chapterRewardSystem:{
			type: proto.pb.t_ChapterRewardSystem,
			message: "t_ChapterRewardSystem",
//			bArray: false,
//			bMap: false,
		},
		sevenDaysSystem:{
			type: proto.pb.t_SevenDaysSystem,
			message: "t_SevenDaysSystem",
//			bArray: false,
//			bMap: false,
		},
		upBag:{
			type: proto.pb.t_int32List,
			message: "t_int32List",
//			bArray: false,
			bMap: true,
		},
		abyss:{
			type: proto.pb.t_AbyssChallenge,
			message: "t_AbyssChallenge",
//			bArray: false,
//			bMap: false,
		},
		rescueSystem:{
			type: proto.pb.t_GlobalRescueSystem,
			message: "t_GlobalRescueSystem",
//			bArray: false,
//			bMap: false,
		},
		terminalCrisisSystem:{
			type: proto.pb.t_TerminalCrisisSystem,
			message: "t_TerminalCrisisSystem",
//			bArray: false,
//			bMap: false,
		},
		fogMazeSystem:{
			type: proto.pb.t_FogMazeSystem,
			message: "t_FogMazeSystem",
//			bArray: false,
//			bMap: false,
		},
		battleFieldSystem:{
			type: proto.pb.t_BattleFieldSystem,
			message: "t_BattleFieldSystem",
//			bArray: false,
//			bMap: false,
		},
		ultraWeapon:{
			type: proto.pb.t_UltraWeapon,
			message: "t_UltraWeapon",
//			bArray: false,
//			bMap: false,
		},
	},
	t_UltraWeapon:{
		ultraInfo:{
			type: proto.pb.t_ultraInfo,
			message: "t_ultraInfo",
//			bArray: false,
			bMap: true,
		},
		option:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
	},
	t_ultraInfo:{
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		star:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		activate:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	LocalServerPlayerBaseInfo:{
		errCode:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		playerInfo:{
			type: proto.pb.t_PlayerInfo,
			message: "t_PlayerInfo",
//			bArray: false,
//			bMap: false,
		},
	},
	t_myEnvelope:{
		myEnvelope:{
			type: proto.pb.t_redEnvelope,
			message: "t_redEnvelope",
//			bArray: false,
			bMap: true,
		},
		EnvelopeList:{
			type: proto.pb.t_redEnvelope,
			message: "t_redEnvelope",
//			bArray: false,
			bMap: true,
		},
	},
	t_int32List:{
		value:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	t_redEnvelope:{
		typeId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		endTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_fightGroup:{
		fightState:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		partnerInfo:{
			type: proto.pb.t_partnerPush,
			message: "t_partnerPush",
//			bArray: false,
//			bMap: false,
		},
	},
	Rewards:{
		flag:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		normal:{
			type: proto.pb.LootInfo,
			message: "LootInfo",
			bArray: true,
//			bMap: false,
		},
		equip:{
			type: proto.pb.t_EquipInfo,
			message: "t_EquipInfo",
			bArray: true,
//			bMap: false,
		},
		gem:{
			type: proto.pb.t_GemInfo,
			message: "t_GemInfo",
			bArray: true,
//			bMap: false,
		},
		chip:{
			type: proto.pb.t_ChipInfo,
			message: "t_ChipInfo",
			bArray: true,
//			bMap: false,
		},
	},
	t_RedPointInfo:{
		eatery:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		EateryTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		rankRed:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_ServerInfo:{
		openingTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		syncTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lastLoginTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		uuidSegment:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_PlayerInfo:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		name:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		icon:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		gold:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		diamond:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		energy:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		energyLimit:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		level:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		stepLv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		battleIndex:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isRobot:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		Exp:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isRename:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		vip:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		logoutTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isFirstLogin:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		position:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		energyTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		chatBox:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		headBox:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		title:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		randomEvent:{
			type: proto.pb.randomEvent,
			message: "randomEvent",
			bArray: true,
//			bMap: false,
		},
		eliteBattleIndex:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		fireCoin:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		firstClick:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	randomEvent:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		endTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_Power:{
		power:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_PlayerBaseInfo:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		power:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		name:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		icon:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		titleId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isRobot:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		petId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		headBox:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		sex:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		zoneId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_CharacterSkin:{
		dressId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		skillId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		skin:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		skill:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
	},
	t_Bag:{
		itemNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		itemTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_ShopSystem:{
		ShopBuyTimesMap:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
	},
	t_MailInfo:{
		mailUuid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		beginTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		endTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		title:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		content:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lootInfoList:{
			type: proto.pb.LootInfo,
			message: "LootInfo",
			bArray: true,
//			bMap: false,
		},
		state:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		index:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		mailType:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		args:{
			type: "string",
//			message: null,
			bArray: true,
//			bMap: false,
		},
		sender:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_ChatInfo:{
		mailUuid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		beginTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		endTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		sender:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		sendUid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		sendHead:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		content:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		state:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_ChatClub:{
		guildID:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		guildName:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		guildContent:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		guildLevel:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		memberNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		maxMemberNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_Chat:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		time:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		content:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		checkKind:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		playerBaseInfo:{
			type: proto.pb.t_PlayerBaseInfo,
			message: "t_PlayerBaseInfo",
//			bArray: false,
//			bMap: false,
		},
		club:{
			type: proto.pb.t_ChatClub,
			message: "t_ChatClub",
//			bArray: false,
//			bMap: false,
		},
		chatShareInfo:{
			type: proto.pb.t_ChatShareInfo,
			message: "t_ChatShareInfo",
//			bArray: false,
//			bMap: false,
		},
	},
	t_ChatMap:{
		chatMap:{
			type: proto.pb.t_Chat,
			message: "t_Chat",
//			bArray: false,
			bMap: true,
		},
	},
	t_PrivateChat:{
		targetUid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		chatMap:{
			type: proto.pb.t_Chat,
			message: "t_Chat",
//			bArray: false,
			bMap: true,
		},
		playerBaseInfo:{
			type: proto.pb.t_PlayerBaseInfo,
			message: "t_PlayerBaseInfo",
//			bArray: false,
//			bMap: false,
		},
		isNew:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_BlockList:{
		blockList:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
		blockMark:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_ChatChannel:{
		chatMap:{
			type: proto.pb.t_ChatMap,
			message: "t_ChatMap",
//			bArray: false,
			bMap: true,
		},
		blockList:{
			type: proto.pb.t_BlockList,
			message: "t_BlockList",
//			bArray: false,
//			bMap: false,
		},
		privateChatMap:{
			type: proto.pb.t_PrivateChat,
			message: "t_PrivateChat",
//			bArray: false,
			bMap: true,
		},
	},
	t_ChatShareInfo:{
		power:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		roleSkinId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	chatPlayerShare:{
		roleInfo:{
			type: proto.pb.chatRoleInfo,
			message: "chatRoleInfo",
//			bArray: false,
//			bMap: false,
		},
		coreInfo:{
			type: proto.pb.chatCoreInfo,
			message: "chatCoreInfo",
//			bArray: false,
//			bMap: false,
		},
		gemInfoList:{
			type: proto.pb.chatGemInfo,
			message: "chatGemInfo",
			bArray: true,
//			bMap: false,
		},
		playerBaseInfo:{
			type: proto.pb.t_PlayerBaseInfo,
			message: "t_PlayerBaseInfo",
//			bArray: false,
//			bMap: false,
		},
	},
	chatRoleInfo:{
		characterSkin:{
			type: proto.pb.t_CharacterSkin,
			message: "t_CharacterSkin",
//			bArray: false,
//			bMap: false,
		},
	},
	chatCoreInfo:{
		coreAttr:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		coreSkin:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		coreSkill:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		soldiers:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
	},
	chatGemInfo:{
		gemId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		qualityId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		position:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_TasksInfo:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		state:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		value:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_TaskSystem:{
		dailyActiveProgress:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		weeklyActiveProgress:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		rewardDayProgress:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		rewardWeekProgress:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		taskInfoMap:{
			type: proto.pb.t_TasksInfo,
			message: "t_TasksInfo",
//			bArray: false,
			bMap: true,
		},
		achievementsInfoMap:{
			type: proto.pb.t_TasksInfo,
			message: "t_TasksInfo",
//			bArray: false,
			bMap: true,
		},
		mainTaskInfo:{
			type: proto.pb.t_TasksInfo,
			message: "t_TasksInfo",
//			bArray: false,
//			bMap: false,
		},
		starterTask:{
			type: proto.pb.t_TasksInfo,
			message: "t_TasksInfo",
//			bArray: false,
//			bMap: false,
		},
	},
	t_EquipSystem:{
		equip:{
			type: proto.pb.t_Equip,
			message: "t_Equip",
//			bArray: false,
//			bMap: false,
		},
		equipLvMap:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		equipIdMap:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		equipInfoMap:{
			type: proto.pb.t_EquipInfo,
			message: "t_EquipInfo",
//			bArray: false,
			bMap: true,
		},
		optionMap:{
			type: proto.pb.t_OptionMap,
			message: "t_OptionMap",
//			bArray: false,
			bMap: true,
		},
		gemInfo:{
			type: proto.pb.t_GemInfo,
			message: "t_GemInfo",
//			bArray: false,
			bMap: true,
		},
	},
	t_Equip:{
		optionId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_EquipInfo:{
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		posStage:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		qualityInitId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		qualityNowId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		baseAttr:{
			type: proto.pb.t_ArrayAttr,
			message: "t_ArrayAttr",
//			bArray: false,
			bMap: true,
		},
		addAttr:{
			type: proto.pb.t_ArrayAttr,
			message: "t_ArrayAttr",
//			bArray: false,
			bMap: true,
		},
		isUp:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_OptionMap:{
		gemMap:{
			type: proto.pb.t_GemMap,
			message: "t_GemMap",
//			bArray: false,
			bMap: true,
		},
	},
	t_GemMap:{
		uniteId:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	t_GemInfo:{
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		gemId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		qualityId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		position:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		num:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lock:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		ifUp:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		ifNew:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	Example:{
		unite:{
			type: proto.pb.Example2,
			message: "Example2",
			bArray: true,
//			bMap: false,
		},
	},
	Example2:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		num:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_FunctionInfo:{
		isLock:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isPop:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_DailySignSystem:{
		SignDay:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		AwardDay:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		State:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_BattlePassInfo:{
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		exp:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isPay:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		base:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
		super:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
		ultra:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
	},
	t_MonthCard:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		day:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_RechargeSystem:{
		recharge:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
	},
	t_PopupSystem:{
		startTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		popupInfo:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
	},
	t_SevenDaysSystem:{
		nowDay:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		schedule:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		acquire:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		content:{
			type: proto.pb.t_SevenDInfo,
			message: "t_SevenDInfo",
//			bArray: false,
			bMap: true,
		},
	},
	t_BattleFieldSystem:{
		bfInfo:{
			type: proto.pb.t_BFInfo,
			message: "t_BFInfo",
//			bArray: false,
//			bMap: false,
		},
		lineup:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		blameHave:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
	},
	t_BFInfo:{
		rank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		challengeTimes:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		buyTimes:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		hangUpTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		cumulative:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		restLine:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	BFRecordInfo:{
		Uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		Name:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		Head:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		HeadFrame:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		Lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		Power:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		Victory:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		Attack:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_FogMazeSystem:{
		fogMazeInfo:{
			type: proto.pb.t_FogMazeInfo,
			message: "t_FogMazeInfo",
//			bArray: false,
//			bMap: false,
		},
		nextPositions:{
			type: proto.pb.t_NextPosition,
			message: "t_NextPosition",
//			bArray: false,
			bMap: true,
		},
		availableSkills:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
		collectedCapsules:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
		medicineInventory:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
		healthStatus:{
			type: proto.pb.t_HealthStatus,
			message: "t_HealthStatus",
//			bArray: false,
//			bMap: false,
		},
		snacksStatus:{
			type: proto.pb.t_SnacksStatus,
			message: "t_SnacksStatus",
//			bArray: false,
			bMap: true,
		},
	},
	t_SnacksStatus:{
		geId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		snacks:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_FogMazeInfo:{
		currentFloor:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		currentPosition:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		selectedPosition:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		resetNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		claimed:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		points:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		maxPoints:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		coin:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_HealthStatus:{
		currentHp:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		maxHp:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		defenseCount:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_NextPosition:{
		resNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		encounterContent:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		eventId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		optionId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_TerminalCrisisSystem:{
		rank:{
			type: proto.pb.t_CrisisRank,
			message: "t_CrisisRank",
//			bArray: false,
//			bMap: false,
		},
		crisisInfo:{
			type: proto.pb.t_CrisisInfo,
			message: "t_CrisisInfo",
//			bArray: false,
//			bMap: false,
		},
		bossList:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		harmInfo:{
			type: proto.pb.t_HarmInfo,
			message: "t_HarmInfo",
//			bArray: false,
			bMap: true,
		},
	},
	t_CrisisRank:{
		rank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		cumulative:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_CrisisInfo:{
		tdFre:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		maxHarm:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		buyTimes:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_HarmInfo:{
		name:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		harm:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		time:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_GlobalRescueSystem:{
		rescueInfo:{
			type: proto.pb.t_RescueInfo,
			message: "t_RescueInfo",
//			bArray: false,
//			bMap: false,
		},
		ticket:{
			type: proto.pb.t_Ticket,
			message: "t_Ticket",
//			bArray: false,
//			bMap: false,
		},
		rank:{
			type: proto.pb.t_RescueRank,
			message: "t_RescueRank",
//			bArray: false,
//			bMap: false,
		},
		planInfo:{
			type: proto.pb.t_RescuePlan,
			message: "t_RescuePlan",
//			bArray: false,
//			bMap: false,
		},
		environment:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		taskInfo:{
			type: proto.pb.t_TasksInfo,
			message: "t_TasksInfo",
//			bArray: false,
			bMap: true,
		},
	},
	t_RescueInfo:{
		achLv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		points:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		later:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_Ticket:{
		todayNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		ticketTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_RescueRank:{
		rank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_RescuePlan:{
		sure:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		plan:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
	},
	t_SevenDInfo:{
		taskSc:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		result:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_MallSystem:{
		chest:{
			type: proto.pb.t_Chest,
			message: "t_Chest",
//			bArray: false,
//			bMap: false,
		},
		checkpoint:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		mallInfo:{
			type: proto.pb.t_MallInfo,
			message: "t_MallInfo",
//			bArray: false,
			bMap: true,
		},
	},
	t_Chest:{
		normalFree:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		normalTotal:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		brightFree:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		brightTotal:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_MallInfo:{
		ProductId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		Purchased:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		BuyTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_GuildSystem:{
		guildBaseInfo:{
			type: proto.pb.t_GuildBase,
			message: "t_GuildBase",
//			bArray: false,
//			bMap: false,
		},
		guildBaseString:{
			type: proto.pb.t_GuildBaseString,
			message: "t_GuildBaseString",
//			bArray: false,
//			bMap: false,
		},
		guildBossBattle:{
			type: proto.pb.t_GuildBoss,
			message: "t_GuildBoss",
//			bArray: false,
//			bMap: false,
		},
		guildPlayerSelfInfo:{
			type: proto.pb.t_GuildPlayerSelfInfo,
			message: "t_GuildPlayerSelfInfo",
//			bArray: false,
//			bMap: false,
		},
		guildGemInfo:{
			type: proto.pb.t_GuildGemInfo,
			message: "t_GuildGemInfo",
//			bArray: false,
//			bMap: false,
		},
		applyMap:{
			type: proto.pb.t_GuildApplyMap,
			message: "t_GuildApplyMap",
//			bArray: false,
//			bMap: false,
		},
		flagMap:{
			type: proto.pb.t_GuildFlagMap,
			message: "t_GuildFlagMap",
//			bArray: false,
//			bMap: false,
		},
		guildMemberMap:{
			type: proto.pb.t_GuildMemberMap,
			message: "t_GuildMemberMap",
//			bArray: false,
//			bMap: false,
		},
		exchangeMap:{
			type: proto.pb.t_GuildExchangeInfo,
			message: "t_GuildExchangeInfo",
//			bArray: false,
			bMap: true,
		},
	},
	t_GuildApplyMap:{
		guildApplyMap:{
			type: proto.pb.t_PlayerBaseInfo,
			message: "t_PlayerBaseInfo",
//			bArray: false,
			bMap: true,
		},
	},
	t_GuildMemberMap:{
		guildMemberMap:{
			type: proto.pb.t_GuildPlayerInfo,
			message: "t_GuildPlayerInfo",
//			bArray: false,
			bMap: true,
		},
	},
	t_GuildFlagMap:{
		guildFlagMap:{
			type: proto.pb.t_Int64Message,
			message: "t_Int64Message",
//			bArray: false,
			bMap: true,
		},
	},
	t_GuildGemInfo:{
		goodsID:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		nowPrice:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		gemEndTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		hagglingMap:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
	},
	t_GuildBossInfo:{
		challengeTimes:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		addTimes:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		damage:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		individualReward:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		totalReward:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		historyDamage:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_GuildBoss:{
		bossID:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		damageAddTimes:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		addCountDown:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		totalDamage:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_GuildBase:{
		guildId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		icon:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		memberNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		canRandJoin:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		minTitleId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		flag:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		power:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		nowExp:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		PKTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lastWeekActivation:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		weekActivation:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isPowerRank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		assistantNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		eliteNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		todayJoinNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		todayActivation:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		rank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_GuildBaseString:{
		name:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		notice:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		declaration:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		weChatID:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		leaderName:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_MyGuildBaseInfo:{
		loginTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		nowContribution:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		maxContribution:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		onLine:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		pos:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		requestHelp:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		nowHelp:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		activeRV:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		frontExitGuildTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		joinTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		DonateTimes:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		ExchangeTimes:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		DonateAdTimes:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		HonorBattlefieldTimes:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_MyGuildGemInfo:{
		bargain:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isBuyGem:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_GuildExchangeItem:{
		itemId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		itemNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		status:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_GuildExchangeInfo:{
		wantItemMap:{
			type: proto.pb.t_GuildExchangeItem,
			message: "t_GuildExchangeItem",
//			bArray: false,
			bMap: true,
		},
		offerItemMap:{
			type: proto.pb.t_GuildExchangeItem,
			message: "t_GuildExchangeItem",
//			bArray: false,
			bMap: true,
		},
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_MyGuildExchangeInfo:{
		wantItemMap:{
			type: proto.pb.t_GuildExchangeItem,
			message: "t_GuildExchangeItem",
//			bArray: false,
			bMap: true,
		},
		offerItemMap:{
			type: proto.pb.t_GuildExchangeItem,
			message: "t_GuildExchangeItem",
//			bArray: false,
			bMap: true,
		},
	},
	t_GuildPlayerInfo:{
		playerBaseInfo:{
			type: proto.pb.t_PlayerBaseInfo,
			message: "t_PlayerBaseInfo",
//			bArray: false,
//			bMap: false,
		},
		myGuildBaseInfo:{
			type: proto.pb.t_MyGuildBaseInfo,
			message: "t_MyGuildBaseInfo",
//			bArray: false,
//			bMap: false,
		},
		myHelpMp:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
		myGuildGemInfo:{
			type: proto.pb.t_MyGuildGemInfo,
			message: "t_MyGuildGemInfo",
//			bArray: false,
//			bMap: false,
		},
		myGuildExchangeInfo:{
			type: proto.pb.t_MyGuildExchangeInfo,
			message: "t_MyGuildExchangeInfo",
//			bArray: false,
//			bMap: false,
		},
	},
	t_GuildTask:{
		guildTaskMap:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
		guileReceiveMap:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
		adSkipTimes:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_GuildPlayerSelfInfo:{
		guildPlayerInfo:{
			type: proto.pb.t_GuildPlayerInfo,
			message: "t_GuildPlayerInfo",
//			bArray: false,
//			bMap: false,
		},
		myGuildBossInfo:{
			type: proto.pb.t_GuildBossInfo,
			message: "t_GuildBossInfo",
//			bArray: false,
//			bMap: false,
		},
		rewardsMap:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
		guildTask:{
			type: proto.pb.t_GuildTask,
			message: "t_GuildTask",
//			bArray: false,
//			bMap: false,
		},
	},
	t_MercenarySystem:{
		mercenaryInfo:{
			type: proto.pb.t_MercenaryInfo,
			message: "t_MercenaryInfo",
//			bArray: false,
			bMap: true,
		},
	},
	t_MercenaryInfo:{
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		Rank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		IsOn:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_MechaSystem:{
		mechaInfo:{
			type: proto.pb.t_MechaInfo,
			message: "t_MechaInfo",
//			bArray: false,
			bMap: true,
		},
		chipInfo:{
			type: proto.pb.t_ChipInfo,
			message: "t_ChipInfo",
//			bArray: false,
			bMap: true,
		},
	},
	t_MechaInfo:{
		mechaId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		quality:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		star:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		kill:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		chip:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		isOn:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_ChipInfo:{
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		csvId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		exp:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		basicsAttr:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		extraAttr:{
			type: proto.pb.t_ArrayAttr,
			message: "t_ArrayAttr",
//			bArray: false,
			bMap: true,
		},
		lock:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isUp:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_ArrayAttr:{
		AttrId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		AttrNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_OfflineAward:{
		offLineBaseInfo:{
			type: proto.pb.t_OffLineBaseInfo,
			message: "t_OffLineBaseInfo",
//			bArray: false,
//			bMap: false,
		},
		reward:{
			type: proto.pb.LootInfo,
			message: "LootInfo",
			bArray: true,
//			bMap: false,
		},
	},
	t_OffLineBaseInfo:{
		startTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		rounds:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		additional:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_GuideSystem:{
		guideMap:{
			type: proto.pb.t_GuideInfo,
			message: "t_GuideInfo",
//			bArray: false,
			bMap: true,
		},
	},
	t_GuideInfo:{
		guideState:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_FriendSystem:{
		Gift:{
			type: proto.pb.t_GiftNum,
			message: "t_GiftNum",
//			bArray: false,
//			bMap: false,
		},
		friendInfo:{
			type: proto.pb.t_FriendNormal,
			message: "t_FriendNormal",
//			bArray: false,
			bMap: true,
		},
		friendApply:{
			type: proto.pb.t_FriendNormal,
			message: "t_FriendNormal",
//			bArray: false,
			bMap: true,
		},
		recommended:{
			type: proto.pb.t_FriendNormal,
			message: "t_FriendNormal",
//			bArray: false,
			bMap: true,
		},
		bribe:{
			type: proto.pb.t_FriendNormal,
			message: "t_FriendNormal",
//			bArray: false,
			bMap: true,
		},
		block:{
			type: proto.pb.t_FriendNormal,
			message: "t_FriendNormal",
//			bArray: false,
			bMap: true,
		},
		triggerList:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
	},
	t_GiftNum:{
		giftNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		harvestNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		giftList:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
	},
	t_FriendNormal:{
		fUid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		fName:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		sex:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		area:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		head:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		headFrame:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		titleId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		power:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		online:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		energy:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_UnLoopActivity:{
		openTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		closeTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		rewardTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_LoopActivity:{
		openTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		closeTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		rewardTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_OtherPlayerInfo:{
		name:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		icon:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		level:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		battleIndex:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		Power:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isRobot:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isRename:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		quenchingNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		IsLaBlack:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		IsFriend:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_OtherGuildInfo:{
		guildId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		guildName:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		guildLv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		guildIcon:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_OtherSystemInfo:{
		logout:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		serverName:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		zoneId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_OtherPlayer:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		playerInfo:{
			type: proto.pb.t_OtherPlayerInfo,
			message: "t_OtherPlayerInfo",
//			bArray: false,
//			bMap: false,
		},
		titleID:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		equipInfo:{
			type: proto.pb.t_EquipSystem,
			message: "t_EquipSystem",
//			bArray: false,
//			bMap: false,
		},
		guildInfo:{
			type: proto.pb.t_OtherGuildInfo,
			message: "t_OtherGuildInfo",
//			bArray: false,
//			bMap: false,
		},
		systemInfo:{
			type: proto.pb.t_OtherSystemInfo,
			message: "t_OtherSystemInfo",
//			bArray: false,
//			bMap: false,
		},
	},
	t_AdSystem:{
		adMap:{
			type: proto.pb.AdInfo,
			message: "AdInfo",
//			bArray: false,
			bMap: true,
		},
	},
	AdInfo:{
		num:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_FightCore:{
		coreAttr:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		coreSkin:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		coreSkill:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		coreTrans:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		soldiers:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
	},
	t_CheckPointInfo:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		progress:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		deadSoldiers:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		reward:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		time:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		count:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		failCount:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_CheckPoint:{
		ordinary:{
			type: proto.pb.t_CheckPointInfo,
			message: "t_CheckPointInfo",
//			bArray: false,
			bMap: true,
		},
		elite:{
			type: proto.pb.t_CheckPointInfo,
			message: "t_CheckPointInfo",
//			bArray: false,
			bMap: true,
		},
		nowLv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isOnlyFire:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_RankPlayerInfo:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		name:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		icon:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		title:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		value:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		rank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		power:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		roleSkin:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		gunSkin:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		petSkin:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		duration:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_GuildRankInfo:{
		rank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		exp:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		flag:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		guildId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		leaderName:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		totalPower:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		name:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		icon:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		memberNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isApply:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		mainLv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_WallSystem:{
		wallInfo:{
			type: proto.pb.t_WallInfo,
			message: "t_WallInfo",
//			bArray: false,
//			bMap: false,
		},
		wallSkinMap:{
			type: proto.pb.t_WallSkinInfo,
			message: "t_WallSkinInfo",
//			bArray: false,
			bMap: true,
		},
		wallEffectMap:{
			type: proto.pb.t_WallSuitInfo,
			message: "t_WallSuitInfo",
//			bArray: false,
			bMap: true,
		},
	},
	t_WallInfo:{
		skinId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		Suit:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		skillMap:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
	},
	t_WallSuitInfo:{
		suitMap:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
	},
	t_WallSkinInfo:{
		star:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		starId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_RoleDressSystem:{
		nowUseRoleDress:{
			type: proto.pb.t_UseRoleDressInfo,
			message: "t_UseRoleDressInfo",
//			bArray: false,
//			bMap: false,
		},
		headMap:{
			type: proto.pb.t_RoleDress,
			message: "t_RoleDress",
//			bArray: false,
			bMap: true,
		},
		headFrameMap:{
			type: proto.pb.t_RoleDress,
			message: "t_RoleDress",
//			bArray: false,
			bMap: true,
		},
		chatFrameMap:{
			type: proto.pb.t_RoleDress,
			message: "t_RoleDress",
//			bArray: false,
			bMap: true,
		},
		titleMap:{
			type: proto.pb.t_RoleDress,
			message: "t_RoleDress",
//			bArray: false,
			bMap: true,
		},
	},
	t_UseRoleDressInfo:{
		head:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		headFrame:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		chatFrame:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		title:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_RoleDress:{
		duration:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		useTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_ChapterRewardSystem:{
		chapterRewardMap:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
		starRewardMap:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
		nowChapter:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
//			bMap: false,
		},
		nowStarMap:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
		LastOpenChapter:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
//			bMap: false,
		},
		specialRewardMap:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
		specialPassMap:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
	},
	t_Int32Message:{
		value:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	LootInfo:{
		itemId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		itemNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_Int64Message:{
		value:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_StringMessage:{
		value:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCResult:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		msg:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
	},
	SC_ACCOUNT_DISABLE:{
		roleId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SC_FORCED_OFFLINE:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSPING:{
		ping:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCPING:{
		pong:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSLOGIN:{
		uin:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		platform:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		version:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		token:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		channel:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		serverId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isReconnect:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		extra:{
			type: "string",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	SCLOGIN:{
		uin:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		logSession:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		extra:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		returnExtra:{
			type: "string",
//			message: null,
			bArray: true,
//			bMap: false,
		},
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
		errCode:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSSyncPlayer:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSResourceDirty:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCResourceDirty:{
		errCode:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		time:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		state:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSResetPlayer:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCResetPlayer:{
		errCode:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSResourcePush:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCResourcePush:{
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
	},
	CSHeartBeat:{
		ping:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSCommonShopBuy:{
		goodsId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		num:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGetLoots:{
		eUuids:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	CSDeleteALLMail:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSReadMail:{
		eUuid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSRefreshMailList:{
		i:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSDeleteMail:{
		eUuid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSSendChat:{
		sendUid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		content:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSReadChat:{
		eUuids:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	CSDeleteChat:{
		eUuid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSDeleteALLChat:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSSendLoots:{
		sendUid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		args:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		itemId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		itemNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		mailT:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSSendMessage:{
		kind:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		content:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		chatKind:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		targetUid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCSendMessage:{
		errCode:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		kind:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		chat:{
			type: proto.pb.t_Chat,
			message: "t_Chat",
//			bArray: false,
//			bMap: false,
		},
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
	},
	CSHistoryMessage:{
		n:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSCrossServerChat:{
		chat:{
			type: proto.pb.t_Chat,
			message: "t_Chat",
//			bArray: false,
//			bMap: false,
		},
	},
	SCCrossServerChat:{
		errCode:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSDeletePrivateChat:{
		targetUid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSReadPrivateChat:{
		targetUid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGetDailyReward:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGetWeeklyReward:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSTaskId:{
		TaskID:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSAchievementID:{
		AchievementID:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSMainTaskID:{
		MainTaskID:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSFlowAnnouncement:{
		i:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCFlowAnnouncement:{
		msgId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		args:{
			type: "string",
//			message: null,
			bArray: true,
//			bMap: false,
		},
		eventType:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		qualityArgs:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	CSReplaceEquip:{
		pos:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		equipId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSResolveEquip:{
		equipIds:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	CSUpgradeEquip:{
		pos:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		equipId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSEnhanceEquip:{
		pos:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSEnhanceAllEquip:{
	},
	CSWearOrReplaceGem:{
		pos:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSRefineGem:{
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCRefineGem:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		msg:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
		gemInfo:{
			type: proto.pb.t_GemInfo,
			message: "t_GemInfo",
//			bArray: false,
//			bMap: false,
		},
	},
	CSLockGem:{
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSMergeGem:{
		example:{
			type: proto.pb.Example,
			message: "Example",
			bArray: true,
//			bMap: false,
		},
	},
	SCMergeGem:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		msg:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
		gemInfo:{
			type: proto.pb.t_GemInfo,
			message: "t_GemInfo",
			bArray: true,
//			bMap: false,
		},
	},
	CSTakeUnGem:{
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		pos:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSChangeOption:{
		optionId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSRefreshNewGem:{
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSRefineEquip:{
		equipId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCRefineEquip:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		msg:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
		tempAttr:{
			type: proto.pb.t_ArrayAttr,
			message: "t_ArrayAttr",
//			bArray: false,
			bMap: true,
		},
	},
	CSVerifyRefine:{
		equipId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		status:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSAddGem:{
		gemId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		qualityId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		position:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSAddItem:{
		item:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		num:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSAddEquipment:{
		posStage:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		quality:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSSpearTraining:{
		Id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		Op:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSDailySign:{
		N:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSBattlePassAward:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		level:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSBattlePassBuy:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSBuyMonthCard:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSExtractChest:{
		quality:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		extractNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isFree:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCExtractChest:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
		gemInfo:{
			type: proto.pb.t_GemInfo,
			message: "t_GemInfo",
//			bArray: false,
			bMap: true,
		},
		prop:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		rewardInfo:{
			type: proto.pb.RecruitPlayerInfo,
			message: "RecruitPlayerInfo",
			bArray: true,
//			bMap: false,
		},
	},
	CSBuyCheckpoint:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSBuyMall:{
		productId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		num:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSCreateGuild:{
		name:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		notice:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		declaration:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		icon:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		canRandJoin:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSJoinGuild:{
		guildId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSRandJoinGuild:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUpdateGuildConfig:{
		canRangJoin:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		minTitleId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isPowerRank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSProApply:{
		uidList:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
		isAgree:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGetGuildApplyList:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGuildRank:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCGuildRank:{
		guildRankInfoList:{
			type: proto.pb.t_GuildRankInfo,
			message: "t_GuildRankInfo",
			bArray: true,
//			bMap: false,
		},
		myGuildRankInfo:{
			type: proto.pb.t_GuildRankInfo,
			message: "t_GuildRankInfo",
//			bArray: false,
//			bMap: false,
		},
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSFreeUpdateGuildInfo:{
		updateType:{
			type: proto.pb.GuildConstant,
			message: "GuildConstant",
//			bArray: false,
//			bMap: false,
		},
		numValue:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		content:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUpdateGuildName:{
		name:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSSearchGuildByGuildId:{
		guildId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCSearchGuildByGuildId:{
		guildRankInfo:{
			type: proto.pb.t_GuildRankInfo,
			message: "t_GuildRankInfo",
//			bArray: false,
//			bMap: false,
		},
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSAppointmentPosition:{
		otherUid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		positionId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSKickOut:{
		otherUid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSDissolution:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSExitGuild:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGetGuildMemberListAndNotice:{
		guildId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCGetGuildMemberListAndNotice:{
		guildPlayerInfoList:{
			type: proto.pb.PlayerBaseInfoAndGuildPos,
			message: "PlayerBaseInfoAndGuildPos",
			bArray: true,
//			bMap: false,
		},
		notice:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	PlayerBaseInfoAndGuildPos:{
		playerBaseInfo:{
			type: proto.pb.t_PlayerBaseInfo,
			message: "t_PlayerBaseInfo",
//			bArray: false,
//			bMap: false,
		},
		pos:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSTrendsInfo:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCTrendsInfo:{
		trendsInfoList:{
			type: proto.pb.t_TrendsInfo,
			message: "t_TrendsInfo",
			bArray: true,
//			bMap: false,
		},
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_TrendsInfo:{
		names:{
			type: "string",
//			message: null,
			bArray: true,
//			bMap: false,
		},
		guildEventId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		eventTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGuildReceive:{
		RewardType:{
			type: proto.pb.Guild11216Const,
			message: "Guild11216Const",
//			bArray: false,
//			bMap: false,
		},
		value:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCGuildReceive:{
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lootInfoList:{
			type: proto.pb.LootInfo,
			message: "LootInfo",
			bArray: true,
//			bMap: false,
		},
	},
	CSGetGuildAllActivation:{
		i:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCGetGuildAllActivation:{
		dataList:{
			type: proto.pb.t_RoleNameActivation,
			message: "t_RoleNameActivation",
			bArray: true,
//			bMap: false,
		},
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_RoleNameActivation:{
		name:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		Activation:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGetGuildList:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCGetGuildList:{
		guildRankInfoList:{
			type: proto.pb.t_GuildRankInfo,
			message: "t_GuildRankInfo",
			bArray: true,
//			bMap: false,
		},
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGuildPublicUpdate:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSMyGuildMemberList:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUpGuildLv:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGuildBossEnhance:{
		n:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGuildBossRank:{
		n:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCGuildBossRank:{
		errCode:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		rankList:{
			type: proto.pb.t_RankPlayerInfo,
			message: "t_RankPlayerInfo",
			bArray: true,
//			bMap: false,
		},
		myRank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		myValue:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGuildBossChallenge:{
		damage:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGuildBargain:{
		n:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGuildExchangeOffer:{
		wantItemMap:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
		offerItemMap:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
	},
	CSGuildExchange:{
		uuid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		itemId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGuildDonate:{
		type:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSAdSkipTask:{
		taskId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGuildBossSweep:{
		n:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSRecharge:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSOfflineAward:{
	},
	CSFastOfflineAward:{
		num:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSRequestOffline:{
	},
	CSSyncGuide:{
		guideId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGetReward:{
		function:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		num:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		op1:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSActivate:{
		function:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		op1:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		op2:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSFirstChargeTest:{
		op:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSEnergy:{
		op:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		num:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCEnergy:{
		errCode:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		timesMap:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		timeStamp:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
	},
	CSPictureBook:{
		soldiers:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	CSCheckPoint:{
		stageId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		partner:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		progress:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		useTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		deadSoldiers:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		killMonsterNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isExit:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSDeduceRewards:{
		stageId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCDeduceRewards:{
		errCode:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		rewards:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
	},
	t_partnerPush:{
		stageId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		partner:{
			type: proto.pb.t_FriendNormal,
			message: "t_FriendNormal",
//			bArray: false,
//			bMap: false,
		},
		isOk:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		time:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		additionalGoldTimes:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSCommonPush:{
	},
	SCCommonPush:{
		op:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		partnerInfo:{
			type: proto.pb.t_partnerPush,
			message: "t_partnerPush",
//			bArray: false,
//			bMap: false,
		},
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
		roomId:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		ip:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		levelId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		ownerUid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		seed:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		fightCount:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSPartner:{
		op:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		partner:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	SCPartner:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		msg:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
		partnerList:{
			type: proto.pb.t_FriendNormal,
			message: "t_FriendNormal",
			bArray: true,
//			bMap: false,
		},
		time:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		checkPoint:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		total:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		additionalGoldTimes:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSCheckoutRoom:{
		objuid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		stageId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCCheckoutRoom:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		ip:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSPushRoomId:{
		objuid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		roomId:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		ip:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		levelId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		seed:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		fightCount:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSAbsoluteLeaveRoom:{
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSCheckPointStart:{
		stageId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSSyncPlayerLevel:{
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSSyncFightType:{
		sceneType:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isTeamUp:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCSyncFightType:{
		isok:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSTrainingHall:{
		function:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		op:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		value:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_AbyssChallenge:{
		times:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		nowLv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		rank:{
			type: proto.pb.t_FriendNormal,
			message: "t_FriendNormal",
			bArray: true,
//			bMap: false,
		},
		reward:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		buyTimes:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCTrainingHall:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		msg:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
		abyss:{
			type: proto.pb.t_AbyssChallenge,
			message: "t_AbyssChallenge",
//			bArray: false,
//			bMap: false,
		},
	},
	CSRedEnvelope:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	t_redEnvelopeReward:{
		partner:{
			type: proto.pb.t_FriendNormal,
			message: "t_FriendNormal",
//			bArray: false,
//			bMap: false,
		},
		reward:{
			type: proto.pb.Rewards,
			message: "Rewards",
//			bArray: false,
//			bMap: false,
		},
	},
	SCRedEnvelope:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		msg:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
		rewardList:{
			type: proto.pb.t_redEnvelopeReward,
			message: "t_redEnvelopeReward",
			bArray: true,
//			bMap: false,
		},
	},
	RecruitPlayerInfo:{
		name:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		itemId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		num:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUseItems:{
		itemId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		num:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		choseId:{
			type: "number",
//			message: null,
//			bArray: false,
			bMap: true,
		},
		isUpgrade:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSRecruitReward:{
	},
	SCRecruitReward:{
		rewardInfo:{
			type: proto.pb.RecruitPlayerInfo,
			message: "RecruitPlayerInfo",
			bArray: true,
//			bMap: false,
		},
	},
	CSUseCDK:{
		CDKey:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCUseCDK:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		cdkId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
	},
	CSSearchPlayer:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCSearchPlayer:{
		otherPlayer:{
			type: proto.pb.t_OtherPlayer,
			message: "t_OtherPlayer",
//			bArray: false,
//			bMap: false,
		},
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSChangePlayerInfo:{
		operator:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		icon:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		name:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSBlockPlayer:{
		uid:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
		operator:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSAddFriend:{
		fUid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSAgreeApply:{
		fUid:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	CSRefuseApply:{
		fUid:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	CSRefreshRec:{
	},
	CSGoldStamina:{
		fUid:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	CSClaimStamina:{
		fUid:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	SCClaimStamina:{
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
		reward:{
			type: proto.pb.LootInfo,
			message: "LootInfo",
			bArray: true,
//			bMap: false,
		},
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSDeleteFriend:{
		fUid:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	CSSearchFriend:{
		text:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCSearchFriend:{
		roleInfo:{
			type: proto.pb.t_FriendNormal,
			message: "t_FriendNormal",
//			bArray: false,
//			bMap: false,
		},
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSRefreshFList:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSAdRewards:{
		adId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		adUnId:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isComplete:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		value:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCAdRewards:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		msg:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
	},
	CSRankInfo:{
		rankType:{
			type: proto.pb.RankType12100Const,
			message: "RankType12100Const",
//			bArray: false,
//			bMap: false,
		},
		beginRank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		endRank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCRankInfo:{
		rankType:{
			type: proto.pb.RankType12100Const,
			message: "RankType12100Const",
//			bArray: false,
//			bMap: false,
		},
		rankList:{
			type: proto.pb.t_RankPlayerInfo,
			message: "t_RankPlayerInfo",
			bArray: true,
//			bMap: false,
		},
		myRank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		myValue:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		myRankDate:{
			type: proto.pb.t_RankPlayerInfo,
			message: "t_RankPlayerInfo",
//			bArray: false,
//			bMap: false,
		},
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSRankProgress:{
		rankType:{
			type: proto.pb.RankType12100Const,
			message: "RankType12100Const",
//			bArray: false,
//			bMap: false,
		},
	},
	t_SpeedRunRecord:{
		recordList:{
			type: proto.pb.RecordInfo,
			message: "RecordInfo",
			bArray: true,
//			bMap: false,
		},
	},
	RecordInfo:{
		rank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		time:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		name:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		head:{
			type: "string",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		headBox:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		battleIndex:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		level:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCRankProgress:{
		rankType:{
			type: proto.pb.RankType12100Const,
			message: "RankType12100Const",
//			bArray: false,
//			bMap: false,
		},
		awardProgress:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		speedRunMap:{
			type: proto.pb.t_SpeedRunRecord,
			message: "t_SpeedRunRecord",
//			bArray: false,
			bMap: true,
		},
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSRankProgressAward:{
		rankType:{
			type: proto.pb.RankType12100Const,
			message: "RankType12100Const",
//			bArray: false,
//			bMap: false,
		},
	},
	SCRankProgressAward:{
		rankType:{
			type: proto.pb.RankType12100Const,
			message: "RankType12100Const",
//			bArray: false,
//			bMap: false,
		},
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		awardProgress:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
	},
	CSHonorBattleInfo:{
		n:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCHonorBattleInfo:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		stage:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		stageEndTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		skillMap:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
		score:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		rank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSHonorBattleSignUp:{
		n:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCHonorBattleSignUp:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSHonorBattlePrepare:{
		skillId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCHonorBattlePrepare:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		skillMap:{
			type: proto.pb.t_Int32Message,
			message: "t_Int32Message",
//			bArray: false,
			bMap: true,
		},
	},
	CSHonorBattleFight:{
		score:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCHonorBattleFight:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		score:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSHonorBattleRank:{
		rankType:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCHonorBattleRank:{
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		rankList:{
			type: proto.pb.t_RankPlayerInfo,
			message: "t_RankPlayerInfo",
			bArray: true,
//			bMap: false,
		},
		myRank:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		myValue:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSRecruit:{
		num:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCRecruit:{
		player:{
			type: proto.pb.t_Player,
			message: "t_Player",
//			bArray: false,
//			bMap: false,
		},
		reward:{
			type: proto.pb.LootInfo,
			message: "LootInfo",
			bArray: true,
//			bMap: false,
		},
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUpLvMercenary:{
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUpRankMercenary:{
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSEDITORMercenary:{
		uniteIds:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	CSUnlockMercenary:{
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUpWallLv:{
		i:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSWallSkill:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUpSkin:{
		skinId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSSkinChange:{
		skinId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSChangeRoleDress:{
		roleDressType:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		roleDressId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUnlockRoleDress:{
		roleDressType:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		roleDressId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUpLvMecha:{
		mechaId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUpStarMecha:{
		mechaId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		itemId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSEDITORMecha:{
		mechaIds:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	CSUnlockMecha:{
		mechaId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUpKillMecha:{
		mechaId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		killId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSDeployChip:{
		mechaId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		pos:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUnloadChip:{
		mechaId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSForgeChip:{
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		itemList:{
			type: proto.pb.LootInfo,
			message: "LootInfo",
			bArray: true,
//			bMap: false,
		},
	},
	CSSalvageChip:{
		uniteId:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	CSLockChip:{
		uniteId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSViewShareInfo:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCViewShareInfo:{
		shareInfo:{
			type: proto.pb.chatPlayerShare,
			message: "chatPlayerShare",
//			bArray: false,
//			bMap: false,
		},
		code:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSBuyPopup:{
		popupId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGetChapterStarReward:{
		rewardType:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		rewardId:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	CSRecordChapterStar:{
		chapterId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSChapterSpecialReward:{
		sceneId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGetSevenSingle:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGetSevenTotal:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSReplaceSoldiers:{
		pos:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		soldierId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSFirstClick:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSSettleRescue:{
		stageId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		killMonsterNum:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		bossId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		isVictory:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		progress:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		useTime:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		deadSoldiers:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSCollectTicket:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSCollectTack:{
		taskId:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	CSCollectPoints:{
		lv:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSCheckRescue:{
		stageId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		teamId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSCrisisSettle:{
		op:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		harm:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSCrisisBuyTimes:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSFogMazeSelectPresent:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		optionId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSFogMazeExecuteMonster:{
		killList:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
		currentHp:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		maxHp:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		defenseCount:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSFogMazeExecuteEvent:{
		optionId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		itemId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSFogMazeExecuteBuyShop:{
		shopId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSFogMazeExecuteResetShop:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSNextFogMazeFloor:{
		floor:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSResetFogMazeFloor:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSGetFogMazeClaimed:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSBFBuyTimes:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSBFGetProfit:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSBFModifyLineup:{
		id:{
			type: "number",
//			message: null,
			bArray: true,
//			bMap: false,
		},
	},
	CSBFUnlockMonster:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSBFRefresh:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSBFGetBattle:{
		rankId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSBFChallenge:{
		rankId:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		result:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSBFRetrieveRecord:{
		uid:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	SCBFRetrieveRecord:{
		recordMap:{
			type: proto.pb.BFRecordInfo,
			message: "BFRecordInfo",
//			bArray: false,
			bMap: true,
		},
	},
	CSActivateCoreSkin:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUpgradeFightCore:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUpgradeFightCoreSkin:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSActivateCoreSkll:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		op1:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		op2:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSActivateUltra:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUpgradeUltra:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSSwitchUltra:{
		op1:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		op2:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSActivateActorSkin:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSUpgradeActorSkin:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
	CSActivateActorSkll:{
		id:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		op1:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
		op2:{
			type: "number",
//			message: null,
//			bArray: false,
//			bMap: false,
		},
	},
};
