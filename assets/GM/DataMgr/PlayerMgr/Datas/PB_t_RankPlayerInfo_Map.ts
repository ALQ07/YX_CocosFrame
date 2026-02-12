import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_RankPlayerInfo } from "./PB_t_RankPlayerInfo"

class PB_t_RankPlayerInfo_Map extends PB_BaseMap<PB_t_RankPlayerInfo_Map> {
    protected readonly elementType: any = PB_t_RankPlayerInfo;
}

window["PBClassMap"]["PB_t_RankPlayerInfo_Map"] = PB_t_RankPlayerInfo_Map;