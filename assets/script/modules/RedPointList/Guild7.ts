import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;
/**
 * 军团任务红点
 */
@ccclass('RPL Guild7')
export class Guild7 extends RedPointBase {
    constructor() {
        super();
        this.redName = "Guild7";
        this.list = [
            'player.guildSystem.guildPlayerSelfInfo.guildTask.guileReceiveMap.*',
            'player.guildSystem.guildPlayerSelfInfo.guildTask.guileReceiveMap.*.value',
            'player.guildSystem.guildPlayerSelfInfo.guildPlayerInfo.myGuildBaseInfo.activeRV'
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (!GM.player.guildSystem.JoinInGuild()) return 0;
        let have = 0;
        let haveTop = 0;
        let selfGetNum = 0;
        let guildSys = GM.player.guildSystem;
        let taskInfo = guildSys.guildPlayerSelfInfo.guildTask;
        let todayInfo = guildSys.guildPlayerSelfInfo.guildPlayerInfo.myGuildBaseInfo;
        let taskArray = Object.values(excel.Alliance_AllianceTask).filter(item => item.is_regular == 1);
        for (let i = 0; i < taskArray.length; i++) {
            let config = taskArray[i];
            let state = 0;

            state = taskInfo.guileReceiveMap[config.ID]?.value || 0;

            if (state == 1) {
                selfGetNum++;
                have = 1;
            } else if (state == 2) {
                selfGetNum++;
            }
        }

        Object.values(excel.Alliance_AllianceActive).forEach(item => {
            if (selfGetNum >= item.lv && todayInfo.activeRV < item.ID) {
                haveTop = 1;
            }
        })

        return have || haveTop;
    }
}