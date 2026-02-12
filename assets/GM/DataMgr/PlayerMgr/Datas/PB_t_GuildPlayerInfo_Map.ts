import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_GuildPlayerInfo } from "./PB_t_GuildPlayerInfo"

class PB_t_GuildPlayerInfo_Map extends PB_BaseMap<PB_t_GuildPlayerInfo_Map> {
    protected readonly elementType: any = PB_t_GuildPlayerInfo;
}

window["PBClassMap"]["PB_t_GuildPlayerInfo_Map"] = PB_t_GuildPlayerInfo_Map;