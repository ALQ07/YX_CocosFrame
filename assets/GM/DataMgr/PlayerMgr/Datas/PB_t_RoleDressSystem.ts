import { PB_t_RoleDress } from "./PB_t_RoleDress";
import { PB_t_UseRoleDressInfo } from "./PB_t_UseRoleDressInfo";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_RoleDressSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly nowUseRoleDress?: PB_t_UseRoleDressInfo = null;   //// 当前使用的装扮
    readonly headMap?: PB_BaseMap<PB_t_RoleDress> = null;   //// 头像
    readonly headFrameMap?: PB_BaseMap<PB_t_RoleDress> = null;   //// 头像框
    readonly chatFrameMap?: PB_BaseMap<PB_t_RoleDress> = null;   //// 聊天框
    readonly titleMap?: PB_BaseMap<PB_t_RoleDress> = null;   //// 拥有的称号

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_RoleDressSystem"] = PB_t_RoleDressSystem;