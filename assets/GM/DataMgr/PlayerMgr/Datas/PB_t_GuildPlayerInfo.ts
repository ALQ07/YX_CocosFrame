import { PB_t_MyGuildExchangeInfo } from "./PB_t_MyGuildExchangeInfo";
import { PB_t_MyGuildGemInfo } from "./PB_t_MyGuildGemInfo";
import { PB_t_Int32Message } from "./PB_t_Int32Message";
import { PB_t_MyGuildBaseInfo } from "./PB_t_MyGuildBaseInfo";
import { PB_t_PlayerBaseInfo } from "./PB_t_PlayerBaseInfo";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_GuildPlayerInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly playerBaseInfo?: PB_t_PlayerBaseInfo = null;   //// 玩家基础信息
    readonly myGuildBaseInfo?: PB_t_MyGuildBaseInfo = null;   //// 我的公会信息
    readonly myHelpMp?: PB_BaseMap<PB_t_Int32Message> = null;   //// 我帮助了这些条  key:协助的唯一id
    readonly myGuildGemInfo?: PB_t_MyGuildGemInfo = null;   //// 我的珍宝阁信息
    readonly myGuildExchangeInfo?: PB_t_MyGuildExchangeInfo = null;   //// 个人交换记录 (用于登录时弹框显示）

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_GuildPlayerInfo"] = PB_t_GuildPlayerInfo;