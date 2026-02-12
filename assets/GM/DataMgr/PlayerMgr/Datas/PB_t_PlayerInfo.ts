import { PB_t_randomEvent } from "./PB_t_randomEvent";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_PlayerInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly uid?: number = 0;   //// 玩家id
    readonly name?: string = "";   //// 玩家名称
    readonly icon?: string = "";   //// 玩家头像
    readonly gold?: number = 0;   //// 玩家金钱
    readonly diamond?: number = 0;   //// 玩家钻石
    readonly energy?: number = 0;   //// 玩家体力
    readonly energyLimit?: number = 0;   //// 玩家体力上限
    readonly level?: number = 0;   //// 玩家等级
    readonly stepLv?: number = 0;   //// 阶级
    readonly battleIndex?: number = 0;   //// 最高关卡进度
    readonly isRobot?: number = 0;   //// 是否是机器人 1：是机器人
    readonly Exp?: number = 0;   //// 经验
    readonly isRename?: number = 0;   //// 是否已改名
    readonly vip?: number = 0;   //// VIP等级
    readonly logoutTime?: number = 0;   //// 最近登出时间
    readonly isFirstLogin?: number = 0;   //// 首次登录标记
    readonly position?: number = 0;   //// 职位 0无 1首领 2副首领 3成员
    readonly energyTime?: number = 0;   //// 下次体力恢复时间
    readonly chatBox?: number = 0;   //// 聊天框
    readonly headBox?: number = 0;   //// 头像框
    readonly title?: number = 0;   //// 称号
    readonly randomEvent?: pb.IrandomEvent[] = [];   //// 随机事件
    readonly eliteBattleIndex?: number = 0;   //// 精英关卡进度
    readonly fireCoin?: number = 0;   //// 薪火币
    readonly firstClick?: number = 0;   //// 是否首次点击

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_PlayerInfo"] = PB_t_PlayerInfo;