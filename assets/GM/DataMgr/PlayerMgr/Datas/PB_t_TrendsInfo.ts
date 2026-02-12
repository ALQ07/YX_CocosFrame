
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_TrendsInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly names?: string[] = [];   //
    readonly guildEventId?: number = 0;   //// 事件类型
    readonly eventTime?: number = 0;   //// 事件发生的时间

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_TrendsInfo"] = PB_t_TrendsInfo;