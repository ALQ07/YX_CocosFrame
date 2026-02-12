import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { CoreSkinUpgradeRed } from './CoreSkinUpgradeRed';
const { ccclass, property } = _decorator;

@ccclass('CoreSkinSignalRed')
export class CoreSkinSignalRed extends RedPointBase {


    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "CoreSkinSignalRed";
    }
    Init(skinId: number) {
        this.list = [];
        // this.list.push([CoreSkinActiveRed, [skinId]]);
        this.list.push([CoreSkinUpgradeRed, [skinId]]);
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {

        return 0;
    }
}


