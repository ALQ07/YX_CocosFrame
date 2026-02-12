import { PB_t_optionInfo } from "./PB_t_optionInfo";
import { PB_t_ultraInfo } from "./PB_t_ultraInfo";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_UltraWeapon extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly ultraInfo?: PB_BaseMap<PB_t_ultraInfo> = null;   //// 超武数据
    readonly option?: { [k: number]: number } = null;   //// key:0当前使用套数 10*套+1*位置 value:超武id

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_UltraWeapon"] = PB_t_UltraWeapon;