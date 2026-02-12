import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_Bag } from "./PB_t_Bag"

class PB_t_Bag_Map extends PB_BaseMap<PB_t_Bag_Map> {
    protected readonly elementType: any = PB_t_Bag;
}

window["PBClassMap"]["PB_t_Bag_Map"] = PB_t_Bag_Map;