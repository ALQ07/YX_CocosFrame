
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_RescueInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly achLv?: number = 0;   //// 成就等级
    readonly points?: number = 0;   //// 总成就点数
    readonly later?: number = 0;   //// 已经领取成就等级

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_RescueInfo"] = PB_t_RescueInfo;