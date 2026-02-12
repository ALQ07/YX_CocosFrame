import { PB_t_SevenDInfo } from "./PB_t_SevenDInfo";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_SevenDaysSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly nowDay?: number = 0;   //// 当前天数
    readonly schedule?: number = 0;   //// 总进度
    readonly acquire?: number = 0;   //// 领取总进度
    readonly content?: PB_BaseMap<PB_t_SevenDInfo> = null;   //// 内容  key:任务id value

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_SevenDaysSystem"] = PB_t_SevenDaysSystem;