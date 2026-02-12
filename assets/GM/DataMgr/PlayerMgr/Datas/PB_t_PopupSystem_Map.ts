import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_PopupSystem } from "./PB_t_PopupSystem"

class PB_t_PopupSystem_Map extends PB_BaseMap<PB_t_PopupSystem_Map> {
    protected readonly elementType: any = PB_t_PopupSystem;
}

window["PBClassMap"]["PB_t_PopupSystem_Map"] = PB_t_PopupSystem_Map;