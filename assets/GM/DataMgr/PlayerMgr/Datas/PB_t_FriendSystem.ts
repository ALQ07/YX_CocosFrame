import { PB_t_FriendNormal } from "./PB_t_FriendNormal";
import { PB_t_GiftNum } from "./PB_t_GiftNum";

import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";


export class PB_t_FriendSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly Gift?: PB_t_GiftNum = null;   //
    readonly friendInfo?: PB_BaseMap<PB_t_FriendNormal> = null;   //// 好友map
    readonly friendApply?: PB_BaseMap<PB_t_FriendNormal> = null;   //// 好友申请map
    readonly recommended?: PB_BaseMap<PB_t_FriendNormal> = null;   //// 好友推荐map
    readonly bribe?: PB_BaseMap<PB_t_FriendNormal> = null;   //// 收到的体力
    readonly block?: PB_BaseMap<PB_t_FriendNormal> = null;   //// 拉黑
    readonly triggerList?: { [k: number]: number } = null;   //// 发出好友申请map

    //property end
    //不要删除上面一行注释

    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }

    onDataChange(key: string, info: IDataChange) {
    }

    /**获取一键赠送所需的uid数据 */
    getGiveawayData(): number[] {
        let result = [], residueNum = this.Gift.residueNum();
        this.friendInfo.ForEach((key, value) => {
            if (value.online != 0) {
                result.push(value.fUid);
            }
            return result.length < residueNum;
        });
        return result;
    }

    getGainAllEnergy() {
        let fuids: number[] = [];
        this.bribe.ForEach((key, value) => {
            fuids.push(value.fUid);
            return true;
        });
        return fuids;
    }

    getFriendStatus(fUid: number): number {
        if (!!this.friendInfo.Get(fUid, true)) {
            return 2;
        }
        if (!!this.triggerList[fUid]) {
            return 1;
        }
        return 0;
    }

    /**是否有好友 */
    haveFriends(): boolean {
        return this.friendInfo?.GetLen() > 0;
    }

    parseData(data: PB_t_FriendNormal) {
        return {
            level: data.lv,
            power: data.power,
            sex: data.sex,
            server: data?.area,
            headIconPath: data.head,
            headFramePath: data.headFrame ? '' : '',
            name: data.fName
        };
    }
}




window["PBClassMap"]["PB_t_FriendSystem"] = PB_t_FriendSystem;