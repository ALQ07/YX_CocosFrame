import { _decorator, Button, Component, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIEquipmentMain')
export class UIEquipmentMain extends Component {
  private forgeBtn: Node = null;
  /**枪械按钮 */
  private gunBtn: Node = null;
  private optionOne: Node = null;
  private optionTwo: Node = null;
  private optionThree: Node = null;
  private btn: Node[] = [];
  private gemBtn: Node = null;
  private soldierBtn: Node = null;
  private playerSkinBtn: Node = null;
  private suitBtn: Node = null;
  private suitStageLabel: Label = null;
  private mechaBtn: Node = null;
  private prwerBtn: Node = null;
  private powerAtkLbel: Label = null;
  private spearModel: Node = null;

  protected onLoad(): void {
    this.initNode();
    this.initEvent();
  }

  start() {
    this.updateSuit();
    this.updataAtk()
    this.showSpearSpine()
  }

  update(deltaTime: number) { }

  initNode() {
    let utils = CocosUtils.getInstance();
    this.forgeBtn = utils.getObj('main/btn_forging', this.node);
    this.gunBtn = utils.getObj('main/btn_group-001/btn_002', this.node);
    this.gemBtn = utils.getObj('main/btn_group-001/btn_006', this.node);
    this.soldierBtn = utils.getObj('main/btn_group-001/btn_003', this.node);
    this.suitBtn = utils.getObj('main/btn_group-001/btn_005', this.node);
    this.suitStageLabel = utils.getObj('main/btn_group-001/btn_005/Label', this.node, Label);
    this.powerAtkLbel = utils.getObj('main/PlayerPanel/power/rd_txt_power', this.node, Label);
    this.playerSkinBtn = utils.getObj('main/btn_group-001/btn_001', this.node);
    this.mechaBtn = utils.getObj('main/btn_group-001/btn_004', this.node);
    this.optionOne = utils.getObj('main/btn_group-002/btn_1', this.node);
    this.optionTwo = utils.getObj('main/btn_group-002/btn_2', this.node);
    this.optionThree = utils.getObj('main/btn_group-002/btn_3', this.node);
    this.prwerBtn = utils.getObj('main/PlayerPanel/power/Sprite', this.node);
    this.spearModel = utils.getObj('main/PlayerPanel/spearModel', this.node);

  }

  initEvent() {
    this.forgeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Open(UIEnum.UIEquipmentForge) }, this);
    this.gunBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Open(UIEnum.UISpearMain) }, this);
    this.gemBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Open(UIEnum.UIGemAttrsDetails) }, this);
    this.soldierBtn.on(Button.EventType.CLICK, () => {
      const data = GM.player.playerInfo
      const cfg = excel.Fuction_function[25]
      if (data.level < cfg.condition_num[0]) {
        const mesCfg = excel.Message_mes[100010]
        Utils.ShowTip(mesCfg.message_zh_CN.replace('%d', cfg.condition_num[0].toString()))
        return
      }
      GM.UIMgr.Open(UIEnum.UISoldiermain)
    }, this);
    this.suitBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Open(UIEnum.UIEquipmentSuitDetail) }, this);
    this.mechaBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Open(UIEnum.UIMechaMain) }, this);
    this.playerSkinBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Open(UIEnum.UIPlayerSkin) }, this);
    this.optionOne.on(Button.EventType.CLICK, this.changeOption.bind(this, 1), this);
    this.optionTwo.on(Button.EventType.CLICK, this.changeOption.bind(this, 2), this);
    this.optionThree.on(Button.EventType.CLICK, this.changeOption.bind(this, 3), this);
    this.btn = [this.optionOne.getChildByName("check"), this.optionTwo.getChildByName("check"), this.optionThree.getChildByName("check")]
    this.prwerBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Open(UIEnum.UIAttrShow) }, this);
    GM.EventMgr.Listen(["player.equipSystem.equipIdMap.*", "player.equipSystem.equipInfoMap.*", 'player.equipSystem.equipInfoMap.*.posStage'], (proto, data: any) => {      //监听过关
      this.updateSuit();
    }, this);
    GM.EventMgr.Listen(["player.attrMap.*.value"], (proto, data: any) => {      //监听过关
      this.updataAtk();
    }, this);
    GM.EventMgr.Listen([10750], (proto, data: any) => {      //监听过关
      this.showSpearSpine();
    }, this);
  }

  changeOption(index: number) {
    if (index != this._lastIndex) {
      GM.Network.SendMsg(10710, { optionId: index }, (proto, data: any) => {
        if (data.code == 0) {
          for (let i = 0; i < this.btn.length; i++) {
            if (i + 1 == index) {
              this.btn[i].active = true;
            } else {
              this.btn[i].active = false;
            }
          }
          Utils.ShowTip('更换方案成功');
        }
      }, this);
    }
    this._lastIndex = index;
  }

  updataAtk() {
    const sceneInfo = GM.player.attrMap
    let power = sceneInfo[102].value ? sceneInfo[102].value : 0;
    this.powerAtkLbel.string = `${power}`;
  }

  updateSuit() {
    this.suitStageLabel.string = `${GM.player.equipSystem.getLeastStage()}阶`;
  }

  showSpearSpine() {
    let spearId = GM.player.spearTrainingList[1] == 0 ? 999999 : GM.player.spearTrainingList[1];
    let spearCfg = excel.Spear_SpearSkin[spearId];
    let spearResCfg = excel.Spear_SkinRes[spearCfg.Skin_id]//武器配置表
    Utils.setSpriteFrame(this.spearModel, spearResCfg.ModelShowRes, SpriteType.spearShow);
    // GM.ResMgr.Res.load("UI/Spear/ModelShow/" + spearCfg.ModelShowRes, Prefab, (err: Error, prefab) => {
    //     let monster = instantiate(prefab);
    //     // monster.setScale(bossInfo.Scale / 100, bossInfo.Scale / 100)
    //     monster.setPosition(0, 0, 0);
    //     this.spearModel.removeAllChildren();
    //     this.spearModel.addChild(monster);
    // })
  }

  private _lastIndex: number;
}


