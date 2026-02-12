
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_ServerInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly openingTime?: number = 0;   //// 开服时间
    readonly syncTime?: number = 0;   //// 服务器时间戳
    readonly lastLoginTime?: number = 0;   //// 上次登录时间戳
    readonly uuidSegment?: number = 0;   //// 服务器分配的全局唯一id区间，当本地创造物品时，则物品id = ++uuidSegment;

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_ServerInfo"] = PB_t_ServerInfo;