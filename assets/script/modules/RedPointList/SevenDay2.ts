import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

/**七日礼包每天的红点 */
@ccclass('RPL SevenDay2')
export class SevenDay2 extends RedPointBase {
    constructor(id) {
        super();
        this.id = id;
        this.redName = "SevenDay2";
        this.list = [
            'player.sevenDaysSystem.nowDay',
            'player.sevenDaysSystem.content.*',
            'player.sevenDaysSystem.content.*.result',
            'player.sevenDaysSystem.content.*.taskSc'
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (GM.player.sevenDaysSystem.nowDay < this.id) return 0;
        let task: excel.ISevenDaysReward_TaskRow[] = Object.values(excel.SevenDaysReward_Task).filter(item => item.days == this.id);
        let have = 0;
        for (let i = 0; i < task.length; i++) {
            let config = task[i];
            let data = GM.player.sevenDaysSystem.content.Get(config.ID);
            let value = data?.taskSc || 0;

            if (value >= config.request && data.result == 0) {
                have = 1;
                break;
            }
        }
        return have;
    }
}


