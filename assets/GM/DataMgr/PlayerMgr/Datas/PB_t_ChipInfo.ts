import { PB_t_ArrayAttr } from "./PB_t_ArrayAttr";

import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";


export class PB_t_ChipInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly uniteId?: number = 0;   //// 芯片联合id
    readonly csvId?: number = 0;   //// 芯片CsvId
    readonly lv?: number = 0;   //// 芯片等级
    readonly exp?: number = 0;   //// 芯片当前经验值
    readonly basicsAttr?: { [k: number]: number } = null;   //// 芯片基础属性
    readonly extraAttr?: PB_BaseMap<PB_t_ArrayAttr> = null;   //// 芯片附加属性
    readonly lock?: number = 0;   //// 芯片是否上锁 		  // 0否 1是
    readonly isUp?: number = 0;   //// 芯片是否穿戴中 		// 0否 1是

    //property end
    //不要删除上面一行注释

    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }

    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_ChipInfo"] = PB_t_ChipInfo;