
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_HealthStatus extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly currentHp?: number = 0;   //// 当前血量值
    readonly maxHp?: number = 0;   //// 血量上限
    readonly defenseCount?: number = 0;   //// 剩余防御次数

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_HealthStatus"] = PB_t_HealthStatus;