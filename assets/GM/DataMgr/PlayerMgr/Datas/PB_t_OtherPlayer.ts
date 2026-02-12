import { PB_t_OtherSystemInfo } from "./PB_t_OtherSystemInfo";
import { PB_t_OtherGuildInfo } from "./PB_t_OtherGuildInfo";
import { PB_t_EquipSystem } from "./PB_t_EquipSystem";
import { PB_t_OtherPlayerInfo } from "./PB_t_OtherPlayerInfo";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_OtherPlayer extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly uid?: number = 0;   //// uid
    readonly playerInfo?: PB_t_OtherPlayerInfo = null;   //// 基本信息
    readonly titleID?: number = 0;   //// 玩家称号
    readonly equipInfo?: PB_t_EquipSystem = null;   //// 装备列表
    readonly guildInfo?: PB_t_OtherGuildInfo = null;   //// 俱乐部信息
    readonly systemInfo?: PB_t_OtherSystemInfo = null;   //// 系统信息

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_OtherPlayer"] = PB_t_OtherPlayer;