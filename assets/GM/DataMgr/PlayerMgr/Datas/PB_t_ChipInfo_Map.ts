import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_ChipInfo } from "./PB_t_ChipInfo"

class PB_t_ChipInfo_Map extends PB_BaseMap<PB_t_ChipInfo_Map> {
    protected readonly elementType: any = PB_t_ChipInfo;
}

window["PBClassMap"]["PB_t_ChipInfo_Map"] = PB_t_ChipInfo_Map;