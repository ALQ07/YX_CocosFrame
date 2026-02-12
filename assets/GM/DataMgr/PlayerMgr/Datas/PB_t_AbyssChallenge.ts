import { PB_t_FriendNormal } from "./PB_t_FriendNormal";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_AbyssChallenge extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly times?: number = 0;   //// 次数
    readonly nowLv?: number = 0;   //// 当前层数
    readonly rank?: PB_t_FriendNormal[] = [];   //// 排行
    readonly reward?: number = 0;   //// 奖励领取情况
    readonly buyTimes?: number = 0;   //// 可购买次数

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_AbyssChallenge"] = PB_t_AbyssChallenge;