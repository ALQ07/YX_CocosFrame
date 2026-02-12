import { PB_t_WallSuitInfo } from "./PB_t_WallSuitInfo";
import { PB_t_Int32Message } from "./PB_t_Int32Message";
import { PB_t_WallSkinInfo } from "./PB_t_WallSkinInfo";
import { PB_t_WallInfo } from "./PB_t_WallInfo";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_WallSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly wallInfo?: PB_t_WallInfo = null;   //// 防线信息
    readonly wallSkinMap?: PB_BaseMap<PB_t_WallSkinInfo> = null;   //// 拥有的皮肤
    readonly wallEffectMap?: PB_BaseMap<PB_t_WallSuitInfo> = null;   //// 装备的城墙技能

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_WallSystem"] = PB_t_WallSystem;