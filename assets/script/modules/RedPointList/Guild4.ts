import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;
/**
 * 军团挑战-军团奖励红点
 */
@ccclass('RPL Guild4')
export class Guild4 extends RedPointBase {
    constructor(id) {
        super();
        this.redName = "Guild4";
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
            if (myGuildBossInfo.totalReward < item.ID && guildBossBattle.totalDamage >= item.GuildHitNum) {
                have = 1;
            }
        })
        return have;
    }
}