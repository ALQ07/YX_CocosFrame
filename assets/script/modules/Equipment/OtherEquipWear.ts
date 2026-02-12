import { _decorator, Component } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { PB_t_EquipInfo } from 'db://assets/GM/DataMgr/PlayerMgr/Datas/PB_t_EquipInfo';
import { EquipItemData } from 'db://assets/GM/DataMgr/PlayerMgr/Datas/PB_t_EquipSystem';
import { SpriteType } from 'db://assets/GM/Utils/Utils';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;
/**装备穿戴 */
@ccclass('OtherEquipWear')
export class OtherEquipWear extends Component {
  private readonly _posList = [2, 6, 4, 5, 3, 1];   //头盔 护臂 衣服 裤子 足具 手套    
  private readonly _childrenIndexList = { "2": 0, "6": 1, "4": 2, "5": 3, "3": 4, "1": 5 };

  protected onLoad(): void {
    // this.updateAllWearEquip();

    // GM.EventMgr.Listen([EquipSystem.Ins().UPDATE_WEAR_EQUIP], (proto, data: any) => {
    //     this.updateWearEquipByPos(data);
    // }, this);
    // GM.EventMgr.Listen([10700, 10702, 10703, 10704, 10705, 10709, 10710, 10713], (proto, data: any) => {
    //     this.updateAllWearEquip();
    // }, this);
  }

  start() { }

  update(deltaTime: number) { }

  updateAllWearEquip() {
    this.node.children.forEach((item, index) => {
      let pos = this._posList[index];
      this.updateWearEquipByPos(pos);
    });
  }

  /**通过部位更新穿戴的装备 */
  updateWearEquipByPos(pos: number, data?: any) {
    let childrenIndex = this._childrenIndexList[pos];
    let info = this.getEquipData(data, (a, b) => this._childrenIndexList[a.position] - this._childrenIndexList[b.position])[childrenIndex];
    if (info) {
      this.node.children[childrenIndex].getComponent(Goods).initEquip(info.uuid, {
        num: false,
        level: info.lv,
        stage: info.stage,
        gems: info.gems,
        type: SpriteType.equip,
        onClick: () => {
          let data1 = this.getCurSuitGems(data)
          let data2 = this.getGemsByPos(pos, data1).uniteId;
          GM.UIMgr.Open(UIEnum.UIWearEquipDetails, { data: data2, info, other: true, otherData: data } as any);
        }
      });
    }
  }

  initdata(data) {
    this.node.children.forEach((item, index) => {
      let pos = this._posList[index];
      this.updateWearEquipByPos(pos, data);

    });
  }

  getEquipData(data, sort: (a: EquipItemData, b: EquipItemData) => number) {

    let result: EquipItemData[] = [];
    let suitGems = data.equipInfo.optionMap[data.equipInfo.equip.optionId];
    Object.values(data.equipInfo.equipInfoMap).forEach((one: PB_t_EquipInfo) => {
      if (one && one.isUp) {
        const item = excel.Equip_Equip[one.posStage];
        const gemids = suitGems.gemMap[item.Position]?.uniteId || [];
        const gems = gemids.map(id => excel.Item_item[data.equipInfo.gemInfo[id]?.qualityId]?.Quality)
        result.push({
          uuid: one.uniteId,
          quality: excel.Equip_Recast[one.qualityNowId].Quality,
          position: item.Position,
          stage: item.stage,
          lv: excel.Equip_Forge[data.equipInfo.equipLvMap[item.Position]].level,
          goodsData: {
            id: one.posStage,
            num: 1,
          },
          gems,
        });
      }
    });
    return result.sort(sort);
  }

  getCurSuitGems(data) {
    return data.equipInfo.optionMap[data.equipInfo.equip.optionId];
  }

  getGemsByPos(pos: number, data) {
    return data.gemMap[pos];
  }
}