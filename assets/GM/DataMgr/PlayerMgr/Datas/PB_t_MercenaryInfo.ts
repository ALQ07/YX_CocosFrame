
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_MercenaryInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly uniteId?: number = 0;   //// 联合id
    readonly lv?: number = 0;   //// 等级
    readonly Rank?: number = 0;   //// 品级
    readonly IsOn?: number = 0;   //// O为未上阵 1为左 2为右

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_MercenaryInfo"] = PB_t_MercenaryInfo;