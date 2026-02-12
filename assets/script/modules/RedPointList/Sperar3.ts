import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

/**研发单个红点 */
@ccclass('RPL Sperar3')
export class Sperar3 extends RedPointBase {
    constructor(id) {
        super();
        this.id = id;
        this.redName = "Sperar3";
        this.list = [
            'player.spearTrainingList.*',
            'player.spearTrainingList'
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (!GM.player.spearTrainingList) return 0;
        let nowLv = GM.player.spearTrainingList[0];
        let maxLv = Object.values(excel.Spear_TechUp).length;

        if (nowLv >= maxLv || this.id != nowLv + 1) return 0; // 必须得下个等级才进行红点判断

        let targetLvConfig = excel.Spear_TechUp[this.id];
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