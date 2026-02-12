import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_OptionMap } from "./PB_t_OptionMap"

class PB_t_OptionMap_Map extends PB_BaseMap<PB_t_OptionMap_Map> {
    protected readonly elementType: any = PB_t_OptionMap;
}

window["PBClassMap"]["PB_t_OptionMap_Map"] = PB_t_OptionMap_Map;