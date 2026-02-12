
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_CheckPointInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly id?: number = 0;   //
    readonly progress?: number = 0;   //// 通关进度 剩余血量
    readonly deadSoldiers?: number = 0;   //// 已死亡士兵数
    readonly reward?: number = 0;   //// 奖励领取情况：=0 未领取；=1 领取第一个；=2领取了2个；=3领取了全部
    readonly time?: number = 0;   ////
    readonly count?: number = 0;   //// 累计挑战次数
    readonly failCount?: number = 0;   //// 累计失败次数

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_CheckPointInfo"] = PB_t_CheckPointInfo;