import { PB_t_HarmInfo } from "./PB_t_HarmInfo";
import { PB_t_CrisisInfo } from "./PB_t_CrisisInfo";
import { PB_t_CrisisRank } from "./PB_t_CrisisRank";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_TerminalCrisisSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly rank?: PB_t_CrisisRank = null;   //
    readonly crisisInfo?: PB_t_CrisisInfo = null;   //
    readonly bossList?: { [k: number]: number } = null;   //
    readonly harmInfo?: PB_BaseMap<PB_t_HarmInfo> = null;   //

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_TerminalCrisisSystem"] = PB_t_TerminalCrisisSystem;