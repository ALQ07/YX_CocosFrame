import { _decorator, Button, color, Component, Label, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import { pb } from 'db://assets/GM/Protobuf/pb';
import Utils from 'db://assets/GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
import { initStars } from './SuperWeapon';
const { ccclass, property } = _decorator;

@ccclass('SuperWeaponStarUp')
export class SuperWeaponStarUp extends Component {
  @property(Node)
  private NowStars: Node;
  @property(Node)
  private NextStars: Node;
  @property(Label)
  private NowAttr: Label;
  @property(Label)
  private NextAttr: Label;
  @property(Node)
  private TalentTips: Node;
  @property(Node)
  private TalentEffect: Node;
  @property(Node)
  private SkillTips: Node;
  @property(Node)
  private SkillEffect: Node;
  @property(Goods)
  private Cost: Goods;
  @property(Label)
  private CostNum: Label;
  @property(Node)
  private StarUpBtn: Node;

  private id: number;
  private canStarUp: boolean = false;

  start() {
    this.StarUpBtn.on(Button.EventType.CLICK, this.onStarUp, this);
  }

  onStarUp() {
    if (this.canStarUp) {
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
    const info = GM.player.ultraWeapon.ultraInfo.Get(this.id);
    const cfg = excel.UltraWeapon_UWBasic[this.id];
    const nowStar = excel.UltraWeapon_UWStarUp_UWID[this.id].find(one => one.Star == info.star);
    const nextStar = excel.UltraWeapon_UWStarUp_UWID[this.id].find(one => one.Star == info.star + 1);
    const Attr = excel.Attr_Attr[102];
    if (nextStar) {
      initStars(this.NowStars, nowStar.Star);
      initStars(this.NextStars, nextStar.Star);
      this.NowAttr.string = `${Attr.name}  ${nowStar.AddAttr}`;
      this.NextAttr.string = `${Attr.name}  ${nextStar.AddAttr}`;
      const costId = cfg.Chip_id;
      const num = GM.player.bagMap.Get(costId).itemNum;
      const cost = nowStar.Cost;
      this.Cost.init(costId, { num: false });
      this.CostNum.string = `${num}/${cost}`;
      this.canStarUp = num >= cost;
      this.CostNum.color = num >= cost ? color('#ffffff') : color('#EE0000');
      this.Cost.node.parent.active = true;
      this.StarUpBtn.active = true;
    } else {
      initStars(this.NowStars, nowStar.Star);
      initStars(this.NextStars, nowStar.Star);
      this.NowAttr.string = `${Attr.name}  ${nowStar.AddAttr}`;
      this.NextAttr.string = `${Attr.name}  ${nowStar.AddAttr}`;
      this.Cost.node.parent.active = false;
      this.StarUpBtn.active = false;
    }
    const star = nextStar ?? nowStar;
    if (cfg.Quality > 4) {
      this.TalentEffect.parent.active = true;
      this.SkillEffect.parent.active = true;
      const talentEffect = [excel.UltraWeapon_UWEffect[star.Gift]];
      let skillEffect: excel.IUltraWeapon_UWEffectRow[] = [];
      excel.UltraWeapon_UWStarUp_UWID[this.id].forEach((item) => {
        if (item.Star <= star.Star && item.SkillUP) {
          skillEffect.push(excel.UltraWeapon_UWEffect[item.SkillUP]);
        }
      });
      this.TalentEffect.children.forEach((item, index) => {
        const effect = talentEffect[index];
        if (effect) {
          item.active = true;
          let talentDesc = effect.EffectDesc;
          effect.UweaponAttr.forEach(one => {
            talentDesc = talentDesc.replace('d%', `${(one[1] / 100).toFixed(2)}%`);
          });
          item.getComponent(Label).string = talentDesc;
        } else {
          item.active = false;
        }
      });
      this.SkillEffect.children.forEach((item, index) => {
        const effect = skillEffect[index];
        if (effect) {
          item.active = true;
          let skillDesc = effect.EffectDesc;
          effect.UweaponAttr.forEach(one => {
            skillDesc = skillDesc.replace('d%', `${(one[1] / 100).toFixed(2)}%`);
          });
          item.getComponent(Label).string = skillDesc;
        } else {
          item.active = false;
        }
      });
    } else {
      this.TalentEffect.parent.active = false;
      this.SkillEffect.parent.active = false;
    }
  }
}