import { _decorator, Button, Component, instantiate, Node } from 'cc';
import GM from 'db://assets/GM/GM';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { SuperWeapon } from './SuperWeapon';
const { ccclass, property } = _decorator;

@ccclass('SuperWeaponArmory')
export class SuperWeaponArmory extends Component {
  @property(Node)
  private List: Node;
  @property(Node)
  private SuitBtn: Node;

  start() {
    this.SuitBtn.on(Button.EventType.CLICK, this.onSuit, this);
    this.updateList();
  }

  onSuit() {
    GM.UIMgr.Open(UIEnum.UISuperWeaponSuit);
  }

  updateList() {
    const list = getSortList();
    list.forEach((item, index) => {
      const line = Math.floor(index / 3);
      const col = index % 3;
      let row = this.List.children[line];
      if (!row) {
        row = instantiate(this.List.children[0]);
        row.parent = this.List;
      }
      // 先将每行所有子项设为不可见
      if (col == 0) {
        row.getChildByName('rd_weapons').children.forEach((child) => {
          child.active = false;
        });
      }
      const one = row.getChildByName('rd_weapons').children[col];
      one.active = true;
      const superWeapon = one.getComponent(SuperWeapon);
      superWeapon.init(item.UweaponID);
    })
  }
}

export function getSortList() {
  const list = Object.values(excel.UltraWeapon_UWBasic).sort((a, b) => {
    const active_a = GM.player.ultraWeapon.ultraInfo.Get(a.UweaponID).activate;
    const active_b = GM.player.ultraWeapon.ultraInfo.Get(b.UweaponID).activate;
    if (active_a != active_b) {
      return active_b - active_a;
    }
    if (active_a == 1 && active_b == 1 && a.Quality != b.Quality) {
      return b.Quality - a.Quality;
    }
    return a.Order - b.Order;
  });
  return list;
}