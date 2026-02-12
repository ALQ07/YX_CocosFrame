import { PB_BaseMap } from "../PB_BaseMap";
import { PB_t_FriendNormal } from "./PB_t_FriendNormal"

class PB_t_FriendNormal_Map extends PB_BaseMap<PB_t_FriendNormal_Map> {
    protected readonly elementType: any = PB_t_FriendNormal;
}

window["PBClassMap"]["PB_t_FriendNormal_Map"] = PB_t_FriendNormal_Map;