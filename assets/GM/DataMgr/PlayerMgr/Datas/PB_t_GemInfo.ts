
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";


export class PB_t_GemInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly uniteId?: number = 0;   //// 联合id
    readonly gemId?: number = 0;   //// 宝石id (关联宝石表)
    readonly qualityId?: number = 0;   //// 品质id (关联item表)
    readonly position?: number = 0;   //// 部位
    readonly num?: number = 0;   //// 数量
    readonly lock?: number = 0;   //// 是否上锁 		// 0否 1是
    readonly ifUp?: number = 0;   //// 是否装备 		// 0否 1是
    readonly ifNew?: number = 0;   //// 是否新获 		// 0否 1是

    //property end
    //不要删除上面一行注释

    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }

    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_GemInfo"] = PB_t_GemInfo;