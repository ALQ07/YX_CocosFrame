import { PB_t_AbyssChallenge } from "./PB_t_AbyssChallenge";
import { PB_t_AdSystem } from "./PB_t_AdSystem";
import { PB_t_Bag } from "./PB_t_Bag";
import { PB_t_BattlePassInfo } from "./PB_t_BattlePassInfo";
import { PB_t_ChapterRewardSystem } from "./PB_t_ChapterRewardSystem";
import { PB_t_CharacterSkin } from "./PB_t_CharacterSkin";
import { PB_t_ChatChannel } from "./PB_t_ChatChannel";
import { PB_t_ChatInfo } from "./PB_t_ChatInfo";
import { PB_t_CheckPoint } from "./PB_t_CheckPoint";
import { PB_t_DailySignSystem } from "./PB_t_DailySignSystem";
import { PB_t_EquipSystem } from "./PB_t_EquipSystem";
import { PB_t_FightCore } from "./PB_t_FightCore";
import { PB_t_FriendSystem } from "./PB_t_FriendSystem";
import { PB_t_FunctionInfo } from "./PB_t_FunctionInfo";
import { PB_t_GuideSystem } from "./PB_t_GuideSystem";
import { PB_t_GuildSystem } from "./PB_t_GuildSystem";
import { PB_t_Int64Message } from "./PB_t_Int64Message";
import { PB_t_LoopActivity } from "./PB_t_LoopActivity";
import { PB_t_MailInfo } from "./PB_t_MailInfo";
import { PB_t_MallSystem } from "./PB_t_MallSystem";
import { PB_t_MechaSystem } from "./PB_t_MechaSystem";
import { PB_t_MercenarySystem } from "./PB_t_MercenarySystem";
import { PB_t_MonthCard } from "./PB_t_MonthCard";
import { PB_t_OfflineAward } from "./PB_t_OfflineAward";
import { PB_t_PlayerInfo } from "./PB_t_PlayerInfo";
import { PB_t_PopupSystem } from "./PB_t_PopupSystem";
import { PB_t_Power } from "./PB_t_Power";
import { PB_t_RechargeSystem } from "./PB_t_RechargeSystem";
import { PB_t_RedPointInfo } from "./PB_t_RedPointInfo";
import { PB_t_RoleDressSystem } from "./PB_t_RoleDressSystem";
import { PB_t_ServerInfo } from "./PB_t_ServerInfo";
import { PB_t_SevenDaysSystem } from "./PB_t_SevenDaysSystem";
import { PB_t_ShopSystem } from "./PB_t_ShopSystem";
import { PB_t_TaskSystem } from "./PB_t_TaskSystem";
import { PB_t_UnLoopActivity } from "./PB_t_UnLoopActivity";
import { PB_t_WallSystem } from "./PB_t_WallSystem";
import { PB_t_fightGroup } from "./PB_t_fightGroup";
import { PB_t_int32List } from "./PB_t_int32List";
import { PB_t_myEnvelope } from "./PB_t_myEnvelope";

import { pb } from "../../../Protobuf/pb";
import Utils from "../../../Utils/Utils";
import { excel } from "../../ExcelData/excel";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import GM from "../../../GM";

export class MaterialItemData {
    id: number;
    qualityId: number;
    goodsData: {
        id: number;          //道具id
        num: number;         //数量
        type: number;         //材料类型
        time: number;        //有效时长
    };
    isLock: boolean;
};

export class PB_t_Player extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly serverInfo?: PB_t_ServerInfo = null;   //// 服务器相关信息
    readonly playerInfo?: PB_t_PlayerInfo = null;   //// 人物信息
    readonly bagMap?: PB_BaseMap<PB_t_Bag> = null;   //// 背包 key:道具id key:道具数量
    readonly shopSystem?: PB_t_ShopSystem = null;   //// 商店系统
    readonly mailSystem?: PB_BaseMap<PB_t_MailInfo> = null;   //// 邮件系统
    readonly chatSystem?: PB_BaseMap<PB_t_ChatInfo> = null;   //// 邮件私聊(移植过来的咸鱼私聊系统，本游戏用不到，私聊在t_ChatChannel)
    readonly chatChannel?: PB_t_ChatChannel = null;   //// 聊天频道
    readonly taskSystem?: PB_t_TaskSystem = null;   //// 任务系统
    readonly equipSystem?: PB_t_EquipSystem = null;   //// 装备系统
    readonly functionMap?: PB_BaseMap<PB_t_FunctionInfo> = null;   //// 功能列表 map[功能id]是否解锁
    readonly dailySignSystem?: PB_t_DailySignSystem = null;   //// 签到系统
    readonly battlePassMap?: PB_BaseMap<PB_t_BattlePassInfo> = null;   //// 赛季通行证系统 map[赛季通行证种类Id]赛季通行证信息
    readonly monthCardMap?: PB_BaseMap<PB_t_MonthCard> = null;   //// 月卡系统
    readonly privilegeMap?: { [k: number]: number } = null;   //// 特权系统  key:特权id value:特权值
    readonly mallSystem?: PB_t_MallSystem = null;   //// 商城系统
    readonly spearTrainingList?: { [k: number]: number } = null;   //// 枪械养成系统 [0] = tekLv [1]=dressSkinId [2...] = skinId
    readonly guildSystem?: PB_t_GuildSystem = null;   //// 公会系统
    readonly offlineAwardSystem?: PB_t_OfflineAward = null;   //// 离线奖励系统
    readonly guideSystem?: PB_t_GuideSystem = null;   //// 引导系统
    readonly friendSystem?: PB_t_FriendSystem = null;   //// 好友系统
    readonly unLoopActivityMap?: PB_BaseMap<PB_t_UnLoopActivity> = null;   //// 非循环活动的一些信息 key: 活动id
    readonly loopActivityMap?: PB_BaseMap<PB_t_LoopActivity> = null;   //// 非循环活动的一些信息 key: 活动id
    readonly coreInfo?: PB_t_FightCore = null;   //// 核心
    readonly firstCharge?: { [k: number]: number } = null;   //// 首充 key:首充的id，value:0:未购买， 1可领取；2已领取
    readonly adSystem?: PB_t_AdSystem = null;   //// 广告系统
    readonly checkPoint?: PB_t_CheckPoint = null;   //// 关卡数据
    readonly pictureBook?: { [k: number]: number } = null;   //// 图鉴
    readonly attrMap?: PB_BaseMap<PB_t_Int64Message> = null;   //// 属性系统
    readonly redPoint?: PB_t_RedPointInfo = null;   //// 红点相关信息
    readonly reward?: pb.IRewards = {};   //// 奖励发放
    readonly mercenarySystem?: PB_t_MercenarySystem = null;   //// 佣兵系统
    readonly powerInfo?: PB_t_Power = null;   //// 战斗力
    readonly wallSystem?: PB_t_WallSystem = null;   //// 防线
    readonly roleDressSystem?: PB_t_RoleDressSystem = null;   //// 装扮
    readonly characterSkin?: PB_t_CharacterSkin = null;   //// 角色皮肤
    readonly mechaSystem?: PB_t_MechaSystem = null;   //// 机甲系统
    readonly fightGroup?: PB_t_fightGroup = null;   //// 战斗状态
    readonly rechargeSystem?: PB_t_RechargeSystem = null;   //// 充值系统
    readonly PopupSystem?: PB_BaseMap<PB_t_PopupSystem> = null;   //// 弹窗礼包  //5001
    readonly redEnvelope?: PB_t_myEnvelope = null;   //// 红包
    readonly chapterRewardSystem?: PB_t_ChapterRewardSystem = null;   //// 章节奖励
    readonly sevenDaysSystem?: PB_t_SevenDaysSystem = null;   //// 七日好礼
    readonly upBag?: PB_BaseMap<PB_t_int32List> = null;   //// 升级宝箱
    readonly abyss?: PB_t_AbyssChallenge = null;   //// 深渊基础数据

    //property end
    //不要删除上面一行注释

    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }

    onDataChange(key: string, info: IDataChange) {
    }

    /**
     * 获取指定路径数据，统一用数组形式返回
     * @param path 
     * @returns 
     */
    getPathData(path: string): any[] {
        const getKeyData = (data: any, key: string) => {
            if (key != '*') {
                return data[key];
            } else {
                return Object.keys(data).map(k => data[k]);
            }
        }
        const keys = path.split(".");
        let data: any = this;
        for (let i = 1; i < keys.length; i++) {
            const key = keys[i];
            if (data instanceof Array) {
                data = data.map(d => getKeyData(d, key));
            } else {
                data = getKeyData(data, key);
            }
            if (!data) {
                break;
            }
        }
        // console.log("getPathData", path, data);
        if (!(data instanceof Array)) {
            data = [data];
        }
        return data;
    }

    /**获取玩家附带属性集合 */
    get attrSet() {
        const merged: { [k: number]: number } = {};
        const soldierAttrSet = this.coreInfo?.attrSet?.SoldierAttrSet;
        const coreAttrSet = this.coreInfo?.attrSet?.CoreAttrSet;
        // const objectsToMerge = [
        //     this.coreInfo?.attrSet?.CoreAttrSet || {},
        //     this.equipSystem?.attrSet || {}
        // ];
        // for (const obj of objectsToMerge) {
        //使用后端的属性
        let attrMap = Object.entries(GM.player.attrMap);
        attrMap.forEach(([key, value]) => {
            const numericKey = parseInt(key);
            if (merged[numericKey]) {
                merged[numericKey] += value.value;
            } else {
                merged[numericKey] = value.value;
            }
        })

        if (coreAttrSet) {
            Object.entries(coreAttrSet).forEach(([key, value]) => {
                const numericKey = parseInt(key);
                if (merged[numericKey] === undefined) {
                    merged[numericKey] = value as number;
                }
            });
        }

        return {
            playerAttrs: merged,
            soldierAttrs: soldierAttrSet
        };
    }


    getItemNum(itemId: number) {
        return this.bagMap.Get(itemId).itemNum ?? 0;
    }

    getMaterialDataInBag() {
        const materials: MaterialItemData[] = [];
        Object.keys(this.bagMap).forEach((id: string) => {
            const item = excel.Item_item[id];
            const num = this.bagMap.Get(id).itemNum || 0;
            const type = item.I_Type;
            const time = this.bagMap.Get(id).itemTime || 0;
            if (num > 0 && item.I_Type !== 1 && item.I_Type !== 3 && item.I_Type !== 4) {
                materials.push({
                    id: item.Item_id,
                    qualityId: item.Quality,
                    goodsData: {
                        id: item.Item_id,
                        num,
                        type,
                        time,
                    },
                    isLock: false
                });
            }
        });
        return materials;
    }

    //得到第一个结束的活动id
    public getFirstEnd() {
        let list: number[] = [];
        let nowTime = Math.ceil(Utils.getNowTime() / 1000);
        this.PopupSystem.ForEach((key, value) => {
            let acConfig = excel.Activity_Activity[key];
            let endTime = value.startTime + acConfig.act_hours * 3600;
            if (endTime > nowTime) {
                list.push(parseInt(key));
            }
            return true;
        })

        list.sort((a, b) => {
            let infoA = this.PopupSystem.Get(a);
            let infoB = this.PopupSystem.Get(b);
            let acConfigA = excel.Activity_Activity[a];
            let acConfigB = excel.Activity_Activity[b];
            let endTimeA = infoA.startTime + acConfigA.act_hours * 3600;
            let endTimeB = infoB.startTime + acConfigB.act_hours * 3600;
            let disA = endTimeA - nowTime;
            let disB = endTimeB - nowTime;

            return disA - disB;
        })

        return list.length > 0 ? list[0] : -1;
    }
}

window["PBClassMap"]["PB_t_Player"] = PB_t_Player;