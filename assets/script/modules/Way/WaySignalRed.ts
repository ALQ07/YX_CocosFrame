import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

@ccclass('WaySignalRed')
export class WaySignalRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "WaySignalRed";
    }
    protected Init(functionId: number): void {
        this.id = functionId;
        this.list = ['player.functionMap.' + functionId.toString() + '.isLock'];
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (GM.player.functionMap[this.id].isLock == 1) {
            return 1;
        }
        return 0;
    }

}


