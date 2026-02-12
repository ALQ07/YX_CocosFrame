import { _decorator, Button, color, Component, Label, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import { pb } from 'db://assets/GM/Protobuf/pb';
import Utils from 'db://assets/GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;

@ccclass('SuperWeaponUnLock')
export class SuperWeaponUnLock extends Component {
  @property(Label)
  private AttrName: Label;
  @property(Label)
  private AttrValue: Label;
  @property(Label)
  private Talent: Label;
  @property(Label)
  private Skill: Label;
  @property(Goods)
  private Cost1: Goods;
  @property(Label)
  private Cost1Num: Label;
  @property(Goods)
  private Cost2: Goods;
  @property(Label)
  private Cost2Num: Label;
  @property(Node)
  private UnLockBtn: Node;

  private id: number;
  private canUnLock: boolean = false;

  start() {
    this.UnLockBtn.on(Button.EventType.CLICK, this.onUnLock, this);
  }

  onUnLock() {
    if (this.canUnLock) {
      GM.Network.SendMsg(14200, { id: this.id }, (proto, data: pb.ISCResult) => {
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
    const cfg = excel.UltraWeapon_UWBasic[this.id];
    const Attr = excel.Attr_Attr[cfg.Attr];
    const starCfg = excel.UltraWeapon_UWStarUp_UWID[this.id].find(item => item.Star == 1);
    const lvCfg = excel.UltraWeapon_UWLevelUp[0];
    const starEffect = excel.UltraWeapon_UWEffect[starCfg.Gift];
    const skillEffect = excel.UltraWeapon_UWEffect[starCfg.SkillUP];

    this.AttrName.string = Attr.name;
    this.AttrValue.string = `${(lvCfg.HskillID / 100).toFixed(2)}%`;
    let talentDesc = starEffect.EffectDesc;
    starEffect.UweaponAttr.forEach(one => {
      talentDesc = talentDesc.replace('d%', `${(one[1] / 100).toFixed(2)}%`);
    });
    this.Talent.string = talentDesc;
    let skillDesc = skillEffect.EffectDesc;
    skillEffect.UweaponAttr.forEach(one => {
      skillDesc = skillDesc.replace('d%', `${(one[1] / 100).toFixed(2)}%`);
    });
    this.Skill.string = skillDesc;

    const costId1 = cfg.CostItem[0][0];
    const costId2 = cfg.Chip_id;
    const num1 = GM.player.bagMap.Get(costId1)?.itemNum ?? 0;
    const num2 = GM.player.bagMap.Get(costId2)?.itemNum ?? 0;
    const cost1 = cfg.CostItem[0][1];
    const cost2 = cfg.CostChip;
    this.Cost1.init(costId1, { num: false });
    this.Cost1Num.string = `${num1}/${cost1}`;
    this.Cost1Num.color = num1 >= cost1 ? color('#ffffff') : color('#EE0000');
    this.Cost2.init(costId2, { num: false });
    this.Cost2Num.string = `${num2}/${cost2}`;
    this.Cost2Num.color = num2 >= cost2 ? color('#ffffff') : color('#EE0000');
    this.canUnLock = num1 >= cost1 || num2 >= cost2;
  }

}


