import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

//机甲解锁红点
@ccclass('RPL Mecha3')
export class Mecha3 extends RedPointBase {
    Init(id) {
        this.id = id;
        this.redName = "Mecha3";
        this.list = [
            'player.bagMap.*',
            'player.bagMap.*.itemNum',
            'player.mechaSystem.mechaInfo.*',
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let mechaInfo = GM.player.mechaSystem.mechaInfo?.Get(this.id) || null;
        if (mechaInfo && mechaInfo.mechaId != 0) return 0;

        let starConfig = excel.Mecha_MechaStarLevel[this.id];

        for (let i = 0; i < starConfig.StarCost.length; i++) {
            let item = starConfig.StarCost[i];
            if ((GM.player.bagMap.Get(item[0])?.itemNum as number || 0) >= item[1]) {
                return 1;
            }
        }

        for (let i = 0; i < starConfig.CostReplace.length; i++) {
            let item = starConfig.CostReplace[i];
            if ((GM.player.bagMap.Get(item[0])?.itemNum as number || 0) >= item[1]) {
                return 1;
            }
        }
        return 0;
    }
}


