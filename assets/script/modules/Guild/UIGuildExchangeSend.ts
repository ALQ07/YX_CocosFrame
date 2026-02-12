import { _decorator, Button, Component, instantiate, Label, Node, RichText } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Goods } from '../Common/Item/Goods';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { PB_t_Int32Message } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_Int32Message';
const { ccclass, property } = _decorator;

@ccclass('UIGuildExchangeSend')
export class UIGuildExchangeSend extends Component {
    private CloseBtn: Node;
    private BuyNum: Label;
    private ChangeNumBtn: Node;
    private SelectNum: RichText;
    private SelectItemContent: Node;
    private WantNum: RichText;
    private WantItemContent: Node;
    private WantItem: Node;
    private SelectItems: Node;
    private ExchangeBtn: Node;
    private Tip: Label;

    private BuyNumber: number = 1;              //选择份数
    private WantId: number = 0;                 //想要的道具ID
    private SelectIdAry: Array<number> = [];    //选择道具的ID
    private ItemIdAry: Array<number> = [];      //交易道具数组

    private buyNum_format: string;
    private wantNum_format: string;
    private selectNum_format: string;
    private tip_format: string;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.BuyNum = this.node.getChildByPath('bg/num').getComponent(Label);
        this.ChangeNumBtn = this.node.getChildByPath('bg/btn_num');
        this.SelectNum = this.node.getChildByPath('bg/cost/selectNum').getComponent(RichText);
        this.SelectItemContent = this.node.getChildByPath('bg/cost/ScrollView/view/content');
        this.WantNum = this.node.getChildByPath('bg/want/selectNum').getComponent(RichText);
        this.WantItemContent = this.node.getChildByPath('bg/want/ScrollView/view/content');
        this.WantItem = this.node.getChildByPath('bg/show/want');
        this.SelectItems = this.node.getChildByPath('bg/show/Layout');
        this.ExchangeBtn = this.node.getChildByPath('bg/btn_send');
        this.Tip = this.node.getChildByPath('bg/limit').getComponent(Label);

        this.buyNum_format = this.BuyNum.string;
        this.wantNum_format = this.WantNum.string;
        this.selectNum_format = this.SelectNum.string;
        this.tip_format = this.Tip.string;

        this.ItemIdAry = excel.Alliance_constant[48].Value3;
        this.WantId = this.ItemIdAry[0];

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.ChangeNumBtn.on(Button.EventType.CLICK, this.changeNumBtnClick, this);
        this.WantItem.on(Button.EventType.CLICK, this.wantItemBtnClick, this);
        this.ExchangeBtn.on(Button.EventType.CLICK, this.sendBtnClick, this);

        GM.EventMgr.Listen(['ExchangeNum'], (proto, data: any) => {
            this.updateNum(data.num);
        }, this);
    }

    closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    changeNumBtnClick() {
        if (this.WantId == 0) {
            Utils.ShowTip('请选择需要的手册');
            return;
        }
        GM.UIMgr.Open(UIEnum.UIExchangeNum, this.WantId as any);
    }

    wantItemBtnClick() {
        if (this.WantId != 0) {
            this.WantId = 0;
            this.WantItemContent.children.forEach(item => item.getChildByPath('select').active = false);
        }
    }

    sendBtnClick() {
        if (this.WantId == 0) {
            Utils.ShowTip('请选择需要的手册');
            return;
        }

        let haveExchange = false;
        GM.player.guildSystem.exchangeMap.ForEach((key, value) => {
            if (value.uid == GM.player.playerInfo.uid) {
                haveExchange = true;
                return false;
            }
            return true;
        })

        if (GM.player.guildSystem.guildPlayerSelfInfo.guildPlayerInfo.myGuildBaseInfo.ExchangeTimes >= excel.Alliance_constant[45].Value1 || haveExchange) {
            Utils.ShowTip('目前已无发布次数');
            return;
        }

        let wantItemMap: { [key: number]: { value: number } } = {};
        let offerItemMap: { [key: number]: { value: number } } = {};

        wantItemMap[this.WantId] = { value: this.BuyNumber * excel.Alliance_constant[47].Value1 };
        this.SelectIdAry.forEach(item => {
            offerItemMap[item] = { value: this.BuyNumber * excel.Alliance_constant[47].Value1 };
        })

        GM.Network.SendMsg(11226, { wantItemMap, offerItemMap }, (proto, data) => {
            if (data.code == 0) {
                Utils.ShowTip('发起成功');
            }
        }, this);
    }

    protected start(): void {
        this.initWantContent();
        this.initSelectContent();
        this.updateWantItem();
        this.initSelectItems();
        this.updateTip();
        this.updateSelectContent();
        this.WantNum.string = this.WantId == 0 ? this.wantNum_format.replace('%d', '0') : this.wantNum_format.replace('%d', '1');
        this.SelectNum.string = this.selectNum_format.replace('%d', this.SelectIdAry.length.toString());
        this.BuyNum.string = this.buyNum_format.replace('%d', this.BuyNumber.toString());
    }

    initWantContent() {
        this.ItemIdAry.forEach((item, index) => {
            let temp = this.WantItemContent.children[index]
            if (!temp) {
                temp = instantiate(this.WantItemContent.children[0]);
                temp.parent = this.WantItemContent;
            }

            let goods = temp.getChildByPath('Goods');
            let select = temp.getChildByPath('select');

            goods.getComponent(Goods).init(item, { num: this.BuyNumber * excel.Alliance_constant[47].Value1 });
            select.active = this.WantId == item;

            temp.off(Button.EventType.CLICK);
            temp.on(Button.EventType.CLICK, () => {
                if (this.SelectIdAry.includes(item)) {
                    Utils.ShowTip('该道具为交换道具，无法选择');
                    return;
                }
                this.WantId = this.WantId == item ? 0 : item;
                this.WantNum.string = this.WantId == 0 ? this.wantNum_format.replace('%d', '0') : this.wantNum_format.replace('%d', '1');
                this.WantItemContent.children.forEach(item => item.getChildByPath('select').active = false);
                select.active = this.WantId == 0 ? false : true;
                this.updateWantItem();
                this.updateSelectContent();
                this.updateSelectItems();
            }, this);
        })
    }

    initSelectContent() {
        this.ItemIdAry.forEach((item, index) => {
            let temp = this.SelectItemContent.children[index]
            if (!temp) {
                temp = instantiate(this.SelectItemContent.children[0]);
                temp.parent = this.SelectItemContent;
            }

            let goods = temp.getChildByPath('Goods');
            let select = temp.getChildByPath('select');

            goods.getComponent(Goods).init(item, { num: this.BuyNumber * excel.Alliance_constant[47].Value1 });
            select.active = false;

            temp.off(Button.EventType.CLICK);
            temp.on(Button.EventType.CLICK, () => {
                if (this.SelectIdAry.includes(item)) {
                    select.active = false;
                    this.SelectIdAry = this.SelectIdAry.filter(id => id != item);
                    select.active = false;
                } else {
                    if (this.SelectIdAry.length < 4) {
                        this.SelectIdAry.push(item);
                        select.active = true;
                    }
                }
                this.SelectNum.string = this.selectNum_format.replace('%d', this.SelectIdAry.length.toString());
                this.updateSelectItems();
            }, this);
            temp.name = item.toString();
        })
    }

    initSelectItems() {
        this.SelectItems.children.forEach((item, index) => {
            item.off(Button.EventType.CLICK);
            item.on(Button.EventType.CLICK, () => {
                if (this.SelectIdAry[index] && this.SelectIdAry[index] != 0) {
                    let itemNumber = this.SelectIdAry[index];
                    //    this.SelectIdAry = this.SelectIdAry.filter(id => id != itemNumber);
                    // this.SelectIdAry[index] = 0;
                    this.SelectItemContent.children.forEach(item => {
                        if (Number(item.name) == itemNumber) {
                            item.getChildByPath('select').active = false;
                        }
                    })
                }
                this.SelectIdAry = this.SelectIdAry.filter(id => id != this.SelectIdAry[index]);
                this.updateSelectContent();
                this.updateSelectItems();
            }, this);
        })
    }

    updateNum(num: number) {
        this.BuyNumber = num;
        this.BuyNum.string = this.buyNum_format.replace('%d', this.BuyNumber.toString());
        this.ItemIdAry.forEach((item, index) => {
            let want = this.WantItemContent.children[index];
            let select = this.SelectItemContent.children[index];
            let needNum = this.BuyNumber * excel.Alliance_constant[47].Value1;

            want.getChildByPath('Goods').getComponent(Goods).init(item, { num: needNum });
            select.getChildByPath('Goods').getComponent(Goods).init(item, { num: needNum });
        })
        this.SelectIdAry = [];
        this.SelectItemContent.children.forEach(item => item.getChildByPath('select').active = false);
        this.updateSelectContent();
        this.updateSelectItems();
    }

    updateSelectContent() {
        this.ItemIdAry.forEach((item, index) => {
            let select = this.SelectItemContent.children[index];
            let needNum = this.BuyNumber * excel.Alliance_constant[47].Value1;

            if ((GM.player.bagMap.Get(item)?.itemNum || 0) >= needNum && item != this.WantId) {
                select.active = true;
            } else {
                select.active = false;
                if (this.SelectIdAry.includes(item)) {
                    this.SelectIdAry = this.SelectIdAry.filter(id => id != item);
                }
            }
        })
        this.SelectNum.string = this.selectNum_format.replace('%d', this.SelectIdAry.length.toString());
    }

    updateWantItem() {
        if (this.WantId != 0) {
            this.WantItem.getChildByPath('Goods').active = true;
            this.WantItem.getChildByPath('Goods').getComponent(Goods).init(this.WantId, { num: this.BuyNumber * excel.Alliance_constant[47].Value1 })
        } else {
            this.WantItem.getChildByPath('Goods').active = false;
        }
    }

    updateSelectItems() {
        this.SelectItems.children.forEach((item, index) => {
            if (this.SelectIdAry[index]) {
                item.getChildByPath('Goods').active = true;
                item.getChildByPath('Goods').getComponent(Goods).init(this.SelectIdAry[index], { num: this.BuyNumber * excel.Alliance_constant[47].Value1 })
            } else {
                item.getChildByPath('Goods').active = false;
            }
        })
    }

    updateTip() {
        this.Tip.string = this.tip_format.replace('%d', GM.player.guildSystem.guildPlayerSelfInfo.guildPlayerInfo.myGuildBaseInfo.ExchangeTimes.toString()).replace('%d', excel.Alliance_constant[45].Value1.toString());
    }
}