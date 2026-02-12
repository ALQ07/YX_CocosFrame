import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { coreRed } from './coreRed';
import { CoreSkinAllRed } from './CoreSkinAllRed';
import { RedWallUp } from '../RedPacket/RedWallUp';
const { ccclass, property } = _decorator;

@ccclass('HomeCoreRed')
export class HomeCoreRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Once;
        this.list = [];
        Object.values(excel.Core_Core).forEach(item => {
            if (item.IsCore != 0) {
                this.list.push([coreRed, [item.ID]]);
            }
        })
        this.list.push([CoreSkinAllRed]);
        this.list.push([RedWallUp])
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}


