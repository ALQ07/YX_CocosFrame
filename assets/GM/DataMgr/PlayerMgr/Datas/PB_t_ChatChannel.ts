import { PB_t_BlockList } from "./PB_t_BlockList";
import { PB_t_PrivateChat } from "./PB_t_PrivateChat";
import { PB_t_ChatMap } from "./PB_t_ChatMap";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_ChatChannel extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly chatMap?: PB_BaseMap<PB_t_ChatMap> = null;   //// key:频道id, value:聊天信息
    readonly blockList?: PB_t_BlockList = null;   //// 屏蔽列表
    readonly privateChatMap?: PB_BaseMap<PB_t_PrivateChat> = null;   //// 私聊信息

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_ChatChannel"] = PB_t_ChatChannel;