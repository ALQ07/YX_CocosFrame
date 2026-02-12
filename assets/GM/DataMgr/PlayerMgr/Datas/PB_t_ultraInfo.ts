
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_ultraInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly lv?: number = 0;   //
    readonly star?: number = 0;   //
    readonly activate?: number = 0;   //// 是否激活 0否1是

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_ultraInfo"] = PB_t_ultraInfo;