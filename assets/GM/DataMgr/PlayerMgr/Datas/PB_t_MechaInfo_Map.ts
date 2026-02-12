import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_MechaInfo } from "./PB_t_MechaInfo"

class PB_t_MechaInfo_Map extends PB_BaseMap<PB_t_MechaInfo_Map> {
    protected readonly elementType: any = PB_t_MechaInfo;
}

window["PBClassMap"]["PB_t_MechaInfo_Map"] = PB_t_MechaInfo_Map;