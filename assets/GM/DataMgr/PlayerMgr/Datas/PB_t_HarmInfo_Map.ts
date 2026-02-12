import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_HarmInfo } from "./PB_t_HarmInfo"

class PB_t_HarmInfo_Map extends PB_BaseMap<PB_t_HarmInfo_Map> {
    protected readonly elementType: any = PB_t_HarmInfo;
}

window["PBClassMap"]["PB_t_HarmInfo_Map"] = PB_t_HarmInfo_Map;