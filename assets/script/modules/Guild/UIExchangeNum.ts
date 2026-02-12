import { _decorator, Button, Component, EditBox, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;

@ccclass('UIExchangeNum')
export class UIExchangeNum extends Component {
    private CloseBtn: Node;
    private Goods: Node;
    private Times: Label;
    private DownBtn: Node;
    private UpBtn: Node;
    private BuyNum: EditBox;
    private SureBtn: Node;
    private number_format: string;

    private nowNumber: number;
    private needNumber: number;

    private ItemDate: number;
    private MaxNumber: number;
    private MinNumber: number = 1; //最小值默认是1
    private NowBuy: number = 1; //当前购买的数量,默认是1

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.Goods = this.node.getChildByPath('bg/bg/Goods');
        this.Times = this.node.getChildByPath('bg/bg/times').getComponent(Label);
        this.DownBtn = this.node.getChildByPath('bg/bg/lose');
        this.UpBtn = this.node.getChildByPath('bg/bg/add');
        this.BuyNum = this.node.getChildByPath('bg/bg/buyNums').getComponent(EditBox);
        this.SureBtn = this.node.getChildByPath('btn_sure');
        this.number_format = this.Times.string;

        this.CloseBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        }, this);

        this.ItemDate = this.node.getComponent(UIComponent).arg;
        this.SureBtn.on(Button.EventType.CLICK, () => {
            GM.EventMgr.Emit('ExchangeNum', { num: this.NowBuy });
            GM.UIMgr.Close(this.node);
        }, this);

        this.DownBtn.on(Button.EventType.CLICK, () => {
            this.NowBuy--;
            this.updateUI();
        }, this);

        this.UpBtn.on(Button.EventType.CLICK, () => {
            this.NowBuy++;
            this.updateUI();
        }, this);
        this.node.getChildByPath("bg/bg/btn_max").on(Button.EventType.CLICK, () => {
            this.NowBuy = this.MaxNumber;
            this.updateUI();
        }, this);
        this.BuyNum.node.on('text-changed', this.onEditBoxChanged, this);

        this.MaxNumber = excel.Alliance_constant[46].Value1;

    }

    protected start(): void {
        this.updateGoods();
        this.updateUI();
    }

    private updateUI() {
        this.updateGoods();
        this.updateNumber();
        this.updateButtn();
    }

    //刷新道具信息
    private updateGoods() {
        this.Goods.getComponent(Goods).init(this.ItemDate, { num: excel.Alliance_constant[47].Value1 * this.NowBuy });
        this.Times.string = this.number_format.replace('%d', this.NowBuy.toString());
    }

    //刷新道具数量
    private updateNumber() {
        this.BuyNum.string = this.NowBuy.toString();
    }

    //刷新按钮状态
    private updateButtn() {
        if (this.NowBuy == this.MaxNumber) {
            this.UpBtn.getComponent(Sprite).grayscale = true;
            this.UpBtn.getComponent(Button).enabled = false;
        } else {
            this.UpBtn.getComponent(Sprite).grayscale = false;
            this.UpBtn.getComponent(Button).enabled = true;
        }
        if (this.NowBuy == this.MinNumber) {
            this.DownBtn.getComponent(Sprite).grayscale = true;
            this.DownBtn.getComponent(Button).enabled = false;
        } else {
            this.DownBtn.getComponent(Sprite).grayscale = false;
            this.DownBtn.getComponent(Button).enabled = true;
        }
    }

    onEditBoxChanged(editbox: EditBox) {
        let num = parseInt(editbox.string);
        if (num > this.MaxNumber) {
            num = this.MaxNumber;
        }
        if (num < 1) {
            num = 1;
        }

        editbox.string = num.toString();
        this.NowBuy = num;
        this.updateUI();
    }
}


