import { PB_t_BFInfo } from "./PB_t_BFInfo";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_BattleFieldSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly bfInfo?: PB_t_BFInfo = null;   //
    readonly lineup?: { [k: number]: number } = null;   //// 战场阵容
    readonly blameHave?: { [k: number]: number } = null;   //// 已经解锁的怪物

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_BattleFieldSystem"] = PB_t_BattleFieldSystem;