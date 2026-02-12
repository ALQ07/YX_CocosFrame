
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_CharacterSkin extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly dressId?: number = 0;   //// 皮肤穿戴id
    readonly skillId?: number = 0;   //// 技能是哪一套
    readonly skin?: { [k: number]: number } = null;   //// key = skinId, value=skinLv
    readonly skill?: { [k: number]: number } = null;   //// key=pos,value=skillId

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_CharacterSkin"] = PB_t_CharacterSkin;