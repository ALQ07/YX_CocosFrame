import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { RedEquipUp_pos } from './RedEquipUp_pos';
import { RedEquipUp_pos2 } from './RedEquipUp_pos2';
const { ccclass, property } = _decorator;

@ccclass('RedEquipUp2')
export class RedEquipUp2 extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "RedEquipUp";
        this.list = [
            [RedEquipUp_pos2, [1]],
            [RedEquipUp_pos2, [2]],
            [RedEquipUp_pos2, [3]],
            [RedEquipUp_pos2, [4]],
            [RedEquipUp_pos2, [5]],
            [RedEquipUp_pos2, [6]],
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}


