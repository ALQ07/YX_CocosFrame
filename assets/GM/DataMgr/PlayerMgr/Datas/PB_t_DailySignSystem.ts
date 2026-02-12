
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_DailySignSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly SignDay?: number = 0;   //// 签到天数
    readonly AwardDay?: number = 0;   //// 已领取奖励的签到天数
    readonly State?: number = 0;   //// 今日签到状态 0 未签到 1 已签到

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_DailySignSystem"] = PB_t_DailySignSystem;