
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_redEnvelope extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly typeId?: number = 0;   //// 红包类型
    readonly endTime?: number = 0;   //// 结束时间

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_redEnvelope"] = PB_t_redEnvelope;