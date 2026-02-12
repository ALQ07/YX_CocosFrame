import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_ultraInfo } from "./PB_t_ultraInfo"

class PB_t_ultraInfo_Map extends PB_BaseMap<PB_t_ultraInfo_Map> {
    protected readonly elementType: any = PB_t_ultraInfo;
}

window["PBClassMap"]["PB_t_ultraInfo_Map"] = PB_t_ultraInfo_Map;