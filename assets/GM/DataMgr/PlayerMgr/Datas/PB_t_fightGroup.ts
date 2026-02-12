import { PB_t_partnerPush } from "./PB_t_partnerPush";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_fightGroup extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly fightState?: number = 0;   //// 当前战斗状态 =0 未组队；=1已组队；=2战斗中
    readonly partnerInfo?: PB_t_partnerPush = null;   //

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_fightGroup"] = PB_t_fightGroup;