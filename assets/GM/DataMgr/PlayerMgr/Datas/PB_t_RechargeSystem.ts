
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_RechargeSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly recharge?: { [k: number]: number } = null;   //// key:档位 value:是否首购 0否 1是

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_RechargeSystem"] = PB_t_RechargeSystem;