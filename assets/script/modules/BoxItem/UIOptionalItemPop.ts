import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Goods } from '../Common/Item/Goods';
import Utils from '../../../GM/Utils/Utils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
const { ccclass, property } = _decorator;

@ccclass('UIOptionalItemPop')
export class UIOptionalItemPop extends Component {
    private CloseBtn: Node;
    private Content: Node;
    private SureBtn: Node;
    private SelectLabel: Label;
    private MaxLabel: Label;

    private ItmeID: number;
    private MaxNum: number;

    private SelectNum: number = 0;
    private SelectMap: { [key: number]: number } = {};

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/title/button');
        this.Content = this.node.getChildByPath('bg/ScrollView/view/content');
        this.SureBtn = this.node.getChildByPath('bg/yesBtn');
        this.SelectLabel = this.node.getChildByPath('bg/haveNum/Layout/num1').getComponent(Label);
        this.MaxLabel = this.node.getChildByPath('bg/haveNum/Layout/num2').getComponent(Label);

        this.ItmeID = this.node.getComponent(UIComponent).arg.id;
        this.MaxNum = this.node.getComponent(UIComponent).arg.maxNum;

        this.MaxLabel.string = '/' + this.MaxNum;

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.SureBtn.on(Button.EventType.CLICK, this.sureBtnClick, this);
    }

    closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    sureBtnClick() {
        if (this.SelectNum == 0) {
            Utils.ShowTip('请选择道具');
            return;
        }
        GM.Network.SendMsg(11770, { itemId: this.ItmeID, num: this.SelectNum, choseId: this.SelectMap }, (proto: number, data: any) => {
            if (data.code == 0) {
                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                GM.UIMgr.Close(this.node);
            }
        }, this);
    }

    protected start(): void {
        this.updateContent();
        this.SelectLabel.string = this.SelectNum + '';
    }

    updateContent() {
        let itemConfig1 = excel.Item_item[this.ItmeID];

        this.Content.children.forEach(item => item.active = false);
        for (let i = 0; i < itemConfig1.useparameter.length; i++) {
            let temp = this.Content.children[i];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }
            temp.active = true;

            let goods = temp.getChildByPath('Goods');
            let name = temp.getChildByPath('name').getComponent(Label);
            let getNum = temp.getChildByPath('num').getComponent(Label);
            let num = temp.getChildByPath('Count/bg/num').getComponent(Label);
            let minusBtn = temp.getChildByPath('Count/button1');
            let addBtn = temp.getChildByPath('Count/button2');

            let itemId = itemConfig1.useparameter[i][1];
            let itemConfig = excel.Item_item[itemId];
            goods.getComponent(Goods).init(itemId, { num: itemConfig1.useparameter[i][2] });
            name.string = itemConfig.Name;
            getNum.string = '×' + itemConfig1.useparameter[i][2];
            if (!this.SelectMap[itemId]) {
                this.SelectMap[itemId] = 0;
            }
            num.string = this.SelectMap[itemId].toString();

            minusBtn.off(Button.EventType.CLICK);
            minusBtn.on(Button.EventType.CLICK, () => {
                if (this.SelectMap[itemId] - 1 >= 0) {
                    this.SelectNum--;
                    this.SelectMap[itemId]--;
                }
                num.string = this.SelectMap[itemId].toString();
                this.SelectLabel.string = this.SelectNum + '';
            }, this);

            addBtn.off(Button.EventType.CLICK);
            addBtn.on(Button.EventType.CLICK, () => {
                if (this.SelectNum + 1 > this.MaxNum) {
                    Utils.ShowTip('已达到最大值');
                    return;
                }
                if (this.SelectNum + 1 <= this.MaxNum) {
                    this.SelectMap[itemId]++;
                    this.SelectNum++;
                }
                num.string = this.SelectMap[itemId].toString();
                this.SelectLabel.string = this.SelectNum + '';
            }, this);
        }
    }
}