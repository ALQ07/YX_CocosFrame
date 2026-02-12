import { PB_t_Int32Message } from "./PB_t_Int32Message";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_BattlePassInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly lv?: number = 0;   //// 通行证等级
    readonly exp?: number = 0;   //// 通行证经验
    readonly isPay?: number = 0;   //// 支付状态 0:未支付；1已购买星级通行证；2已购买至尊通行证；3已购买全部通行证
    readonly base?: PB_BaseMap<PB_t_Int32Message> = null;   //// 基础奖励领取进度 key:level
    readonly super?: PB_BaseMap<PB_t_Int32Message> = null;   //// 超级奖励领取进度
    readonly ultra?: PB_BaseMap<PB_t_Int32Message> = null;   //// 至尊奖励领取进度

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_BattlePassInfo"] = PB_t_BattlePassInfo;