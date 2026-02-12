import { PB_t_GuildTask } from "./PB_t_GuildTask";
import { PB_t_Int32Message } from "./PB_t_Int32Message";
import { PB_t_GuildBossInfo } from "./PB_t_GuildBossInfo";
import { PB_t_GuildPlayerInfo } from "./PB_t_GuildPlayerInfo";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_GuildPlayerSelfInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly guildPlayerInfo?: PB_t_GuildPlayerInfo = null;   //// 玩家基础信息
    readonly myGuildBossInfo?: PB_t_GuildBossInfo = null;   //// boss挑战
    readonly rewardsMap?: PB_BaseMap<PB_t_Int32Message> = null;   //// 公会挑战奖励 已经领取的奖励
    readonly guildTask?: PB_t_GuildTask = null;   //// 公会任务

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_GuildPlayerSelfInfo"] = PB_t_GuildPlayerSelfInfo;