import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;
/**
 * 军团挑战-个人奖励红点
 */
@ccclass('RPL Guild5')
export class Guild5 extends RedPointBase {
    constructor() {
        super();
        this.redName = "Guild5";
        this.list = [
            'player.guildSystem.guildPlayerSelfInfo.myGuildBossInfo.individualReward',
            'player.guildSystem.guildPlayerSelfInfo.myGuildBossInfo.damage',
            'player.guildSystem.guildPlayerSelfInfo.myGuildBossInfo.totalReward',
            'player.guildSystem.guildBossBattle.totalDamage',
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (!GM.player.guildSystem.JoinInGuild()) return 0;
        let have = 0;
        let guildSys = GM.player.guildSystem;
        let guildBossBattle = guildSys.guildBossBattle;
        let myGuildBossInfo = guildSys.guildPlayerSelfInfo.myGuildBossInfo;
        Object.values(excel.Alliance_AllianceAchieve).forEach(item => {
            if (myGuildBossInfo.individualReward < item.ID && myGuildBossInfo.damage >= item.HelpNums) {
                have = 1;
            }
        })
        return have;
    }
}