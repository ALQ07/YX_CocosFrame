import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

@ccclass('CoreSkinActiveRed')
export class CoreSkinActiveRed extends RedPointBase {
    private skinId: number;
    private costId: number
    private costNum: number;
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "CoreSkinActiveRed";
    }
    Init(skinId: number) {
        this.skinId = skinId;
        this.list = ['player.coreInfo.coreSkin.' + skinId.toString()]
        let skinRow: excel.ICore_CoreSkinLevelRow = excel.Core_CoreSkinLevel[skinId];
        this.costId = skinRow.Cost[0][0];
        this.costNum = skinRow.Cost[0][1];
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (GM.player.coreInfo.coreSkin[this.skinId]) {
            //已经解锁
            return 0;
        }
        let haveNum: number = GM.player.bagMap[this.costId] ? GM.player.bagMap[this.costId].itemNum : 0;
        if (haveNum >= this.costNum) {
            //足够解锁
            return 1;
        }
        let skinLevel: number = GM.player.coreInfo.coreSkin[this.skinId] ? GM.player.coreInfo.coreSkin[this.skinId] : 0 + this.skinId;
        let skinRow: excel.ICore_CoreSkinLevelRow = excel.Core_CoreSkinLevel[skinLevel];
        let costId: number = skinRow.Cost[0][0];
        return 0;
    }
}


