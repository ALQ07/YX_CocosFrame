
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_RankPlayerInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly uid?: number = 0;   //// uid
    readonly name?: string = "";   //// 名字
    readonly icon?: string = "";   //// 头像
    readonly title?: number = 0;   //// 称号
    readonly value?: number = 0;   //// 排行值
    readonly rank?: number = 0;   //// 排名
    readonly lv?: number = 0;   //// 等级
    readonly power?: number = 0;   //// 战力
    readonly roleSkin?: number = 0;   //// 人物皮肤
    readonly gunSkin?: number = 0;   //// 枪械皮肤
    readonly petSkin?: number = 0;   //// 宠物皮肤
    readonly duration?: number = 0;   //// 耗时

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_RankPlayerInfo"] = PB_t_RankPlayerInfo;