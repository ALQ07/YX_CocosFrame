import { _decorator, Button, Component, Label, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import { UIComponent } from 'db://assets/GM/UIMgr/UIComponent';
import { initModel, initStars } from './SuperWeapon';
import { SuperWeaponLvUp } from './SuperWeaponLvUp';
import { SuperWeaponStarUp } from './SuperWeaponStarUp';
import { SuperWeaponUnLock } from './SuperWeaponUnLock';
const { ccclass, property } = _decorator;

@ccclass('UISuperWeaponUp')
export class UISuperWeaponUp extends Component {
  @property(Node)
  private CloseBtn: Node;
  @property(Node)
  private LeftBtn: Node;
  @property(Node)
  private RightBtn: Node;
  @property(Node)
  private Model: Node;
  @property(Label)
  private Name: Label;
  @property(Node)
  private Stars: Node;
  @property(Node)
  private UnLockPanel: Node;
  @property(Node)
  private LvUpPanel: Node;
  @property(Node)
  private LvUpBtn: Node;
  @property(Node)
  private StarUpPanel: Node;
  @property(Node)
  private StarUpBtn: Node;

  private id: number;
  private list: excel.IUltraWeapon_UWBasicRow[];

  start() {
    this.id = this.node.getComponent(UIComponent).arg.id;
    this.CloseBtn.on(Button.EventType.CLICK, () => GM.UIMgr.Close(this.node));
    this.LeftBtn.on(Button.EventType.CLICK, this.onLeft, this);
    this.RightBtn.on(Button.EventType.CLICK, this.onRight, this);
    this.LvUpBtn.on(Button.EventType.CLICK, this.showLvUp, this);
    this.StarUpBtn.on(Button.EventType.CLICK, this.showStarUp, this);
    this.updateUI();
    GM.EventMgr.Listen([14200, 14201], () => {
      this.updateUI();
    }, this);
  }

  onLeft() {
    const index = this.list.findIndex(item => item.UweaponID == this.id);
    this.id = this.list[Math.max(0, index - 1)].UweaponID;
    this.updateUI();
  }

  onRight() {
    const index = this.list.findIndex(item => item.UweaponID == this.id);
    this.id = this.list[Math.min(this.list.length - 1, index + 1)].UweaponID;
    this.updateUI();
  }

  updateUI() {
    // this.list = getSortList();
    const cfg = excel.UltraWeapon_UWBasic[this.id];
    this.Name.string = cfg.Name;
    const info = GM.player.ultraWeapon.ultraInfo.Get(cfg.UweaponID);
    initModel(this.Model, cfg.ModelRes);
    initStars(this.Stars, info.star);
    if (info.activate) {
      this.showLvUp();
    } else {
      this.showUnLock();
    }
  }

  private showUnLock() {
    this.UnLockPanel.active = true;
    this.LvUpPanel.active = false;
    this.StarUpPanel.active = false;
    this.LvUpBtn.parent.parent.active = false;
    this.UnLockPanel.getComponent(SuperWeaponUnLock).updateUI(this.id);
  }

  private showLvUp() {
    this.UnLockPanel.active = false;
    this.LvUpBtn.parent.parent.active = true;
    this.LvUpPanel.active = true;
    this.LvUpBtn.getChildByName('rd_check').active = true;
    this.StarUpPanel.active = false;
    this.StarUpBtn.getChildByName('rd_check').active = false;
    this.LvUpPanel.getComponent(SuperWeaponLvUp).updateUI(this.id);
  }

  private showStarUp() {
    this.UnLockPanel.active = false;
    this.LvUpBtn.parent.parent.active = true;
    this.LvUpPanel.active = false;
    this.LvUpBtn.getChildByName('rd_check').active = false;
    this.StarUpPanel.active = true;
    this.StarUpBtn.getChildByName('rd_check').active = true;
    this.StarUpPanel.getComponent(SuperWeaponStarUp).updateUI(this.id);
  }

}


