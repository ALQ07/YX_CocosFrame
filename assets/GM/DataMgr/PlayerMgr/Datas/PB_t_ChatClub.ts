
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_ChatClub extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly guildID?: number = 0;   //// 工会ID
    readonly guildName?: string = "";   //// 公会名称
    readonly guildContent?: string = "";   //// 公会内容
    readonly guildLevel?: number = 0;   //// 公会等级
    readonly memberNum?: number = 0;   //// 当前人数
    readonly maxMemberNum?: number = 0;   //// 最大人数

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_ChatClub"] = PB_t_ChatClub;