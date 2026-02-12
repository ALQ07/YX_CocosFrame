import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

@ccclass('taskRed')
export class taskRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "taskRed";
        this.list = ['player.taskSystem.taskInfoMap.*.state', 'player.taskSystem.dailyActiveProgress', 'player.taskSystem.rewardDayProgress']
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let taskValues = Object.values(GM.player.taskSystem.taskInfoMap)
        //刚进入时遍历
        for (let value of taskValues) {
            if (value.state == 1) {
                return 1;
            }
        }
        let activeValue = Object.values(excel.Task_TaskActive)
        let getState: number = GM.player.taskSystem.rewardDayProgress ? GM.player.taskSystem.rewardDayProgress : 0;
        let active: number = GM.player.taskSystem.dailyActiveProgress ? GM.player.taskSystem.dailyActiveProgress : 0;
        let i: number = 0;
        for (let value of activeValue) {
            if (value.ActiveNum > active) {
                break;
            }
            let state: number = (1 << i++) & getState
            if (state == 0) {
                //活跃度达到要求且未领取
                return 1;
            }
        }
        return 0;
    }
}


