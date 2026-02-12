import { PB_t_FriendNormal } from "./PB_t_FriendNormal";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_partnerPush extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly stageId?: number = 0;   //
    readonly partner?: PB_t_FriendNormal = null;   //// 邀请人id
    readonly isOk?: number = 0;   //// 是否同意
    readonly time?: number = 0;   //// 次数
    readonly additionalGoldTimes?: number = 0;   //// 组队获得额外金币次数

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_partnerPush"] = PB_t_partnerPush;