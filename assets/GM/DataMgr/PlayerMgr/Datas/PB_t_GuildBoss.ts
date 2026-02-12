
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_GuildBoss extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly bossID?: number = 0;   //// BossID
    readonly damageAddTimes?: number = 0;   //// 攻击加成次数
    readonly addCountDown?: number = 0;   //// 加成倒计时 时间戳
    readonly totalDamage?: number = 0;   //// 总伤害

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_GuildBoss"] = PB_t_GuildBoss;