import { PB_t_AchievementsInfo } from "./PB_t_AchievementsInfo";
import { PB_t_TasksInfo } from "./PB_t_TasksInfo";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_TaskSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly dailyActiveProgress?: number = 0;   //// 日活跃进度
    readonly weeklyActiveProgress?: number = 0;   //// 周活跃进度
    readonly rewardDayProgress?: number = 0;   //// 日领取进度
    readonly rewardWeekProgress?: number = 0;   //// 周领取进度
    readonly taskInfoMap?: PB_BaseMap<PB_t_TasksInfo> = null;   //// 任务模块信息 <key:任务id, value:任务信息>
    readonly achievementsInfoMap?: PB_BaseMap<PB_t_TasksInfo> = null;   //// 成就模块信息 <key:成就id, value:成就信息>
    readonly mainTaskInfo?: PB_t_TasksInfo = null;   //// 主线任务信息
    readonly starterTask?: PB_t_TasksInfo = null;   //// 新手任务

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_TaskSystem"] = PB_t_TaskSystem;