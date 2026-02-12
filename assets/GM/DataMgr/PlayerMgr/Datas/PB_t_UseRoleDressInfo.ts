
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_UseRoleDressInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly head?: number = 0;   //// 头像
    readonly headFrame?: number = 0;   //// 头像框
    readonly chatFrame?: number = 0;   //// 聊天框
    readonly title?: number = 0;   //// 称号id

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_UseRoleDressInfo"] = PB_t_UseRoleDressInfo;