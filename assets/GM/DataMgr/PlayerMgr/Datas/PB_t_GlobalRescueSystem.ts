import { PB_t_TasksInfo } from "./PB_t_TasksInfo";
import { PB_t_RescuePlan } from "./PB_t_RescuePlan";
import { PB_t_RescueRank } from "./PB_t_RescueRank";
import { PB_t_Ticket } from "./PB_t_Ticket";
import { PB_t_RescueInfo } from "./PB_t_RescueInfo";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_GlobalRescueSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly rescueInfo?: PB_t_RescueInfo = null;   //// 成就
    readonly ticket?: PB_t_Ticket = null;   //// 票
    readonly rank?: PB_t_RescueRank = null;   //// 排行榜
    readonly planInfo?: PB_t_RescuePlan = null;   //// 方案
    readonly environment?: { [k: number]: number } = null;   //// 环境
    readonly taskInfo?: PB_BaseMap<PB_t_TasksInfo> = null;   //// 任务

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_GlobalRescueSystem"] = PB_t_GlobalRescueSystem;