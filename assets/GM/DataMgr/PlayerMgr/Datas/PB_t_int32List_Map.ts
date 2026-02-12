import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_int32List } from "./PB_t_int32List"

class PB_t_int32List_Map extends PB_BaseMap<PB_t_int32List_Map> {
    protected readonly elementType: any = PB_t_int32List;
}

window["PBClassMap"]["PB_t_int32List_Map"] = PB_t_int32List_Map;