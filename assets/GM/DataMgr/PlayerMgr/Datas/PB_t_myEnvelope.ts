import { PB_t_redEnvelope } from "./PB_t_redEnvelope";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_myEnvelope extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly myEnvelope?: PB_BaseMap<PB_t_redEnvelope> = null;   //// 自己可以发的
    readonly EnvelopeList?: PB_BaseMap<PB_t_redEnvelope> = null;   //// 能领取的

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_myEnvelope"] = PB_t_myEnvelope;