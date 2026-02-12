import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_EquipInfo } from "./PB_t_EquipInfo"

class PB_t_EquipInfo_Map extends PB_BaseMap<PB_t_EquipInfo_Map> {
    protected readonly elementType: any = PB_t_EquipInfo;
}

window["PBClassMap"]["PB_t_EquipInfo_Map"] = PB_t_EquipInfo_Map;