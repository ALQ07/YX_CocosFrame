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
        this.list = ['player.taskSystem.taskInfoMap.*.state', 'player.taskSystem.dailyActiveProgress', 'player.taskSystem.rewardDayProgress', 'player.taskSystem.rewardWeekProgress', 'player.taskSystem.weeklyActiveProgress']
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
        let i: number = 1;
        for (let value of activeValue) {
            if (value.ActiveNum > active) {
                break;
            }
            //  let state: number = (1 << i++) & getState
            if (i > getState) {
                //活跃度达到要求且未领取
                return 1;
            }
            ++i;
        }

        let weekActiveValue = Object.values(excel.Task_WeekActive)
        let weekGetState: number = GM.player.taskSystem.rewardWeekProgress ? GM.player.taskSystem.rewardWeekProgress : 0;
        let weekActive: number = GM.player.taskSystem.weeklyActiveProgress ? GM.player.taskSystem.weeklyActiveProgress : 0;
        let weeki: number = 1;
        for (let value of weekActiveValue) {
            if (value.ActiveNum > weekActive) {
                break;
            }
            //let state: number = (1 << i++) & getState
            if (weeki > weekGetState) {
                //活跃度达到要求且未领取
                return 1;
            }
            ++weeki;
        }
        return 0;
    }
}


