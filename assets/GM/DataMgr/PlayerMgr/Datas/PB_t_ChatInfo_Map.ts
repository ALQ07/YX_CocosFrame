import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_ChatInfo } from "./PB_t_ChatInfo"

class PB_t_ChatInfo_Map extends PB_BaseMap<PB_t_ChatInfo_Map> {
    protected readonly elementType: any = PB_t_ChatInfo;
}

window["PBClassMap"]["PB_t_ChatInfo_Map"] = PB_t_ChatInfo_Map;