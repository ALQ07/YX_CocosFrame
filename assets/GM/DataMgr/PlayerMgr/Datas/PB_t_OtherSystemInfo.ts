
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_OtherSystemInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly logout?: number = 0;   //// 离线时间
    readonly serverName?: string = "";   //// 服务器名
    readonly zoneId?: number = 0;   //// 服务器id

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_OtherSystemInfo"] = PB_t_OtherSystemInfo;