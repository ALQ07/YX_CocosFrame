import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_GuideInfo } from "./PB_t_GuideInfo"

class PB_t_GuideInfo_Map extends PB_BaseMap<PB_t_GuideInfo_Map> {
    protected readonly elementType: any = PB_t_GuideInfo;
}

window["PBClassMap"]["PB_t_GuideInfo_Map"] = PB_t_GuideInfo_Map;