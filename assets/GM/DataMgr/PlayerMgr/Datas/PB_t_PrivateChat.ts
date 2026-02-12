import { PB_t_PlayerBaseInfo } from "./PB_t_PlayerBaseInfo";
import { PB_t_Chat } from "./PB_t_Chat";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_PrivateChat extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly targetUid?: number = 0;   //// 私聊目标uid
    readonly chatMap?: PB_BaseMap<PB_t_Chat> = null;   //// 聊天信息
    readonly playerBaseInfo?: PB_t_PlayerBaseInfo = null;   //// 玩家信息
    readonly isNew?: number = 0;   //// 是否有新消息（红点显示）

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_PrivateChat"] = PB_t_PrivateChat;