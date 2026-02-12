import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import GM from '../../../GM/GM';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
const { ccclass, property } = _decorator;

@ccclass('RedPackListRed')
export class RedPackListRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "RedPackListRed";
        this.list = ['player.redEnvelope.myEnvelope.*'];
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (GM.player.redEnvelope.myEnvelope.GetLen() > 0) {
            return 1;
        }
        return 0;
    }
}
