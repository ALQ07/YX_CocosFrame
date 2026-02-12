
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_OtherPlayerInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly name?: string = "";   //// 玩家名称
    readonly icon?: string = "";   //// 玩家头像
    readonly level?: number = 0;   //// 玩家等级
    readonly battleIndex?: number = 0;   //// 最高关卡进度
    readonly Power?: number = 0;   //// 战斗力
    readonly isRobot?: number = 0;   //// 是否是机器人 1：是机器人
    readonly isRename?: number = 0;   //// 是否已改名
    readonly quenchingNum?: number = 0;   ////淬炼
    readonly IsLaBlack?: number = 0;   //// 拉黑
    readonly IsFriend?: number = 0;   //// 是否为好友 0不是好友, 1是好友 -1 是自己

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_OtherPlayerInfo"] = PB_t_OtherPlayerInfo;