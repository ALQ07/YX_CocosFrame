import { _decorator, Button, Component, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;
//**分解奖励提示弹窗 */
@ccclass('UIEuipDecompseTip')
export class UIEuipDecompseTip extends Component {
  private decomposeBtn: Node = null;
  private closeBtn: Node = null;
  private goodsNode: Node = null;

  protected onLoad(): void {
    this.initNode();
    this._equipId = this.node.getComponent(UIComponent).arg;
    this.decomposeBtn.on(Button.EventType.CLICK, this.onDecompose, this);
    this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this);
  }
  start() {
    this.updateUI();
  }


  initNode() {
    this.decomposeBtn = this.node.getChildByPath('bg/btn_fenjie');
    this.closeBtn = this.node.getChildByPath('bg/btn_close');
    this.goodsNode = this.node.getChildByPath('bg/ScrollView/view/content/Goods');
  }

  updateUI() {
    let goodId = 2007;
    let decomposeNum = this.getDecomposeNum(this._equipId);     //分解材料数量
    let backNum = this.getBackNum(this._equipId);     //已升品的数量
    this.goodsNode.getComponent(Goods).init(goodId, { num: Math.floor(decomposeNum + backNum * excel.Constant_constant[13].Value2) });
  }


  onDecompose() {
    GM.Network.SendMsg(10701, { equipIds: [this._equipId] }, (proto, data: any) => {
      if (data.code == 0) {
        //奖励材料界面              
        GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
        GM.UIMgr.Close(this.node);
      }
    }, this);
  }

  /**获取返还锻造石数量 */
  getBackNum(equipId: number) {
    let sum = 0;
    let temp = GM.player.equipSystem.equipInfoMap;
    const info = temp.Get(equipId);
    if (info.qualityInitId !== info.qualityNowId) {
      let id = info.qualityInitId + 1;
      while (id <= info.qualityNowId) {
        sum += excel.Equip_Recast[id].Q_Cost[0][1];
      }
    }
    return sum;
  }

  /**获取分解材料数量 */
  getDecomposeNum(equipId: number) {
    let sum = 0;
    let temp = GM.player.equipSystem.equipInfoMap;
    const info = temp.Get(equipId);
    sum += excel.Equip_Recast[info.qualityInitId].SchemeID[0][1];
    return sum;
  }

  private _equipId: number;       //分解的装备实体id
}


