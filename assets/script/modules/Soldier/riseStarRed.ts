import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { PB_t_MercenaryInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_MercenaryInfo';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
const { ccclass, property } = _decorator;

@ccclass('riseStarRed')
export class riseStarRed extends RedPointBase {
    private soldierId: number; constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "riseStarRed";
    }
    public Init(soldierId: number) {
        this.soldierId = soldierId;
        this.id = this.soldierId;
        this.list = []
        let mercenaryInfo: PB_t_MercenaryInfo = null;
        if (GM.player.mercenarySystem.mercenaryInfo) {
            mercenaryInfo = GM.player.mercenarySystem.mercenaryInfo[this.soldierId];
        }
        let rank: number = this.soldierId + (mercenaryInfo ? mercenaryInfo.Rank : 0);
        let SoldierQualityRow: excel.ISoldier_SoldierQuityRow = excel.Soldier_SoldierQuity[rank];
        for (let i = 0; i < SoldierQualityRow.QuityCost.length; ++i) {
            let soldieCostId: number = SoldierQualityRow.QuityCost[i][0];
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
        let rank: number = this.soldierId + mercenaryInfo.Rank;
        let curSoldierQualityRow: excel.ISoldier_SoldierQuityRow = excel.Soldier_SoldierQuity[rank];
        let nextSoldierQualityRow: excel.ISoldier_SoldierQuityRow = excel.Soldier_SoldierQuity[rank + 1] ? excel.Soldier_SoldierQuity[rank + 1] : null;
        for (let i = 0; i < curSoldierQualityRow.QuityCost.length; ++i) {
            if (!nextSoldierQualityRow) {
                //已经满级
                this.node.getChildByPath("content/cost").active = false;
                this.node.getChildByName("btn_rise").active = false;
                this.node.getChildByName("btn_risefull").active = true;
                return;
            }
            let goodsId: number = curSoldierQualityRow.QuityCost[i][0];
            let costNum: number = curSoldierQualityRow.QuityCost[i][1];

            let haveNum: number = GM.player.bagMap[goodsId] ? GM.player.bagMap[goodsId].itemNum : 0;

            if (haveNum < costNum) {

                return 0;
            }
        }
        return 1;
    }
}


