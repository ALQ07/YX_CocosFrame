import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

@ccclass('RandomEventRed')
export class RandomEventRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "RandomEventRed";
        this.list = ['player.playerInfo.randomEvent']
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (GM.player.playerInfo.randomEvent.length >= 1) {
            //此时存在随机事件
            return 1;
        }
        return 0;
    }
}


