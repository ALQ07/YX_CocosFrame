import { PB_t_PlayerInfo } from "./PB_t_PlayerInfo";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_GuildBase extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly guildId?: number = 0;   //// 公会id
    readonly icon?: number = 0;   //// 头像
    readonly lv?: number = 0;   //// 等级 获取那一刻等级，不会同步, 仅用于界面临时显示
    readonly memberNum?: number = 0;   //// 公会成员数量， 仅工会列表的时候存在 自己工会数量通过memberList以及推送计算
    readonly canRandJoin?: number = 0;   //// 是否能随机加入 直接加入
    readonly minTitleId?: number = 0;   //// 最小称号id
    readonly flag?: number = 0;   //// 联盟旗帜
    readonly power?: number = 0;   //// 联盟总战力
    readonly nowExp?: number = 0;   //// 联盟当前经验
    readonly PKTime?: number = 0;   //// 联盟对决报名剩余时间
    readonly lastWeekActivation?: number = 0;   //// 联盟上周总活跃度
    readonly weekActivation?: number = 0;   //// 近七日联盟总活跃度
    readonly isPowerRank?: number = 0;   //// 是否需要按战斗力排序 0为false 1为true
    readonly assistantNum?: number = 0;   //// 副盟主数量
    readonly eliteNum?: number = 0;   //// 精英数量
    readonly todayJoinNum?: number = 0;   //// 今日入盟数量
    readonly todayActivation?: number = 0;   //// 今日活跃度
    readonly rank?: number = 0;   //// 联盟排名

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_GuildBase"] = PB_t_GuildBase;