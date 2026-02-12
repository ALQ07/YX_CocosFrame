import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Sperar4 } from './Sperar4';
const { ccclass, property } = _decorator;

/**研发总红点 */
@ccclass('RPL Sperar2')
export class Sperar2 extends RedPointBase {
    constructor() {
        super();
        this.redName = "Sperar2";
        this.list = [
            'player.spearTrainingList.*',
            'player.spearTrainingList',
            'player.bagMap.*.itemNum',
            [Sperar4],
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (!GM.player.spearTrainingList) return 0;
        let nowLv = GM.player.spearTrainingList[0];
        let maxLv = Object.values(excel.Spear_TechUp).length;

        if (nowLv >= maxLv) return 0;
        let targetLvConfig = excel.Spear_TechUp[nowLv + 1];
        let have = 1;
        targetLvConfig.cost.forEach(item => {
            let haveNum = GM.player.bagMap.Get(item[0])?.itemNum as number || 0;
            if (haveNum < item[1]) {
                have = 0;
            }
        })

        return have;
    }
}