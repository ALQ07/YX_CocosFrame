import { PB_t_Int32Message } from "./PB_t_Int32Message";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_GuildTask extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly guildTaskMap?: PB_BaseMap<PB_t_Int32Message> = null;   //// 公会任务 key为任务类型，value为玩家进度
    readonly guileReceiveMap?: PB_BaseMap<PB_t_Int32Message> = null;   //// key 任务id，value状态 0-没完成 1-完成未领取 2-已领取
    readonly adSkipTimes?: number = 0;   //// 广告跳过次数

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_GuildTask"] = PB_t_GuildTask;