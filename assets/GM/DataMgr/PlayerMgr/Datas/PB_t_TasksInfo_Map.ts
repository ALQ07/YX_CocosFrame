import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_TasksInfo } from "./PB_t_TasksInfo"

class PB_t_TasksInfo_Map extends PB_BaseMap<PB_t_TasksInfo_Map> {
    protected readonly elementType: any = PB_t_TasksInfo;
}

window["PBClassMap"]["PB_t_TasksInfo_Map"] = PB_t_TasksInfo_Map;