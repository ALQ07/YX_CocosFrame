import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_ArrayAttr } from "./PB_t_ArrayAttr"

class PB_t_ArrayAttr_Map extends PB_BaseMap<PB_t_ArrayAttr_Map> {
    protected readonly elementType: any = PB_t_ArrayAttr;
}

window["PBClassMap"]["PB_t_ArrayAttr_Map"] = PB_t_ArrayAttr_Map;