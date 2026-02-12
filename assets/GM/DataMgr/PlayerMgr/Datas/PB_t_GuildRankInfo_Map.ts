import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_GuildRankInfo } from "./PB_t_GuildRankInfo"

class PB_t_GuildRankInfo_Map extends PB_BaseMap<PB_t_GuildRankInfo_Map> {
    protected readonly elementType: any = PB_t_GuildRankInfo;
}

window["PBClassMap"]["PB_t_GuildRankInfo_Map"] = PB_t_GuildRankInfo_Map;