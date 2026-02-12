import { _decorator, Button, Component, error, Label, Node, Sprite, SpriteFrame, Toggle } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

export interface ConfirmConfig {
  txt?: string;
  toggleTxt?: string;
  confirmTxt?: string;
  cancelTxt?: string;
  title?: string;
  itemData?: { id: number, name: string, num: number }
  onConfirm?: (isChecked?: boolean) => void;
  onCancel?: (isChecked?: boolean) => void;
  onClose?: () => void;
  canClose?: boolean;
  showCancel?: boolean;
  showClose?: boolean;
}

@ccclass('UIConfirm')
export class UIConfirm extends Component {
  private Title: Label;
  protected Txt: Label;
  protected ConfirmBtn: Node;
  protected CancelBtn: Node;
  protected ConfirmBtnTxt: Label;
  protected CancelBtnTxt: Label;
  protected CloseBtn: Node;
  protected BuyGoods: Node;
  protected GoodsIcon: Sprite;
  protected GoodsNum: Label;
  protected NewGood: Label;
  protected ToggleComp: Toggle;
  protected Toggle1Comp: Toggle;
  protected ToggleText: Label;
  protected Layout: Node;
  protected Btm: Node;
  protected Content: Node;

  protected goods_num_format: string;
  protected new_goods_format: string;
  protected options: ConfirmConfig;
  protected get ToggleValue() {
    return this.ToggleComp.isChecked;
  }


  onLoad() {
    this.options = this.node.getComponent(UIComponent).arg;
    this.CloseBtn = this.node.getChildByPath('bg/btn_close');
    this.ConfirmBtn = this.node.getChildByPath('Layout/btn_confirm');
    this.CancelBtn = this.node.getChildByPath('Layout/btn_cancel');
    this.ConfirmBtnTxt = this.node.getChildByPath('Layout/btn_confirm/Label').getComponent(Label);
    this.CancelBtnTxt = this.node.getChildByPath('Layout/btn_cancel/Label').getComponent(Label);
    this.Title = this.node.getChildByPath('bg/BackTitle02_CM/title').getComponent(Label);
    this.Content = this.node.getChildByPath('content');
    this.Layout = this.node.getChildByPath('content/Layout');
    this.Txt = this.node.getChildByPath('content/text').getComponent(Label);
    this.BuyGoods = this.node.getChildByPath('content/buy_goods');
    this.GoodsIcon = this.node.getChildByPath('content/buy_goods/top/goods_icon').getComponent(Sprite);
    this.GoodsNum = this.node.getChildByPath('content/buy_goods/top/goods_num').getComponent(Label);
    this.NewGood = this.node.getChildByPath('content/buy_goods/new_goods').getComponent(Label);
    this.Btm = this.node.getChildByPath('content/btm');
    this.ToggleComp = this.node.getChildByPath('content/btm/Toggle').getComponent(Toggle);
    this.ToggleText = this.node.getChildByPath('content/btm/Label').getComponent(Label);

    this.goods_num_format = this.GoodsNum.string;
    this.new_goods_format = this.NewGood.string;

    this.CloseBtn.on(Button.EventType.CLICK, this.close, this);
    this.CancelBtn.on(Button.EventType.CLICK, this.close, this);
    this.ConfirmBtn.on(Button.EventType.CLICK, this.close, this);
    this.ToggleComp.node.on('toggle', this.isToggle, this);

  }

  start(): void {
    const storedValue = Utils.getLocalDataByUid('uiConfirmToggle', GM.player?.playerInfo?.uid.toString());
    if (storedValue) {
      this.close();
      return;
    }
    if (this.options.confirmTxt) {
      this.ConfirmBtnTxt.string = this.options.confirmTxt;
    }
    if (this.options.cancelTxt) {
      this.CancelBtnTxt.string = this.options.cancelTxt;
    }
    this.Btm.active = !!this.options.toggleTxt;
    if (this.Btm.active) {
      this.ToggleText.string = this.options.toggleTxt; // 必须传入toggleTxt参数
    }
    this.CancelBtn.active = this.options.showCancel;
    this.CloseBtn.active = this.options.showClose;

    if (this.options.title) {
      this.Title.string = this.options.title;
    }

    if (this.options.txt) {
      this.Txt.node.active = true;
      this.Txt.string = this.options.txt;
    }
    if (this.options.itemData) {
      this.Txt.node.active = false;
      this.BuyGoods.active = true;
      this.GoodsNum.string = this.goods_num_format.replace('%d', this.options.itemData.num.toString());
      this.NewGood.string = this.new_goods_format.replace('%s', this.options.itemData.name);
      const img = excel.Item_item[this.options.itemData.id].Icon;
      if (img) {
        GM.ResMgr.Res.load(`${img}/spriteFrame`, SpriteFrame, (err, spriteframe: SpriteFrame) => {
          if (err) {
            error(err);
            return;
          }
          if (!this.isValid) {
            return;
          }
          if (this.GoodsIcon) {
            this.GoodsIcon.spriteFrame = spriteframe;
          }
          if (this.options.itemData.id) {
            this.Layout.getChildByPath('icon').getComponent(Sprite).spriteFrame = spriteframe;
          }
        });
      }
      if (this.options.itemData.id) {
        //this.Layout.active = true;
        const diamond = GM.player.bagMap[this.options.itemData.id]?.itemNum as number || 0;
        //this.Layout.getChildByPath('need').getComponent(Label).string = `${goodsNum}/`;
        this.Layout.getChildByPath('now').getComponent(Label).string = `${diamond}/${this.options.itemData.num}`;
        // if (this.options.itemData.num <= diamond) {
        //     this.Layout.getChildByPath('now').getComponent(Label).color = math.color(excel.function_costnumcolor[1].Color);
        // } else {
        //     this.Layout.getChildByPath('now').getComponent(Label).color = math.color(excel.function_costnumcolor[2].Color);
        // }
      }
    }
    if (this.options.onConfirm) {
      this.ConfirmBtn.on(Button.EventType.CLICK, () => this.options.onConfirm(this.ToggleValue), this);
    }
    if (this.options.onCancel) {
      this.CancelBtn.on(Button.EventType.CLICK, () => this.options.onCancel(this.ToggleValue), this);
    }
  }

  close() {
    if (this.options.canClose === false) return;
    if (this.options.onClose) {
      this.options.onClose();
    }
    GM.UIMgr.Close(this.node);
  }

  isToggle(toggle: Toggle) {
    Utils.setLocalDataByUid('uiConfirmToggle', GM.player.playerInfo.uid.toString(), toggle.isChecked);
  }
}
