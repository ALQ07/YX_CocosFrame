import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;
/**
 * 军团申请列表红点
 */
@ccclass('RPL Guild8')
export class Guild8 extends RedPointBase {
    constructor() {
        super();
        this.redName = "Guild8";
        this.list = [
            'player.guildSystem.applyMap.guildApplyMap.*',
            'player.guildSystem.applyMap.guildApplyMap.*.uid',
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (!GM.player.guildSystem.JoinInGuild()) return 0;
        let guildSys = GM.player.guildSystem;
        if (guildSys.guildPlayerSelfInfo.guildPlayerInfo.myGuildBaseInfo.pos != 1) return 0;
        if (!guildSys.applyMap.guildApplyMap.IsEmpty()) return 1;
        return 0;
    }
}