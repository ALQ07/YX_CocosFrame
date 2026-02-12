import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_GemMap } from "./PB_t_GemMap"

class PB_t_GemMap_Map extends PB_BaseMap<PB_t_GemMap_Map> {
    protected readonly elementType: any = PB_t_GemMap;
}

window["PBClassMap"]["PB_t_GemMap_Map"] = PB_t_GemMap_Map;