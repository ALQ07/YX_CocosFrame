import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

/**寰球救援成就红点 */
@ccclass('RPL GlobalAchRed')
export class GlobalAchRed extends RedPointBase {
    taskInfoList: any[];
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "GlobalAchRed";
        this.list = [
            'player.rescueSystem.rescueInfo.achLv', 'player.rescueSystem.rescueInfo.later', 'player.rescueSystem.taskInfo.*.state',
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let info = 0
        if (!GM.player.rescueSystem) {
            return
        }
        const leveInfo = GM.player.rescueSystem?.rescueInfo;
        if (leveInfo.achLv > leveInfo.later) {
            return 1;
        }
        this.taskInfoList = [];
        Object.values(GM.player.rescueSystem.taskInfo).forEach(taskInfo => {
            this.taskInfoList.push({ id: taskInfo.id, state: taskInfo.state, value: taskInfo.value });
        });
        this.taskInfoList.forEach((task, index) => {
            if (task.state == 1) {
                return info = 1;
            }
        })
        return info;
    }
}