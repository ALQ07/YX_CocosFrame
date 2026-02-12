
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_BFInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly rank?: number = 0;   //// 排名
    readonly challengeTimes?: number = 0;   //// 基础挑战次数
    readonly buyTimes?: number = 0;   //// 常规每日购买次数限制
    readonly hangUpTime?: number = 0;   //// 挂机开始时间
    readonly cumulative?: number = 0;   //// 累计挑战次数
    readonly restLine?: number = 0;   //// 阵容替换次数

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_BFInfo"] = PB_t_BFInfo;