import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_BattlePassInfo } from "./PB_t_BattlePassInfo"

class PB_t_BattlePassInfo_Map extends PB_BaseMap<PB_t_BattlePassInfo_Map> {
    protected readonly elementType: any = PB_t_BattlePassInfo;
}

window["PBClassMap"]["PB_t_BattlePassInfo_Map"] = PB_t_BattlePassInfo_Map;