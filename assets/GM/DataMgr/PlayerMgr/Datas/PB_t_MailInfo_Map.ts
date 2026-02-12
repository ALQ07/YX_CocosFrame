import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_MailInfo } from "./PB_t_MailInfo"

class PB_t_MailInfo_Map extends PB_BaseMap<PB_t_MailInfo_Map> {
    protected readonly elementType: any = PB_t_MailInfo;
}

window["PBClassMap"]["PB_t_MailInfo_Map"] = PB_t_MailInfo_Map;