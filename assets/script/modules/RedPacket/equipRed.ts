import { _decorator, macro, tween, Vec3 } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_ArrayAttr } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_ArrayAttr';
import { PB_t_EquipInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_EquipInfo';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import GM from '../../../GM/GM';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
const { ccclass, property } = _decorator;

@ccclass('equipRed')
export class equipRed extends RedPointBase {
  private primePos: Vec3;
  constructor() {
    super();
    this.type = eRedPointType.Normal;
    this.redName = "RedWallUp";
    this.list = ['player.equipSystem.equipIdMap.*'];
  }
  protected onLoad(): void {
    this.primePos = this.node.getPosition();

  }
  public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
    let equip1: PB_t_EquipInfo = GM.player.equipSystem.equipInfoMap[this.id];
    if (!equip1) {
      return 0;
    }
    let info1: excel.IEquip_EquipRow = excel.Equip_Equip[equip1.posStage];
    let cfg1: excel.IEquip_RecastRow = excel.Equip_Recast[equip1.qualityNowId];
    let equip2: PB_t_EquipInfo = GM.player.equipSystem.equipInfoMap.Get(GM.player.equipSystem.equipIdMap[info1.Position]);
    let cfg2: excel.IEquip_RecastRow = excel.Equip_Recast[equip2.qualityNowId];
    //待装备属性
    let attack1: number = equip1.getBaseAttr()[0].value;
    //已装备属性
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
      this.unscheduleAllCallbacks();
      this.node.setPosition(this.primePos)
      this.playarrow();
      return 1;
    } else if (cfg1.id > cfg2.id) {
      this.unscheduleAllCallbacks();
      this.node.setPosition(this.primePos)
      this.playarrow();
      return 1;
    }
    this.unscheduleAllCallbacks();
    return 0;
  }
  private playarrow() {

    // this.arrow.active = true;
    // 获取节点的初始位置
    let post = this.node.getPosition();
    let post2 = this.node.getPosition();
    post.y += 15;
    //post2.y -= 15;
    tween(this.node)
      .to(0.5, { position: post }, { easing: 'sineInOut' })
      .call(() => {
        // 动画完成一半时调用，准备移动到下方
        tween(this.node)
          .to(0.5, { position: post2 }, { easing: 'sineInOut' })
          .start(); // 开始下半部分的动画，并设置为循环
      }).start(); // 开始上半部分的动画
    this.schedule(() => {
      // 创建一个 tween 动作，将节点移动到上方
      this.node.setPosition(this.primePos);
      tween(this.node)
        .to(0.5, { position: post }, { easing: 'sineInOut' })
        .call(() => {
          // 动画完成一半时调用，准备移动到下方
          tween(this.node)
            .to(0.5, { position: post2 }, { easing: 'sineInOut' })
            .start(); // 开始下半部分的动画，并设置为循环
        }).start(); // 开始上半部分的动画
    }, 1, macro.REPEAT_FOREVER, 1);
  }
}



