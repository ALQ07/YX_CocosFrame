import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_TrendsInfo } from "./PB_t_TrendsInfo"

class PB_t_TrendsInfo_Map extends PB_BaseMap<PB_t_TrendsInfo_Map> {
    protected readonly elementType: any = PB_t_TrendsInfo;
}

window["PBClassMap"]["PB_t_TrendsInfo_Map"] = PB_t_TrendsInfo_Map;