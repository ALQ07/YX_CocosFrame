import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { addFriendRed } from './addFriendRed';
import { haveEnergyRed } from './haveEnergyRed';
const { ccclass, property } = _decorator;

@ccclass('friendRed')
export class friendRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "friendRed";
        this.list = [
            [addFriendRed],
            [haveEnergyRed]
        ];
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}


