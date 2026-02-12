import { _decorator, Component, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { IDataChange } from 'db://assets/GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from 'db://assets/GM/EventMgr/EventMgr';
import GM from 'db://assets/GM/GM';
import { eRedPointState, eRedPointType, RedPointBase } from 'db://assets/GM/RedPointMgr/RedPointBase';
const { ccclass, property } = _decorator;

@ccclass('ItemAllred')
export class ItemAllred extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "ItemAllred";
        this.list = ['player.bagMap.*.itemNum'];
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        for (let [item, itemInfo] of Object.entries(GM.player.bagMap)) {
            let itemRow: excel.IItem_itemRow = excel.Item_item[item];
            if (itemRow && itemInfo && itemInfo.itemNum > 0 && itemRow.useparameter.length && itemRow.useparameter[0][0] == 2) {
                if (GM.player.playerInfo.level >= itemRow.Uselevel) {
                    return 1;
                }
            }
        }

        return 0;
    }
}


