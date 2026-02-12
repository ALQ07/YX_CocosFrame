import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_Chat } from "./PB_t_Chat"

class PB_t_Chat_Map extends PB_BaseMap<PB_t_Chat_Map> {
    protected readonly elementType: any = PB_t_Chat;
}

window["PBClassMap"]["PB_t_Chat_Map"] = PB_t_Chat_Map;