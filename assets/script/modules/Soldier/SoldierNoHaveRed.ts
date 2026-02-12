import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { PB_t_MercenaryInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_MercenaryInfo';
const { ccclass, property } = _decorator;

@ccclass('SoldierNoHaveRed')
export class SoldierNoHaveRed extends RedPointBase {
    private soldierId: number;
    private MaterialId: number;
    private costNum: number;
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "SoldierNoHaveRed";
    }
    public Init(soldierId: number) {
        this.soldierId = soldierId;
        let soldierQuityRow: excel.ISoldier_SoldierQuityRow = excel.Soldier_SoldierQuity[soldierId];
        this.MaterialId = soldierQuityRow.QuityCost[0][0];
        this.costNum = soldierQuityRow.QuityCost[0][1];
        this.list = ['player.bagMap.' + this.MaterialId.toString() + '.itemNum']
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (GM.player.mercenarySystem.mercenaryInfo) {
            let mercenaryInfo: PB_t_MercenaryInfo = GM.player.mercenarySystem.mercenaryInfo[this.soldierId];
            if (mercenaryInfo) {
                //佣兵存在
                return 0;
            }
        }
        let materialHaveNum: number = GM.player.bagMap[this.MaterialId] ? GM.player.bagMap[this.MaterialId].itemNum : 0;
        if (materialHaveNum >= this.costNum) {
            return 1;
        }
        return 0;
    }
}
