import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { PB_t_MercenaryInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_MercenaryInfo';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

@ccclass('riseLevelRed')
export class riseLevelRed extends RedPointBase {
    private soldierId: number;
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "riseLevelRed";
    }
    public Init(soldierId: number) {
        this.soldierId = soldierId;
        this.id = this.soldierId;
        this.list = []
        let mercenaryInfo: PB_t_MercenaryInfo = null;
        if (GM.player.mercenarySystem.mercenaryInfo) {
            mercenaryInfo = GM.player.mercenarySystem.mercenaryInfo[this.soldierId];
        }
        let level: number = 1001 + (mercenaryInfo ? mercenaryInfo.lv : 1) - 1;
        let SoldierLevelRow: excel.ISoldier_SoldierLevelRow = excel.Soldier_SoldierLevel[level];
        for (let i = 0; i < SoldierLevelRow.LevelCost.length; ++i) {
            let soldieCostId: number = SoldierLevelRow.LevelCost[i][0];
            this.list.push('player.bagMap.' + soldieCostId.toString() + '.itemNum');
        }
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (!GM.player.mercenarySystem.mercenaryInfo) {
            //佣兵不存在
            return 0;
        }
        let mercenaryInfo: PB_t_MercenaryInfo = GM.player.mercenarySystem.mercenaryInfo[this.soldierId];
        if (!mercenaryInfo) {
            //佣兵不存在
            return 0;
        }
        let level: number = 1001 + mercenaryInfo.lv - 1;
        let curSoldierLevelRow: excel.ISoldier_SoldierLevelRow = excel.Soldier_SoldierLevel[level];
        let nextSoldierLevelRow: excel.ISoldier_SoldierLevelRow = excel.Soldier_SoldierLevel[level + 1] ? excel.Soldier_SoldierLevel[level + 1] : null;
        for (let i = 0; i < curSoldierLevelRow.LevelCost.length; ++i) {
            if (!nextSoldierLevelRow) {
                //已经满级
                return 0;
            }
            let goodsId: number = curSoldierLevelRow.LevelCost[i][0];
            let costNum: number = curSoldierLevelRow.LevelCost[i][1];

            let haveNum: number = GM.player.bagMap[goodsId] ? GM.player.bagMap[goodsId].itemNum : 0;

            if (haveNum < costNum) {

                return 0;
            }
        }
        return 1;
    }

}


