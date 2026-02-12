import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_MallInfo } from "./PB_t_MallInfo"

class PB_t_MallInfo_Map extends PB_BaseMap<PB_t_MallInfo_Map> {
    protected readonly elementType: any = PB_t_MallInfo;
}

window["PBClassMap"]["PB_t_MallInfo_Map"] = PB_t_MallInfo_Map;