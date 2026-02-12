
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_GuildRankInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly rank?: number = 0;   //// 排名
    readonly lv?: number = 0;   //// 等级
    readonly exp?: number = 0;   //// 公会经验
    readonly flag?: number = 0;   //// 旗帜
    readonly guildId?: number = 0;   //// 公会id
    readonly leaderName?: string = "";   //// 首领名称
    readonly totalPower?: number = 0;   //// 总战斗力
    readonly name?: string = "";   //// 公会名称
    readonly icon?: number = 0;   //// 头像
    readonly memberNum?: number = 0;   //// 成员数量
    readonly isApply?: number = 0;   //// 是否在申请列表
    readonly mainLv?: number = 0;   //// 公会主等级

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_GuildRankInfo"] = PB_t_GuildRankInfo;