import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { RedEquipUp2 } from './RedEquipUp2';
import { RedEquipUp } from './RedEquipUp';
const { ccclass, property } = _decorator;

@ccclass('RedEquipUpallRed')
export class RedEquipUpallRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "RedEquipUpallRed";
        this.list = [
            [RedEquipUp],
            [RedEquipUp2],
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}


