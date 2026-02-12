import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_GemInfo } from "./PB_t_GemInfo"

class PB_t_GemInfo_Map extends PB_BaseMap<PB_t_GemInfo_Map> {
    protected readonly elementType: any = PB_t_GemInfo;
}

window["PBClassMap"]["PB_t_GemInfo_Map"] = PB_t_GemInfo_Map;