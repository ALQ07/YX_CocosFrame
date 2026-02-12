
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_Chest extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly normalFree?: number = 0;   //// 普通免费 0无 1有
    readonly normalTotal?: number = 0;   //// 普通累计
    readonly brightFree?: number = 0;   //// 璀璨免费 0无 1有
    readonly brightTotal?: number = 0;   //// 璀璨累计

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_Chest"] = PB_t_Chest;