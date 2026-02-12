import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_optionInfo } from "./PB_t_optionInfo"

class PB_t_optionInfo_Map extends PB_BaseMap<PB_t_optionInfo_Map> {
    protected readonly elementType: any = PB_t_optionInfo;
}

window["PBClassMap"]["PB_t_optionInfo_Map"] = PB_t_optionInfo_Map;