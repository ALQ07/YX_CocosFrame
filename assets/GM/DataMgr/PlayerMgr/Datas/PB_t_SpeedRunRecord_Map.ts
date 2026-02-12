import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_SpeedRunRecord } from "./PB_t_SpeedRunRecord"

class PB_t_SpeedRunRecord_Map extends PB_BaseMap<PB_t_SpeedRunRecord_Map> {
    protected readonly elementType: any = PB_t_SpeedRunRecord;
}

window["PBClassMap"]["PB_t_SpeedRunRecord_Map"] = PB_t_SpeedRunRecord_Map;