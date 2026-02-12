
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_RedPointInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly eatery?: number = 0;   //// 有多少可以领取的
    readonly EateryTime?: number = 0;   //// 最后的刷新时间
    readonly rankRed?: number = 0;   //// 排行榜红点

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_RedPointInfo"] = PB_t_RedPointInfo;