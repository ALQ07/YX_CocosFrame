import { _decorator, Button, Component, instantiate, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
const { ccclass, property } = _decorator;

@ccclass('UISuperWeaponAssemble')
export class UISuperWeaponAssemble extends Component {
  @property(Node)
  private CloseBtn: Node;
  @property(Node)
  private WaerBtn: Node;
  @property(Node)
  private DownBtn: Node;
  @property(Node)
  private List: Node;

  private selectIndex: number = 0;

  onLoad() {
    this.CloseBtn.on(Button.EventType.CLICK, () => GM.UIMgr.Close(this.node), this);
    this.WaerBtn.on(Button.EventType.CLICK, this.weaponOn, this);
    this.DownBtn.on(Button.EventType.CLICK, this.weaponOff, this);
  }

  private weaponOn() {

  }

  private weaponOff() {

  }

  private updateUI() {
    Object.values(excel.UltraWeapon_UWBasic).forEach((one, index) => {
      let node = this.List.children[index];
      if (!node) {
        node = instantiate(this.List.children[0]);
        node.parent = this.List;
      }
      this.initItem(node, one);
    })
  }

  private initItem(node: Node, weapon: excel.IUltraWeapon_UWBasicRow) {

  }
}