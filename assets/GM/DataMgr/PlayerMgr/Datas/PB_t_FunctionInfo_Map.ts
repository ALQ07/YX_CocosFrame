import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_FunctionInfo } from "./PB_t_FunctionInfo"

class PB_t_FunctionInfo_Map extends PB_BaseMap<PB_t_FunctionInfo_Map> {
    protected readonly elementType: any = PB_t_FunctionInfo;
}

window["PBClassMap"]["PB_t_FunctionInfo_Map"] = PB_t_FunctionInfo_Map;