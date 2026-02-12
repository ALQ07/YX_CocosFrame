import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_GuildExchangeItem } from "./PB_t_GuildExchangeItem"

class PB_t_GuildExchangeItem_Map extends PB_BaseMap<PB_t_GuildExchangeItem_Map> {
    protected readonly elementType: any = PB_t_GuildExchangeItem;
}

window["PBClassMap"]["PB_t_GuildExchangeItem_Map"] = PB_t_GuildExchangeItem_Map;