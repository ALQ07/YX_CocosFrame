
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_NextPosition extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly resNum?: number = 0;   //// 如果位置为商店 则记录已经刷新次数; 如果是 3选1 则记录可选次数;
    readonly encounterContent?: { [k: number]: number } = null;   //// 遭遇内容 key:序号 value:怪物ID   key:序号 value:药剂胶囊ID  key:商品ID value:1可购买 0不可购买
    readonly eventId?: number = 0;   //// 事件id
    readonly optionId?: number = 0;   //// 选项id

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_NextPosition"] = PB_t_NextPosition;