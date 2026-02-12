import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

//机甲升星红点
@ccclass('RPL Mecha5')
export class Mecha5 extends RedPointBase {
    constructor(id) {
        super();
        this.id = id;
        this.redName = "Mecha5";
        this.list = [
            'player.bagMap.*',
            'player.bagMap.*.itemNum',
            'player.mechaSystem.mechaInfo.*',
            'player.mechaSystem.mechaInfo.*.star'
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        //if(!Utils.FunctionOpen(18)) return 0;
        if (!GM.player.mechaSystem.mechaInfo) return 0;
        let mechaInfo = GM.player.mechaSystem.mechaInfo.Get(this.id);
        if (!mechaInfo || mechaInfo.mechaId == 0) return 0;

        if (mechaInfo.star >= 10) return 0;
        let starConfig = excel.Mecha_MechaStarLevel[this.id + mechaInfo.star];
        let have = 0;
        for (let i = 0; i < starConfig.StarCost.length; i++) {
            let item = starConfig.StarCost[i];
            if ((GM.player.bagMap.Get(item[0])?.itemNum as number || 0) >= item[1]) {
                have = 1;
            }
        }

        for (let i = 0; i < starConfig.CostReplace.length; i++) {
            let item = starConfig.CostReplace[i];
            if ((GM.player.bagMap.Get(item[0])?.itemNum as number || 0) >= item[1]) {
                have = 1;
            }
        }
        return have;
    }
}


