
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_MyGuildBaseInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly loginTime?: number = 0;   //// 玩家登录时间
    readonly nowContribution?: number = 0;   //// 玩家今天贡献值
    readonly maxContribution?: number = 0;   //// 玩家历史贡献值
    readonly onLine?: number = 0;   //// 玩家在线状态 0:离线 1:在线
    readonly pos?: number = 0;   //// 公会中的职位 没有加入公会 这里是0  1：盟主  2：副盟主  3：精英玩家  4：普通玩家
    readonly requestHelp?: number = 0;   //// 是否可以请求协助 0:未求助 1:已求助
    readonly nowHelp?: number = 0;   //// 玩家今天协助次数(帮助他人)
    readonly activeRV?: number = 0;   //// 活跃度领取进度 已领取的最大进度
    readonly frontExitGuildTime?: number = 0;   //// 上次退出公会时间
    readonly joinTime?: number = 0;   //// 加入公会的时间
    readonly DonateTimes?: number = 0;   //// 今日捐献次数
    readonly ExchangeTimes?: number = 0;   //// 今日集市发布次数
    readonly DonateAdTimes?: number = 0;   //// 今日捐献广告次数
    readonly HonorBattlefieldTimes?: number = 0;   //// 今日荣耀战场次数

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_MyGuildBaseInfo"] = PB_t_MyGuildBaseInfo;