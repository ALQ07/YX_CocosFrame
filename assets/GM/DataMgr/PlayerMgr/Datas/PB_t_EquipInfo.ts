import { PB_t_ArrayAttr } from "./PB_t_ArrayAttr";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";


export class PB_t_EquipInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly equipId?: number = 0;   //// 装备联合id
    readonly initCsvId?: number = 0;   //// 装备初始CsvId
    readonly equipCsvId?: number = 0;   //// 装备当前CsvId
    readonly refine?: PB_BaseMap<PB_t_ArrayAttr> = null;   //// 装备附加属性
    readonly isUp?: number = 0;   //// 装备是否穿戴中 		// 0否 1是

    //property end
    //不要删除上面一行注释

    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }

    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_EquipInfo"] = PB_t_EquipInfo;