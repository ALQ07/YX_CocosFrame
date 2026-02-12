import { _decorator, Button, Component, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import { UIRuleUIArg } from '../agreement/UIRule';
const { ccclass, property } = _decorator;

@ccclass('UISuperWeaponMain')
export class UISuperWeaponMain extends Component {
  @property(Node)
  private CloseBtn: Node;
  @property(Node)
  private TipsBtn: Node;
  @property(Node)
  private ArmoryBtn: Node;
  @property(Node)
  private FusionBtn: Node;
  @property(Node)
  private ArmoryPanel: Node;
  @property(Node)
  private FusionPanel: Node;

  start() {
    this.CloseBtn.on(Button.EventType.CLICK, this.onClose, this);
    this.TipsBtn.on(Button.EventType.CLICK, this.showTips, this);
    this.ArmoryBtn.on(Button.EventType.CLICK, this.onArmory, this);
    this.FusionBtn.on(Button.EventType.CLICK, this.onFusion, this);
    this.onArmory();
  }

  showTips() {
    GM.UIMgr.Open(UIEnum.UIRule, {
      title: excel.Message_mes[120011].message_zh_CN,
      text: excel.Message_mes[130011].message_zh_CN,
    } as UIRuleUIArg)
  }

  onClose() {
    GM.UIMgr.Close(this.node);
  }

  onArmory() {
    this.ArmoryPanel.active = true;
    this.FusionPanel.active = false;
    this.ArmoryBtn.getChildByPath('rd_active').active = true;
    this.FusionBtn.getChildByPath('rd_active').active = false;
  }

  onFusion() {
    this.ArmoryPanel.active = false;
    this.FusionPanel.active = true;
    this.ArmoryBtn.getChildByPath('rd_active').active = false;
    this.FusionBtn.getChildByPath('rd_active').active = true;
  }
}


