import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { Pub2 } from './Pub2';
const { ccclass, property } = _decorator;

@ccclass('RPL Pub1')
export class Pub1 extends RedPointBase {
    constructor() {
        super();
        this.redName = "Pub1";
        this.list = [
            [Pub2]
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}


