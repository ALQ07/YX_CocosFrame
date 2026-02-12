import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_MonthCard } from "./PB_t_MonthCard"

class PB_t_MonthCard_Map extends PB_BaseMap<PB_t_MonthCard_Map> {
    protected readonly elementType: any = PB_t_MonthCard;
}

window["PBClassMap"]["PB_t_MonthCard_Map"] = PB_t_MonthCard_Map;