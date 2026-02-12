import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_PrivateChat } from "./PB_t_PrivateChat"

class PB_t_PrivateChat_Map extends PB_BaseMap<PB_t_PrivateChat_Map> {
    protected readonly elementType: any = PB_t_PrivateChat;
}

window["PBClassMap"]["PB_t_PrivateChat_Map"] = PB_t_PrivateChat_Map;