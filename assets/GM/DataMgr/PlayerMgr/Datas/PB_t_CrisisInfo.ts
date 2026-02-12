
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_CrisisInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly tdFre?: number = 0;   //// danger_free 伤害免费次数
    readonly maxHarm?: number = 0;   //// 本周最大伤害
    readonly buyTimes?: number = 0;   //// 当日购买次数

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_CrisisInfo"] = PB_t_CrisisInfo;