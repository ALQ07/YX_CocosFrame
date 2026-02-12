import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase, } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('RedEquipUp_pos2')
export class RedEquipUp_pos2 extends RedPointBase {
    Init(id: number = 0) {
        this.id = id;
        this.type = eRedPointType.Normal;
        this.redName = "RedEquipUp_pos2";
        this.list = ['player.equipSystem.equipInfoMap.*.',
            'player.bagMap.*.itemNum'
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let curId = GM.player.equipSystem.equipInfoMap[GM.player.equipSystem.equipIdMap[this.id]].equipCsvId;
        let itemRow = excel.Item_item[curId];
        let nextId = itemRow.next_id;
        if (!excel.Item_item[nextId]) return 0;
        let dataExcel = null;
        // if (excel.Equip_Forge[curId].position == excel.Equip_Forge[nextId].position) {
        //     dataExcel = excel.Equip_Forge[nextId];
        // }
        // if (!dataExcel) {
        //     //Utils.ShowTip('已满级');
        //     return 0;
        // }
        let cfg = excel.Item_item[curId]
        if (cfg) {
            let [cost1Id, cost1Num] = [cfg.UpQuality[0][0], cfg.UpQuality[0][1]];
            let has1Num = GM.player.getItemNum(cost1Id);
            if (has1Num >= cost1Num) {
                return 1;
            }
        }
        return 0;
    }
}


