import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

@ccclass('PlayerSkinUpgradeRed')
export class PlayerSkinUpgradeRed extends RedPointBase {
    private skinId: number;
    private materialId: number;
    private replaceMaterialId: number;

    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "PlayerSkinUpgradeRed";
    }
    Init(skinId: number) {
        this.skinId = skinId;
        this.list = ['player.coreInfo.coreSkin.' + skinId.toString()]
        let skinLevelRow: excel.ISkin_SkinLevelRow = excel.Skin_SkinLevel[this.skinId + 1];
        this.materialId = skinLevelRow.Cost[0][0];
        this.replaceMaterialId = skinLevelRow.CostReplace[0][0];
        this.list.push('player.bagMap.' + this.materialId.toString() + '.itemNum');
        this.list.push('player.bagMap.' + this.replaceMaterialId.toString() + '.itemNum');
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let level: number = GM.player.characterSkin.skin[this.skinId] ? GM.player.characterSkin.skin[this.skinId] : 0;
        let skinLevelRow: excel.ISkin_SkinLevelRow = excel.Skin_SkinLevel[this.skinId + level];
        if (!excel.Skin_SkinLevel[this.skinId + level + 1]) {
            //满级了
            return 0;
        }
        let materialNum: number = skinLevelRow.Cost[0][1];
        let materialHaveNum: number = GM.player.bagMap[this.materialId] ? GM.player.bagMap[this.materialId].itemNum : 0;
        if (!level) {
            //未激活
            if (materialHaveNum >= materialNum) {
                return 1;
            }
            return 0;
        }
        let replaceMaterialNum: number = skinLevelRow.CostReplace[0][1];
        let replaceMaterialHaveNum: number = GM.player.bagMap[this.replaceMaterialId] ? GM.player.bagMap[this.replaceMaterialId].itemNum : 0;
        if (materialHaveNum >= materialNum || replaceMaterialHaveNum >= replaceMaterialNum) {
            //足够解锁
            return 1;
        }
        return 0;
    }
}



