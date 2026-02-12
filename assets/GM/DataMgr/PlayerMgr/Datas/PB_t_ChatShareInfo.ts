
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_ChatShareInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly power?: number = 0;   //// 战斗力
    readonly roleSkinId?: number = 0;   //// 角色皮肤

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_ChatShareInfo"] = PB_t_ChatShareInfo;