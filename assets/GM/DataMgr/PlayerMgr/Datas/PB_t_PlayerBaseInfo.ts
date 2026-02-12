
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";


export class PB_t_PlayerBaseInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly uid?: number = 0;   //// uid
    readonly lv?: number = 0;   //// lv
    readonly power?: number = 0;   //// 战斗力
    readonly name?: string = "";   //// 姓名
    readonly icon?: string = "";   //// 头像
    readonly titleId?: number = 0;   //// 称号
    readonly isRobot?: number = 0;   //// 是否是机器人
    readonly petId?: number = 0;   //// 灵兽id
    readonly headBox?: number = 0;   //// 头像框
    readonly sex?: number = 0;   //// 性别 0女 1男
    readonly zoneId?: number = 0;   //// 服务器ID

    //property end
    //不要删除上面一行注释

    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }

    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_PlayerBaseInfo"] = PB_t_PlayerBaseInfo;