import { PB_t_ChatShareInfo } from "./PB_t_ChatShareInfo";
import { PB_t_PlayerBaseInfo } from "./PB_t_PlayerBaseInfo";
import { PB_t_ChatClub } from "./PB_t_ChatClub";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";


export class PB_t_Chat extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly id?: number = 0;   //
    readonly time?: number = 0;   //// 发送时间
    readonly content?: string = "";   //// 信息
    readonly checkKind?: number = 0;   //// 类型
    readonly playerBaseInfo?: PB_t_PlayerBaseInfo = null;   //// 玩家信息
    readonly club?: PB_t_ChatClub = null;   //// 公会信息
    readonly chatShareInfo?: PB_t_ChatShareInfo = null;   //// 分享的信息

    //property end
    //不要删除上面一行注释

    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }

    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_Chat"] = PB_t_Chat;