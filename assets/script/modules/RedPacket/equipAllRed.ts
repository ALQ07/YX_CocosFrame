import { _decorator } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_ArrayAttr } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_ArrayAttr';
import { PB_t_EquipInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_EquipInfo';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import GM from '../../../GM/GM';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
const { ccclass, property } = _decorator;

@ccclass('equipAllRed')
export class equipAllRed extends RedPointBase {
  constructor() {
    super();
    this.type = eRedPointType.Normal;
    this.redName = "RedWallUp";
    this.list = ['player.equipSystem.equipIdMap.*', "player.equipSystem.equipInfoMap.*"];
  }
  DecideEquipOrder(id: number) {
    let equip1 = GM.player.equipSystem.equipInfoMap.Get(id);
    let info1 = excel.Equip_Equip[equip1.posStage];
    let itemRow1 = excel.Equip_Recast[equip1.qualityNowId];
    let equip2 = GM.player.equipSystem.equipInfoMap.Get(GM.player.equipSystem.equipIdMap[info1.Position]);
    let itemRow2 = excel.Equip_Recast[equip2.qualityNowId];
    if (itemRow1.id > itemRow2.id) {
      return 1;
    }
    return 0;
  }

  public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
    let equipData = GM.player.equipSystem.getEquipDataInBag((a, b) => {
      let orderA = this.DecideEquipOrder(a.uuid);
      let orderB = this.DecideEquipOrder(b.uuid);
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
      let equip1: PB_t_EquipInfo = GM.player.equipSystem.equipInfoMap.Get(equipData[i].uuid);
      if (!equip1) {
        continue;
      }
      let info1: excel.IEquip_EquipRow = excel.Equip_Equip[equip1.posStage];
      let cfg1 = excel.Equip_Recast[equip1.qualityNowId];
      let equip2: PB_t_EquipInfo = GM.player.equipSystem.equipInfoMap.Get(GM.player.equipSystem.equipIdMap[info1.Position]);
      let cfg2 = excel.Equip_Recast[equip2.qualityNowId];
      let attack1: number = equip1.getBaseAttr()[0].value;
      let attack2: number = equip2.getBaseAttr()[0].value;
      Object.values(equip1.addAttr).forEach((item: PB_t_ArrayAttr) => {
        if (item.AttrId == 102)
          attack1 += item.AttrNum;
      });
      Object.values(equip2.addAttr).forEach((item: PB_t_ArrayAttr) => {
        if (item.AttrId == 102)
          attack2 += item.AttrNum;
      });
      if (attack1 > attack2) {
        return 1;
      } else if (attack1 == attack2 && (cfg1.id > cfg2.id)) {
        return 1;
      }
    }
    return 0;
  }
}


