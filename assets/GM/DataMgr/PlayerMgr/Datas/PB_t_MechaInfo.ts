
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_MechaInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly mechaId?: number = 0;   //// 机甲id
    readonly lv?: number = 0;   //// 等级
    readonly quality?: number = 0;   //// 品级
    readonly star?: number = 0;   //// 星级
    readonly kill?: { [k: number]: number } = null;   //// 技能 key技能 value等级
    readonly chip?: { [k: number]: number } = null;   //// 芯片 key芯片槽位 value芯片id
    readonly isOn?: number = 0;   //// O为未上阵 1 2 3 位

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_MechaInfo"] = PB_t_MechaInfo;