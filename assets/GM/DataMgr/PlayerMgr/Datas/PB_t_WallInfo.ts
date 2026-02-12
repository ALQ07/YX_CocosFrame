
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_WallInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly skinId?: number = 0;   //// 当前用的皮肤id 没有皮肤这里是0
    readonly lv?: number = 0;   //// 等级
    readonly Suit?: number = 0;   //// 当前使用套装
    readonly skillMap?: { [k: number]: number } = null;   //// 自身技能等级

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_WallInfo"] = PB_t_WallInfo;