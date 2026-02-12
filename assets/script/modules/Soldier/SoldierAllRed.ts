import { _decorator } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_MercenaryInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_MercenaryInfo';
import GM from '../../../GM/GM';
import { eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { SoldierNoHaveRed } from './SoldierNoHaveRed';
import { soldierRed } from './soldierRed';
const { ccclass, property } = _decorator;

@ccclass('SoldierAllRed')
export class SoldierAllRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "SoldierAllRed";
    }
    public Init() {
        this.list = [];
        Object.values(excel.Soldier_Soldier).forEach(item => {
            if (GM.player.mercenarySystem.mercenaryInfo) {
                let mercenaryInfo: PB_t_MercenaryInfo = GM.player.mercenarySystem.mercenaryInfo[item.ID];
                if (mercenaryInfo) {
                    //佣兵存在
                    this.list.push([soldierRed, [item.ID]]);
                    return;
                }
            }
            //佣兵不存在
            this.list.push([soldierRed, [item.ID]]);
            this.list.push([SoldierNoHaveRed, [item.ID]]);
        })
    }
}


