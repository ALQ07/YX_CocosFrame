
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_GuildGemInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly goodsID?: number = 0;   //// 当前商品ID
    readonly nowPrice?: number = 0;   //// 当前价格
    readonly gemEndTime?: number = 0;   //// 本轮珍宝阁结束时间
    readonly hagglingMap?: { [k: number]: number } = null;   //// 议价列表 key:商品id value:砍价金额

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_GuildGemInfo"] = PB_t_GuildGemInfo;