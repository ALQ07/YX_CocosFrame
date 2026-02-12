import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_PlayerBaseInfo } from "./PB_t_PlayerBaseInfo"

class PB_t_PlayerBaseInfo_Map extends PB_BaseMap<PB_t_PlayerBaseInfo_Map> {
    protected readonly elementType: any = PB_t_PlayerBaseInfo;
}

window["PBClassMap"]["PB_t_PlayerBaseInfo_Map"] = PB_t_PlayerBaseInfo_Map;