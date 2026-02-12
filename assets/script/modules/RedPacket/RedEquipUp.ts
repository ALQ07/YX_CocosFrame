import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { RedEquipUp_pos } from './RedEquipUp_pos';
const { ccclass, property } = _decorator;

@ccclass('RedEquipUp')
export class RedEquipUp extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "RedEquipUp";
        this.list = [
            [RedEquipUp_pos, [1]],
            [RedEquipUp_pos, [2]],
            [RedEquipUp_pos, [3]],
            [RedEquipUp_pos, [4]],
            [RedEquipUp_pos, [5]],
            [RedEquipUp_pos, [6]],
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}


