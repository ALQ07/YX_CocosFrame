import { _decorator } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { WaySignalRed } from './WaySignalRed';
const { ccclass, property } = _decorator;

@ccclass('WayRed')
export class WayRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "WayRed";
    }
    protected Init(...params: any[]): void {
        this.list = [];
        let functionSet = Object.values(excel.Fuction_function);
        for (const item of functionSet) {
            if (item.is_show == 1) {
                this.list.push([WaySignalRed, [item.ID]]);
            }
        }
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}



