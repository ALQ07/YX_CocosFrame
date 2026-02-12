import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase, } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('RedEquipUp_pos')
export class RedEquipUp_pos extends RedPointBase {
    Init(id: number = 0) {
        this.id = id;
        this.type = eRedPointType.Normal;
        this.redName = "RedEquipUp_pos";
        this.list = ['player.equipSystem.equipLvMap.*.',
            'player.bagMap.*.itemNum'
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let curId = +GM.player.equipSystem.equipLvMap[this.id];
        let nextId = curId + 1;
        if (!excel.Equip_Forge[nextId]) return 0;
        let dataExcel = null;
        if (excel.Equip_Forge[curId].position == excel.Equip_Forge[nextId].position) {
            dataExcel = excel.Equip_Forge[nextId];
        }
        if (!dataExcel) {
            //Utils.ShowTip('已满级');
            return 0;
        }
        let cfg = excel.Equip_Forge[curId]
        if (cfg) {
            let [cost1Id, cost1Num, cost2Id, cost2Num] = [cfg.expenseitem[0][0], cfg.expenseitem[0][1], cfg.expenseitem[1][0], cfg.expenseitem[1][1]];
            let has1Num = GM.player.getItemNum(cost1Id);
            if (has1Num >= cost1Num) {
                let has2Num = GM.player.getItemNum(cost2Id);
                return has2Num >= cost2Num ? 1 : 0;
            }
        }
        return 0;
    }
}


