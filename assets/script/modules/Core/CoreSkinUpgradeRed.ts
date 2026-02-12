import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

@ccclass('CoreSkinUpgradeRed')
export class CoreSkinUpgradeRed extends RedPointBase {
    private skinId: number;
    private materialId: number;
    private replaceMaterialId: number;

    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "CoreSkinUpgradeRed";
    }
    Init(skinId: number) {
        this.skinId = skinId;
        this.list = ['player.coreInfo.coreSkin.' + skinId.toString()]
        let minCfg = Object.values(excel.Core_CoreSkinLevel).find((cfg => cfg.Skin_id == this.skinId))
        if (!minCfg) return//excel.Core_CoreSkinLevel[this.skinId + 1];
        let newId = minCfg.ID + 1;
        let coreSkinLevelRow = excel.Core_CoreSkinLevel[newId]
        this.materialId = coreSkinLevelRow.Cost[0][0];
        this.replaceMaterialId = coreSkinLevelRow.CostReplace[0][0];
        this.list.push('player.bagMap.' + this.materialId.toString() + '.itemNum');
        this.list.push('player.bagMap.' + this.replaceMaterialId.toString() + '.itemNum');
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let level: number = GM.player.coreInfo.coreSkin[this.skinId] ? GM.player.coreInfo.coreSkin[this.skinId] : 0;
        let coreSkinLevelRow: excel.ICore_CoreSkinLevelRow = excel.Core_CoreSkinLevel[this.skinId + level];
        if (!excel.Core_CoreSkinLevel[this.skinId + level + 1]) {
            //满级了
            return 0;
        }
        let materialNum: number = coreSkinLevelRow.Cost[0][1];
        let materialHaveNum: number = GM.player.bagMap[this.materialId] ? GM.player.bagMap[this.materialId].itemNum : 0;
        if (!level) {
            //未激活
            if (materialHaveNum >= materialNum) {
                return 1;
            }
            return 0;
        }
        let replaceMaterialNum: number = coreSkinLevelRow.CostReplace[0][1];
        let replaceMaterialHaveNum: number = GM.player.bagMap[this.replaceMaterialId] ? GM.player.bagMap[this.replaceMaterialId].itemNum : 0;
        if (materialHaveNum >= materialNum || replaceMaterialHaveNum >= replaceMaterialNum) {
            //足够解锁
            return 1;
        }
        return 0;
    }
}

