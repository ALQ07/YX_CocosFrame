
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_GuildBaseString extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly name?: string = "";   //// 联盟名字
    readonly notice?: string = "";   //// 公告
    readonly declaration?: string = "";   //// 宣言 仅工会列表是存在
    readonly weChatID?: string = "";   //// 微信号
    readonly leaderName?: string = "";   //// 盟主名称

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_GuildBaseString"] = PB_t_GuildBaseString;