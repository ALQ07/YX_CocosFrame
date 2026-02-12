import { _decorator, Button, color, Component, Label, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import { pb } from 'db://assets/GM/Protobuf/pb';
import Utils from 'db://assets/GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;

@ccclass('SuperWeaponLvUp')
export class SuperWeaponLvUp extends Component {
  @property(Label)
  private Nowlv: Label;
  @property(Label)
  private Nextlv: Label;
  @property(Label)
  private NowAttr: Label;
  @property(Label)
  private NextAttr: Label;
  @property(Goods)
  private Cost1: Goods;
  @property(Goods)
  private Cost2: Goods;
  @property(Label)
  private Cost1Num: Label;
  @property(Label)
  private Cost2Num: Label;
  @property(Node)
  private LvUpBtn: Node;

  private id: number;
  private canLvUp: boolean = false;

  start() {
    this.LvUpBtn.on(Button.EventType.CLICK, this.onLvUp, this);
  }

  onLvUp() {
    if (this.canLvUp) {
      GM.Network.SendMsg(14201, { id: this.id }, (proto, data: pb.ISCResult) => {
        if (data.code == 0) {

        }
      }, this);
    } else {
      Utils.ShowTip('道具不足！');
    }
  }


  updateUI(id?: number) {
    if (id) {
      this.id = id;
    }
    const info = GM.player.ultraWeapon.ultraInfo.Get(this.id);
    const cfg = excel.UltraWeapon_UWBasic[this.id];
    const nowLv = excel.UltraWeapon_UWLevelUp[info.lv];
    const nextLv = excel.UltraWeapon_UWLevelUp[info.lv + 1];
    const Attr = excel.Attr_Attr[cfg.Attr];
    this.Nowlv.string = `${nowLv.ID}级`;
    this.NowAttr.string = `${Attr.name}  ${nowLv.HskillID}`;
    if (nextLv) {
      this.Nextlv.string = `${nextLv.ID}级`;
      this.NextAttr.string = `${Attr.name}  ${nextLv.HskillID}`;
      this.Cost1.node.parent.active = true;
      this.Cost2.node.parent.active = true;
      this.LvUpBtn.active = true;
      const costId1 = nowLv.Cost[0][0];
      const costId2 = nowLv.Cost[1][0];
      const num1 = GM.player.bagMap.Get(costId1)?.itemNum ?? 0;
      const num2 = GM.player.bagMap.Get(costId2)?.itemNum ?? 0;
      const cost1 = nowLv.Cost[0][1];
      const cost2 = nowLv.Cost[1][1];
      this.Cost1.init(costId1, { num: false });
      this.Cost1Num.string = `${num1}/${cost1}`;
      this.Cost1Num.color = num1 >= cost1 ? color('#ffffff') : color('#EE0000');
      this.Cost2.init(costId2, { num: false });
      this.Cost2Num.string = `${num2}/${cost2}`;
      this.Cost2Num.color = num2 >= cost2 ? color('#ffffff') : color('#EE0000');
      this.canLvUp = num1 >= cost1 && num2 >= cost2;
    } else {
      this.Nextlv.string = '已满级';
      this.NextAttr.string = '';
      this.Cost1.node.parent.active = false;
      this.Cost2.node.parent.active = false;
      this.LvUpBtn.active = false;
    }

  }
}


