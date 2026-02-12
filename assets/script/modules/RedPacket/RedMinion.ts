import { _decorator, Component, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { eRedPointState, eRedPointType, RedPointBase } from 'db://assets/GM/RedPointMgr/RedPointBase';
import { coreRed } from '../Core/coreRed';
import { EventID } from 'db://assets/GM/EventMgr/EventMgr';
import { IDataChange } from 'db://assets/GM/DataMgr/PlayerMgr/PlayerMgr';
import { CoreSkinAllRed } from '../Core/CoreSkinAllRed';
const { ccclass, property } = _decorator;

@ccclass('RedMinion')
export class RedMinion extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "RedMinion";
        this.list = [];
        Object.values(excel.Core_Core).forEach(item => {
            if (item.IsCore == 2) {
                this.list.push([coreRed, [item.ID]]);
            }
        })
        // this.list.push([CoreSkinAllRed]);
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}


