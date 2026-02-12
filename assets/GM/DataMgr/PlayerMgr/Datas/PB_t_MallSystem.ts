import { PB_t_MallInfo } from "./PB_t_MallInfo";
import { PB_t_Chest } from "./PB_t_Chest";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_MallSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly chest?: PB_t_Chest = null;   //// 宝箱
    readonly checkpoint?: { [k: number]: number } = null;   //// key:关卡 value:是否已购 0否 1是
    readonly mallInfo?: PB_BaseMap<PB_t_MallInfo> = null;   //// 商城

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_MallSystem"] = PB_t_MallSystem;