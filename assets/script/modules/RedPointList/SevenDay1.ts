import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

/**七日礼包总红点 */
@ccclass('RPL SevenDay1')
export class SevenDay1 extends RedPointBase {
    constructor() {
        super();
        this.redName = "SevenDay1";
        this.list = [
            'player.sevenDaysSystem.nowDay',
            'player.sevenDaysSystem.schedule',
            'player.sevenDaysSystem.schedule',
            'player.sevenDaysSystem.acquire',
            'player.sevenDaysSystem.content.*',
            'player.sevenDaysSystem.content.*.result',
            'player.sevenDaysSystem.content.*.taskSc'
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (GM.player.sevenDaysSystem.nowDay <= 0) return 0;
        let have1 = 0, have2 = 0;
        let task = Object.values(excel.SevenDaysReward_Task);
        for (let i = 0; i < task.length; i++) {
            let config = task[i];
            if (config.days > GM.player.sevenDaysSystem.nowDay) break;
            let data = GM.player.sevenDaysSystem.content.Get(config.ID);
            let value = data?.taskSc || 0;

            if (value >= config.request && data.result == 0) {
                have1 = 1;
                break;
            }
        }
        let task2 = Object.values(excel.SevenDaysReward_Active);
        for (let i = 0; i < task2.length; i++) {
            let config = task2[i];
            if (GM.player.sevenDaysSystem.schedule >= config.ActiveNum && GM.player.sevenDaysSystem.acquire < config.ID) {
                have2 = 1;
                break;
            }
        }
        return (have1 || have2) ? 1 : 0;
    }
}