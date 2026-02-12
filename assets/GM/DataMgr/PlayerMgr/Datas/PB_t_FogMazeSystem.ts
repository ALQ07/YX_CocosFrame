import { PB_t_SnacksStatus } from "./PB_t_SnacksStatus";
import { PB_t_HealthStatus } from "./PB_t_HealthStatus";
import { PB_t_NextPosition } from "./PB_t_NextPosition";
import { PB_t_FogMazeInfo } from "./PB_t_FogMazeInfo";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_FogMazeSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly fogMazeInfo?: PB_t_FogMazeInfo = null;   //
    readonly nextPositions?: PB_BaseMap<PB_t_NextPosition> = null;   //// 可到达的下个位置集合
    readonly availableSkills?: number[] = [];   //// 可用技能列表
    readonly collectedCapsules?: number[] = [];   //// 已收集的胶囊
    readonly medicineInventory?: number[] = [];   //// 药剂库存
    readonly healthStatus?: PB_t_HealthStatus = null;   //// 玩家健康状态
    readonly snacksStatus?: PB_BaseMap<PB_t_SnacksStatus> = null;   //

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_FogMazeSystem"] = PB_t_FogMazeSystem;