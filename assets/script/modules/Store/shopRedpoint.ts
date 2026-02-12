import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { goldshopRed } from './goldshopRed';
const { ccclass, property } = _decorator;

@ccclass('shopRedpoint')
export class shopRedpoint extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.list = [];
        Object.values(excel.Shop_shop).forEach(item => {
            if (item.shoptype == 2) {
                this.list.push([goldshopRed, [item.ID]]);
            }
        })
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}


