import { PB_t_CheckPointInfo } from "./PB_t_CheckPointInfo";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_CheckPoint extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly ordinary?: PB_BaseMap<PB_t_CheckPointInfo> = null;   //// 普通关卡 key=关卡id，value通关进度
    readonly elite?: PB_BaseMap<PB_t_CheckPointInfo> = null;   //// 精英关卡 key=关卡id，value通关进度
    readonly nowLv?: number = 0;   //
    readonly isOnlyFire?: number = 0;   //// 薪火之证标识

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_CheckPoint"] = PB_t_CheckPoint;