import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PlayerSkinSignalRed } from './PlayerSkinSignalRed';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
const { ccclass, property } = _decorator;

@ccclass('PlayerSkinRed')
export class PlayerSkinRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "PlayerSkinRed";
    }
    Init() {
        this.list = [];
        Object.values(excel.Skin_Skin).forEach(item => {
            if (item.ID == 101) {
                return;
            }
            this.list.push([PlayerSkinSignalRed, [item.ID]]);
        })
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}

