
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_FogMazeInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly currentFloor?: number = 0;   //// 当前所在层数
    readonly currentPosition?: number = 0;   //// 玩家当前位置
    readonly selectedPosition?: number = 0;   //// 玩家选择的目标位置
    readonly resetNum?: number = 0;   //// 重置次数
    readonly claimed?: number = 0;   //// 奖励
    readonly points?: number = 0;   //// 积分
    readonly maxPoints?: number = 0;   //// 最大积分
    readonly coin?: number = 0;   //// 迷宫币

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_FogMazeInfo"] = PB_t_FogMazeInfo;