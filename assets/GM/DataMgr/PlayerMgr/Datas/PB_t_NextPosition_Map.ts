import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_NextPosition } from "./PB_t_NextPosition"

class PB_t_NextPosition_Map extends PB_BaseMap<PB_t_NextPosition_Map> {
    protected readonly elementType: any = PB_t_NextPosition;
}

window["PBClassMap"]["PB_t_NextPosition_Map"] = PB_t_NextPosition_Map;