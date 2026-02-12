
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_FriendNormal extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly fUid?: number = 0;   //// 好友id
    readonly fName?: string = "";   //// 好友name
    readonly sex?: number = 0;   //// 性别  0女 1男
    readonly area?: number = 0;   //// 区服
    readonly lv?: number = 0;   //// 等级
    readonly head?: string = "";   //// 头像
    readonly headFrame?: number = 0;   //// 头像框
    readonly titleId?: number = 0;   //// 称号
    readonly power?: number = 0;   //// 战力
    readonly online?: number = 0;   //// 在线状态
    readonly energy?: number = 0;   //// 体力

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_FriendNormal"] = PB_t_FriendNormal;