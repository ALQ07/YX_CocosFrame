import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { PB_t_EquipInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_EquipInfo';
import { PB_t_ArrayAttr } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_ArrayAttr';
const { ccclass, property } = _decorator;

@ccclass('equipAllRed')
export class equipAllRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "RedWallUp";
        this.list = ['player.equipSystem.equipIdMap.*'];
    }
    DecideEquipOrder(id: number) {
        let itemRow: excel.IItem_itemRow = excel.Item_item[id];
        let postion = itemRow.position;
        let itemRow2 = excel.Item_item[GM.player.equipSystem.equipInfoMap[GM.player.equipSystem.equipIdMap[postion]].equipCsvId];
        if (itemRow.Quality > itemRow2.Quality || itemRow.stage > itemRow2.stage) {
            return 1;
        }
        return 0;
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let equipData = GM.player.equipSystem.getEquipDataInBag((a, b) => {
            let orderA = this.DecideEquipOrder(GM.player.equipSystem.equipInfoMap[a.uuid].equipCsvId)
            let orderB = this.DecideEquipOrder(GM.player.equipSystem.equipInfoMap[b.uuid].equipCsvId)
            if (orderA != orderB) {
                return orderB - orderA;
            }
            if (b.stage == a.stage) {
                if (b.position == a.position) {
                    return b.quality - a.quality
                } else {
                    return excel.Constant_constant[78].Value3[b.position][1] - excel.Constant_constant[78].Value3[a.position][1]
                }
            }
            return b.stage - a.stage
        });
        for (let i = 0; i < equipData.length; i++) {
            let equipInfo: PB_t_EquipInfo = GM.player.equipSystem.equipInfoMap[equipData[i].uuid];
            let itemRow: excel.IItem_itemRow = excel.Item_item[equipInfo.equipCsvId];
            let postion = itemRow.position;
            let equip2Info: PB_t_EquipInfo = GM.player.equipSystem.equipInfoMap[GM.player.equipSystem.equipIdMap[postion]];
            let itemRow2 = excel.Item_item[equip2Info.equipCsvId];
            let equipAttack: number = itemRow.EquipAttr[0][1];
            let attack: number = itemRow2.EquipAttr[0][1];
            Object.values(equip2Info.refine).forEach((item: PB_t_ArrayAttr) => {
                if (item.AttrId == 102)
                    equipAttack += item.AttrNum;
            });
            Object.values(equipInfo.refine).forEach((item: PB_t_ArrayAttr) => {
                if (item.AttrId == 102)
                    attack += item.AttrNum;
            });
            if (equipAttack > attack) {
                return 1;
            } else if (attack == equipAttack && (itemRow.Quality > itemRow2.Quality || itemRow.stage > itemRow2.stage)) {
                return 1;
            }
        }
        return 0;
    }
}


