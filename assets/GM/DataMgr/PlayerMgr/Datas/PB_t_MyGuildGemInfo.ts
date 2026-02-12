
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_MyGuildGemInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly bargain?: number = 0;   //// 玩家议价数量 默认是0
    readonly isBuyGem?: number = 0;   //// 是否购买了珍宝

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_MyGuildGemInfo"] = PB_t_MyGuildGemInfo;