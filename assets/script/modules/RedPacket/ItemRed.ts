import { _decorator, Component, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { IDataChange } from 'db://assets/GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from 'db://assets/GM/EventMgr/EventMgr';
import GM from 'db://assets/GM/GM';
import { eRedPointState, eRedPointType, RedPointBase } from 'db://assets/GM/RedPointMgr/RedPointBase';
const { ccclass, property } = _decorator;

@ccclass('ItemRed')
export class ItemRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "RedPointBase";
        this.list = ['player.bagMap.*'];
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let itemRow: excel.IItem_itemRow = excel.Item_item[this.id];
        if (itemRow.useparameter.length && itemRow.useparameter[0][0] == 2) {
            if (GM.player.playerInfo.level >= itemRow.Uselevel) {
                return 1;
            }
        }
        return 0;
    }

}


