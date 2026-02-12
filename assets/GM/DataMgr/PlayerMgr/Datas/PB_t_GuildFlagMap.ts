import { PB_t_Int64Message } from "./PB_t_Int64Message";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_GuildFlagMap extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly guildFlagMap?: PB_BaseMap<PB_t_Int64Message> = null;   //// 已拥有的旗帜 key:旗帜id

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_GuildFlagMap"] = PB_t_GuildFlagMap;