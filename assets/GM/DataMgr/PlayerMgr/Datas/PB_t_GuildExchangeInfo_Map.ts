import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_GuildExchangeInfo } from "./PB_t_GuildExchangeInfo"

class PB_t_GuildExchangeInfo_Map extends PB_BaseMap<PB_t_GuildExchangeInfo_Map> {
    protected readonly elementType: any = PB_t_GuildExchangeInfo;
}

window["PBClassMap"]["PB_t_GuildExchangeInfo_Map"] = PB_t_GuildExchangeInfo_Map;