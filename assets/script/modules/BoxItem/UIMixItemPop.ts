import { _decorator, Button, Component, EditBox, Label, Node } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { Goods } from '../Common/Item/Goods';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils from '../../../GM/Utils/Utils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
const { ccclass, property } = _decorator;

@ccclass('UIMixItemPop')
export class UIMixItemPop extends Component {
    private CloseBtn: Node;
    private Goods: Node;
    private Name: Label;
    private HaveLabel: Label;
    private MinusBtn: Node;
    private EditBox: EditBox;
    private AddBtn: Node;
    private MaxBtn: Node;
    private SureBtn: Node;

    private ItemId: number;
    private GetNum: number = 1;
    private MaxNum: number = 0;

    private haveNum_format: string;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/title/button');
        this.Goods = this.node.getChildByPath('bg/item/Goods');
        this.Name = this.node.getChildByPath('bg/item/itemLabel').getComponent(Label);
        this.HaveLabel = this.node.getChildByPath('bg/item/haveNum').getComponent(Label);
        this.MinusBtn = this.node.getChildByPath('bg/item/Count/button1');
        this.AddBtn = this.node.getChildByPath('bg/item/Count/button2');
        this.MaxBtn = this.node.getChildByPath('bg/item/Count/btn_max');
        this.EditBox = this.node.getChildByPath('bg/item/Count/EditBox').getComponent(EditBox);
        this.SureBtn = this.node.getChildByPath('bg/mixBtn');

        this.ItemId = this.node.getComponent(UIComponent).arg.id;

        this.haveNum_format = this.HaveLabel.string;

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.MinusBtn.on(Button.EventType.CLICK, this.minusBtnClick, this);
        this.AddBtn.on(Button.EventType.CLICK, this.addBtnClick, this);
        this.MaxBtn.on(Button.EventType.CLICK, this.maxBtnClick, this);
        this.SureBtn.on(Button.EventType.CLICK, this.sureBtnClick, this);
        this.EditBox.node.on('editing-did-ended', this.onEditDidEnded, this);
    }

    closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    sureBtnClick() {
        if (this.MaxNum <= 0) {
            Utils.ShowTip('道具不足无法合成');
            return;
        }
        let itemConfig = excel.Item_item[this.ItemId];
        GM.Network.SendMsg(11770, { itemId: this.ItemId, num: this.GetNum * itemConfig.useparameter[0][1] }, (proto: number, data: any) => {
            if (data.code == 0) {
                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                GM.UIMgr.Close(this.node);
            }
        }, this);
    }

    minusBtnClick() {
        this.GetNum = this.GetNum - 1 < 1 ? this.GetNum : this.GetNum - 1;
        this.EditBox.string = this.GetNum + '';
    }

    addBtnClick() {
        if (this.GetNum + 1 > this.MaxNum) {
            Utils.ShowTip('已达到最大值');
            return;
        }
        this.GetNum = this.GetNum + 1 <= this.MaxNum ? this.GetNum + 1 : this.GetNum;
        this.EditBox.string = this.GetNum + '';
    }

    maxBtnClick() {
        this.GetNum = this.MaxNum == 0 ? 1 : this.MaxNum;
        this.EditBox.string = this.GetNum + '';
    }

    onEditDidEnded(editbox: EditBox) {
        let num = parseInt(editbox.string);
        if (num > this.MaxNum) {
            num = this.MaxNum;
        }
        if (num <= 1) {
            num = 1;
        }
        editbox.string = num + '';
        this.GetNum = num;
    }

    protected start(): void {
        this.updateUI();
    }

    updateUI() {
        let itemConfig = excel.Item_item[this.ItemId];
        let haveNum = GM.player.bagMap.Get(this.ItemId)?.itemNum || 0;
        this.Goods.getComponent(Goods).init(this.ItemId, { num: haveNum });
        this.Name.string = itemConfig.Name;
        this.HaveLabel.string = this.haveNum_format.replace('%d', haveNum.toString());
        this.MaxNum = Math.floor(haveNum / itemConfig.useparameter[0][1]);
        this.EditBox.string = this.GetNum + '';
    }
}