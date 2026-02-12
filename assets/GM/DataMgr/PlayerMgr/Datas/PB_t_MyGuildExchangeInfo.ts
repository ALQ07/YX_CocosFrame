import { PB_t_GuildExchangeItem } from "./PB_t_GuildExchangeItem";
import { PB_t_Int32Message } from "./PB_t_Int32Message";
import { PB_t_GuildExchangeInfo } from "./PB_t_GuildExchangeInfo";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_MyGuildExchangeInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly wantItemMap?: PB_BaseMap<PB_t_GuildExchangeItem> = null;   //// 想要的物品 key:物品id value:数量
    readonly offerItemMap?: PB_BaseMap<PB_t_GuildExchangeItem> = null;   //// 交换的物品 key:物品id value:数量

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_MyGuildExchangeInfo"] = PB_t_MyGuildExchangeInfo;