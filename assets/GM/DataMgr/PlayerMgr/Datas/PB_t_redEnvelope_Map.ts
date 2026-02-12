import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_redEnvelope } from "./PB_t_redEnvelope"

class PB_t_redEnvelope_Map extends PB_BaseMap<PB_t_redEnvelope_Map> {
    protected readonly elementType: any = PB_t_redEnvelope;
}

window["PBClassMap"]["PB_t_redEnvelope_Map"] = PB_t_redEnvelope_Map;