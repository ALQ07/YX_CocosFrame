import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_CheckPointInfo } from "./PB_t_CheckPointInfo"

class PB_t_CheckPointInfo_Map extends PB_BaseMap<PB_t_CheckPointInfo_Map> {
    protected readonly elementType: any = PB_t_CheckPointInfo;
}

window["PBClassMap"]["PB_t_CheckPointInfo_Map"] = PB_t_CheckPointInfo_Map;