import { _decorator, Color, Component, instantiate, Label, Node, Prefab, sp, Sprite } from 'cc';
import GM from 'db://assets/GM/GM';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

@ccclass('SuperWeapon')
export class SuperWeapon extends Component {
  @property(Label)
  private Name: Label;
  @property(Sprite)
  private SkillIcon: Sprite;
  @property(Node)
  private Active: Node;
  @property(Node)
  private Equiped: Node;
  @property(Node)
  private Stars: Node;
  @property(Node)
  private QualityBg: Node;
  @property(Node)
  private Model: Node;
  @property(Color)
  private NameGray: Color = null;
  @property(Color)
  private ModelGray: Color = null;

  onLoad() {
  }

  init(id: number) {
    const cfg = excel.UltraWeapon_UWBasic[id];
    const skillCfg = excel.Core_Core[cfg.skill];
    const qualityCfg = excel.Quality_quality[`${7000 + cfg.Quality}`];
    const info = GM.player.ultraWeapon.ultraInfo.Get(id);
    const chipNum = GM.player.bagMap.Get(cfg.Chip_id).itemNum;
    const op: number = GM.player.ultraWeapon.option[0] ?? 1;
    const isActive = !!info.activate;
    const isEquiped = !!op[cfg.UweaponID];
    this.Name.string = cfg.Name;
    this.Active.active = !isActive && chipNum >= cfg.CostChip;
    this.Equiped.active = isEquiped;
    this.Name.color = isActive ? Color.WHITE : this.NameGray;
    this.SkillIcon.grayscale = !isActive;
    Utils.setSpriteFrame(this.SkillIcon, skillCfg.Res, SpriteType.skill);
    Utils.setSpriteFrame(this.QualityBg, qualityCfg.QuityBigPic, SpriteType.superWeaponQuality);
    initModel(this.Model, cfg.ModelRes);
    if (this.Model.children.length > 0) {
      this.Model.children[0].getComponent(sp.Skeleton).color = isActive ? Color.WHITE : this.ModelGray;
    }
    initStars(this.Stars, info.star);
    this.node.off(Node.EventType.TOUCH_END);
    this.node.on(Node.EventType.TOUCH_END, () => {
      GM.UIMgr.Open(UIEnum.UISuperWeaponUp, {
        id: cfg.UweaponID,
      } as any);
    });
  }
}

export function initModel(node: Node, res: string) {
  GM.ResMgr.Res.load(res, Prefab, (err, prefab) => {
    if (err) {
      console.error(err);
      return;
    }
    const model = instantiate(prefab);
    node.addChild(model);
  });
}

export function initStars(Stars: Node, star: number) {
  for (let i = 0; i < Stars.children.length; i++) {
    let stage = Math.floor(star / 5);
    const num = star % 5;
    if (i < num) {
      stage += 1;
    }
    let temp = Stars.children[i];
    if (stage === 0) {
      Utils.setSpriteFrame(temp, 'modules/SuperWeapon/texture/icon_空星星32x32');
    }
    if (stage === 1) {
      Utils.setSpriteFrame(temp, 'modules/SuperWeapon/texture/icon_星星32x32');
    }
    if (stage === 2) {
      Utils.setSpriteFrame(temp, 'modules/SuperWeapon/texture/icon_紫星星');
    }
  }
}