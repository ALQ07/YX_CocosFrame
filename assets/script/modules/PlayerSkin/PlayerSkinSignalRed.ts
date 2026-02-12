import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { PlayerSkinUpgradeRed } from './PlayerSkinUpgradeRed';
const { ccclass, property } = _decorator;

@ccclass('PlayerSkinSignalRed')
export class PlayerSkinSignalRed extends RedPointBase {


    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "PlayerSkinSignalRed";
    }
    Init(skinId: number) {
        this.list = [];
        // this.list.push([CoreSkinActiveRed, [skinId]]);
        this.list.push([PlayerSkinUpgradeRed, [skinId]]);
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {

        return 0;
    }
}


