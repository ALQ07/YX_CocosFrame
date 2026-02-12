import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { EnergyRed } from './EnergyRed';
const { ccclass, property } = _decorator;

@ccclass('CanteenRed')
export class CanteenRed extends RedPointBase {
    static received: boolean = false;
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "CanteenRed";
        this.list = [EnergyRed]
    }
    public static get alreadyReceived() {
        return this.received;
    }
    public static set alreadyReceived(alreadyReceived: boolean) {
        this.received = alreadyReceived;
        GM.EventMgr.Emit('CanteenReceived')
    }
    // init(type: number) {
    //     this.type = type;
    // }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}


