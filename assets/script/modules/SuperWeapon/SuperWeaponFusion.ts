import { _decorator, Button, Component, Label, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import { pb } from 'db://assets/GM/Protobuf/pb';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
import { SuperWeapon } from './SuperWeapon';
const { ccclass, property } = _decorator;

@ccclass('SuperWeaponFusion')
export class SuperWeaponFusion extends Component {
  @property(SuperWeapon)
  private Weapon1: SuperWeapon;
  @property(SuperWeapon)
  private Weapon2: SuperWeapon;
  @property(SuperWeapon)
  private Weapon3: SuperWeapon;
  @property(SuperWeapon)
  private Weapon4: SuperWeapon;
  @property(Node)
  private None1: Node;
  @property(Node)
  private None2: Node;
  @property(Node)
  private None3: Node;
  @property(Node)
  private None4: Node;
  @property(Node)
  private Mix1: Node;
  @property(Node)
  private Mix2: Node;
  @property(Node)
  private TabBtns: Node;
  @property(Node)
  private Talent1: Node;
  @property(Node)
  private Talent2: Node;
  @property(Node)
  private Talent3: Node;
  @property(Node)
  private Talent4: Node;

  protected onLoad(): void {
    this.Weapon1.node.on(Button.EventType.CLICK, () => this.ToWear(1));
    this.Weapon2.node.on(Button.EventType.CLICK, () => this.ToWear(2));
    this.Weapon3.node.on(Button.EventType.CLICK, () => this.ToWear(3));
    this.Weapon4.node.on(Button.EventType.CLICK, () => this.ToWear(4));
    this.None1.on(Button.EventType.CLICK, () => this.ToWear(1));
    this.None2.on(Button.EventType.CLICK, () => this.ToWear(2));
    this.None3.on(Button.EventType.CLICK, () => this.ToWear(3));
    this.None4.on(Button.EventType.CLICK, () => this.ToWear(4));
    this.Mix1.on(Button.EventType.CLICK, () => this.ShowMix(1));
    this.Mix2.on(Button.EventType.CLICK, () => this.ShowMix(2));
    this.TabBtns.children.forEach((node, index) => {
      node.on(Button.EventType.CLICK, () => this.SwitchOption(index + 1));
    });

    GM.EventMgr.Listen([14202], (key, data) => {
      if (key == 'SuperWeapon_Update') {
        this.updateUI();
      }
    }, this);
  }

  start() {
    this.updateUI();
  }

  //更新UI
  private updateUI() {
    const curentOption: number = GM.player.ultraWeapon.option[0] ?? 1;
    const weapon1: number = GM.player.ultraWeapon.option[curentOption * 10 + 1] ?? 0;
    const weapon2: number = GM.player.ultraWeapon.option[curentOption * 10 + 2] ?? 0;
    const weapon3: number = GM.player.ultraWeapon.option[curentOption * 10 + 3] ?? 0;
    const weapon4: number = GM.player.ultraWeapon.option[curentOption * 10 + 4] ?? 0;
    if (weapon1) {
      this.Weapon1.node.active = true;
      this.None1.active = false;
      this.Talent1.active = true;
      this.Weapon1.init(weapon1);
      this.initTalent(this.Talent1, weapon1);
    } else {
      this.Weapon1.node.active = false;
      this.None1.active = true;
      this.Talent1.active = false;
    }
    if (weapon2) {
      this.Weapon2.node.active = true;
      this.None2.active = false;
      this.Talent2.active = true;
      this.Weapon2.init(weapon2);
      this.initTalent(this.Talent2, weapon2);
    } else {
      this.Weapon2.node.active = false;
      this.None2.active = true;
      this.Talent2.active = false;
    }
    if (weapon3) {
      this.Weapon3.node.active = true;
      this.None3.active = false;
      this.Talent3.active = true;
      this.Weapon3.init(weapon3);
      this.initTalent(this.Talent3, weapon3);
    } else {
      this.Weapon3.node.active = false;
      this.None3.active = true;
      this.Talent3.active = false;
    }
    if (weapon4) {
      this.Weapon4.node.active = true;
      this.None4.active = false;
      this.Talent4.active = true;
      this.Weapon4.init(weapon4);
      this.initTalent(this.Talent4, weapon4);
    } else {
      this.Weapon4.node.active = false;
      this.None4.active = true;
      this.Talent4.active = false;
    }
    this.initMix(this.Mix1, weapon1, weapon2);
    this.initMix(this.Mix2, weapon3, weapon4);
  }

  private initTalent(node: Node, weaponId: number) {
    const qualityBg = node.getChildByPath('quality_bg');
    const icon = node.getChildByPath('quality_bg/icon');
    const desc = node.getChildByPath('rd_dec').getComponent(Label);
    const info = excel.UltraWeapon_UWBasic[weaponId];
    const quality = excel.Quality_quality_QualityType[7][info.Quality];
    const star = GM.player.ultraWeapon.ultraInfo.Get(weaponId).star;
    const starCfg = excel.UltraWeapon_UWStarUp_UWID[info.UweaponID].find(item => item.Star == star);
    const starEffect = excel.UltraWeapon_UWEffect[starCfg.Gift];
    let talentDesc = starEffect.EffectDesc;
    starEffect.UweaponAttr.forEach(one => {
      talentDesc = talentDesc.replace('d%', `${(one[1] / 100).toFixed(2)}%`);
    });
    Utils.setSpriteFrame(qualityBg, quality.QualityBg, SpriteType.superWeaponQuality);
    Utils.setSpriteFrame(icon, info.UIcon, SpriteType.superWeaponIcon);
    desc.string = talentDesc;
  }

  //初始化混合技
  initMix(node: Node, id1: number, id2: number) {
    const bar = node.getChildByPath('bar');
    const light = node.getChildByPath('light');
    if (id1 && id2) {
      const mixSkill = Object.values(excel.UltraWeapon_UWSkill).find(item => item.LockCondtion.includes(id1) && item.LockCondtion.includes(id2));
      if (mixSkill) {
        bar.active = true;
        light.active = true;
        return;
      }
    }
    bar.active = false;
    light.active = false;
  }

  //切换方案
  private SwitchOption(option: number) {
    GM.Network.SendMsg(14203, { option: option }, (proto, data: pb.ISCResult) => {
      if (data.code == 0) {
        this.updateUI();
      }
    }, this);
  }

  //穿戴
  private ToWear(slot: number) {

  }

  //显示混合技
  private ShowMix(team: number) {

  }
}


