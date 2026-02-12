
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_TasksInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly id?: number = 0;   //// 任务Id
    readonly state?: number = 0;   //// 任务情况 0是未完成 1是可领取 2是已领取
    readonly value?: number = 0;   //// 完成次数

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_TasksInfo"] = PB_t_TasksInfo;