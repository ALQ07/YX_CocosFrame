import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;
/**
 * 军团挑战次数红点
 */
@ccclass('RPL Guild9')
export class Guild9 extends RedPointBase {
    constructor() {
        super();
        this.redName = "Guild9";
        this.list = [
            'player.guildSystem.guildPlayerSelfInfo.myGuildBossInfo.challengeTimes',
            'player.guildSystem.guildBaseInfo.lv',
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (!GM.player.guildSystem.JoinInGuild()) return 0;
        if (!GM.player.guildSystem.GuildCanBattle()) return 0;
        if (GM.player.guildSystem.guildBaseInfo.lv < excel.Alliance_constant[44].Value1) return 0;
        let guildSys = GM.player.guildSystem;
        if (guildSys.guildPlayerSelfInfo.myGuildBossInfo.challengeTimes > 0) return 1;
        return 0;
    }
}