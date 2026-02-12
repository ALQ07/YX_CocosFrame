
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_RoleDress extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly duration?: number = 0;   //// 持续时间 等于-1时 表示永久使用
    readonly useTime?: number = 0;   //// 使用时间

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_RoleDress"] = PB_t_RoleDress;