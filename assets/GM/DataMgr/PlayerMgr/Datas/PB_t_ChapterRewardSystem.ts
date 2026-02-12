import { PB_t_Int32Message } from "./PB_t_Int32Message";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_ChapterRewardSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly chapterRewardMap?: PB_BaseMap<PB_t_Int32Message> = null;   //// 章节奖励领取进度 key:章节id value:0未领取 1已领取
    readonly starRewardMap?: PB_BaseMap<PB_t_Int32Message> = null;   //// 星级奖励领取进度 key:星级奖励id
    readonly nowChapter?: PB_t_Int32Message = null;   //// 当前章节
    readonly nowStarMap?: PB_BaseMap<PB_t_Int32Message> = null;   //// 章节收集星级
    readonly LastOpenChapter?: PB_t_Int32Message = null;   //// 上次开启章节
    readonly specialRewardMap?: PB_BaseMap<PB_t_Int32Message> = null;   //// 特殊奖励领取进度 key:关卡ID value:0未领取 1已领取
    readonly specialPassMap?: PB_BaseMap<PB_t_Int32Message> = null;   //// 特殊奖励关卡通关次数 key:关卡ID value:次数

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_ChapterRewardSystem"] = PB_t_ChapterRewardSystem;