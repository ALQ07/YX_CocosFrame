import { _decorator } from 'cc';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import GM from '../../../GM/GM';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { CanteenRed } from './CanteenRed';
const { ccclass, property } = _decorator;

@ccclass('EnergyRed')
export class EnergyRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "energyRed";
        this.list = ['CanteenReceived']
    }
    // init(type: number) {
    //     this.type = type;
    // }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (GM.player.redPoint.eatery && !CanteenRed.alreadyReceived) {
            return 1;
        }
        //隐藏
        return 0;
    }
}


