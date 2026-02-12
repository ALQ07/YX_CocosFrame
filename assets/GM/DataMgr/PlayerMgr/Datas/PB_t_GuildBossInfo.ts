
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_GuildBossInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly challengeTimes?: number = 0;   //// 剩余挑战次数
    readonly addTimes?: number = 0;   //// 剩余加成次数
    readonly damage?: number = 0;   //// 造成伤害
    readonly individualReward?: number = 0;   //// 个人奖励领取
    readonly totalReward?: number = 0;   //// 总伤害奖励领取
    readonly historyDamage?: number = 0;   //// 历史最高伤害

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_GuildBossInfo"] = PB_t_GuildBossInfo;