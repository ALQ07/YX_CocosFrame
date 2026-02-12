import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_Int32Message } from "./PB_t_Int32Message"

class PB_t_Int32Message_Map extends PB_BaseMap<PB_t_Int32Message_Map> {
    protected readonly elementType: any = PB_t_Int32Message;
}

window["PBClassMap"]["PB_t_Int32Message_Map"] = PB_t_Int32Message_Map;