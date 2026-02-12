
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";


export class PB_t_GiftNum extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly giftNum?: number = 0;   //// 当日赠送体力次数
    readonly harvestNum?: number = 0;   //// 当日领取体力次数
    readonly giftList?: { [k: number]: number } = null;   //// 当日赠送体力对象列表

    //property end
    //不要删除上面一行注释

    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }

    onDataChange(key: string, info: IDataChange) {
    }

    overMax(): boolean {
        return this.giftNum >= 10;
    }

    residueNum(): number {
        return 10 - this.giftNum;
    }
}




window["PBClassMap"]["PB_t_GiftNum"] = PB_t_GiftNum;