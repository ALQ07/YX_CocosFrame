import { _decorator } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import GM from '../../../GM/GM';
import { eRedPointState, eRedPointType, RedPointBase, } from '../../../GM/RedPointMgr/RedPointBase';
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
    let equip = GM.player.equipSystem.equipInfoMap.Get(GM.player.equipSystem.equipIdMap[this.id]);
    let cfg = excel.Equip_Recast[equip.qualityNowId];
    if (cfg.Q_Cost.length > 0) {
      let [cost1Id, cost1Num] = [cfg.Q_Cost[0][0], cfg.Q_Cost[0][1]];
      let has1Num = GM.player.getItemNum(cost1Id);
      if (has1Num >= cost1Num) {
        return 1;
      }
    }
    return 0;
  }
}


