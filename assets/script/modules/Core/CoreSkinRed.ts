import { _decorator } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { CoreSkinSignalRed } from './CoreSkinSignalRed';
const { ccclass, property } = _decorator;

@ccclass('CoreSkinRed')
export class CoreSkinRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "CoreSkinRed";
    }
    Init() {
        this.list = [];
        Object.values(excel.Core_CoreSkin).forEach(item => {
            if (item.ID == 101) {
                return;
            }
            this.list.push([CoreSkinSignalRed, [item.ID]]);
        })
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}

