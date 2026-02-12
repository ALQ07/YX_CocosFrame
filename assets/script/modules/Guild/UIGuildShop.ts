import { _decorator, Button, Component, error, instantiate, Label, math, Node, Sprite, SpriteFrame } from 'cc';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { ShopItem } from '../Common/Item/ShopItem';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;

@ccclass('UIGuildShop')
export class UIGuildShop extends Component {
    private CloseBtn: Node;
    private CommonShop: Node;
    private CommonContent: Node;

    private Exchange: Node;
    private ExchangeContent: Node;
    private SponsorBtn: Node;

    private ExchangeBtn: Node;
    private CommonBtn: Node;
    private Coin1Label: Label;
    private Coin2Label: Label;
    private Coin3Label: Label;
    private Coin1AddBtn: Node;
    private Coin2AddBtn: Node;

    private Select: number = 3;  //对应商店表3:军团商店

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.CommonShop = this.node.getChildByPath('bg/Common');
        this.CommonContent = this.node.getChildByPath('bg/Common/view/content');
        this.Exchange = this.node.getChildByPath('bg/Exchange');
        this.ExchangeContent = this.node.getChildByPath('bg/Exchange/ScrollView/view/content');
        this.SponsorBtn = this.node.getChildByPath('bg/Exchange/btn_Exchang');
        this.CommonBtn = this.node.getChildByPath('btnGroup/btn_Shop');
        this.ExchangeBtn = this.node.getChildByPath('btnGroup/btn_Exchange');
        this.Coin1Label = this.node.getChildByPath('CoinBox/coin1/num').getComponent(Label);
        this.Coin2Label = this.node.getChildByPath('CoinBox/coin2/num').getComponent(Label);
        this.Coin3Label = this.node.getChildByPath('CoinBox/coin3/num').getComponent(Label);
        this.Coin1AddBtn = this.node.getChildByPath('CoinBox/coin1');
        this.Coin2AddBtn = this.node.getChildByPath('CoinBox/coin2');
        Utils.setSpriteFrame(this.node.getChildByPath('CoinBox/coin1/icon'), excel.Item_item[1001].Icon, SpriteType.icon);
        Utils.setSpriteFrame(this.node.getChildByPath('CoinBox/coin2/icon'), excel.Item_item[1002].Icon, SpriteType.icon);
        Utils.setSpriteFrame(this.node.getChildByPath('CoinBox/coin3/icon'), excel.Item_item[1005].Icon, SpriteType.icon);
        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.CommonBtn.on(Button.EventType.CLICK, this.commonBtnClick, this);
        this.ExchangeBtn.on(Button.EventType.CLICK, this.ExchangeBtnClick, this);
        this.Coin1AddBtn.on(Button.EventType.CLICK, this.coin1AddBtnClick, this);
        this.Coin2AddBtn.on(Button.EventType.CLICK, this.coin2AddBtnClick, this);
        this.SponsorBtn.on(Button.EventType.CLICK, this.sponsorBtnClick, this);
        GM.EventMgr.Listen([11102], () => this.updateShopUI(), this);
        GM.EventMgr.Listen(['player.guildSystem.exchangeMap.*', 'player.guildSystem.exchangeMap.*.offerItemMap.*', 'player.guildSystem.exchangeMap.*.offerItemMap.*.status'], () => this.updateExchange(), this);
        GM.EventMgr.Listen(['player.bagMap.*.itemNum', 'player.bagMap.*'], () => this.updateCoin(), this);
    }

    protected start(): void {
        this.updateShopUI();
        this.updateExchange();
        this.CommonShop.active = true;
        this.Exchange.active = false;
        this.CommonBtn.getChildByPath('check').active = true;
        this.ExchangeBtn.getChildByPath('check').active = false;
        this.CommonBtn.getChildByPath('Label').getComponent(Label).outlineColor = math.color('#4F6958');
        this.ExchangeBtn.getChildByPath('Label').getComponent(Label).outlineColor = math.color('#4E4E4E');
    }

    private closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    private coin1AddBtnClick() {
        Utils.ShowTip('钻石商城');
    }

    private coin2AddBtnClick() {
        Utils.ShowTip('金币商城');
    }

    private commonBtnClick() {
        this.Select = 3;
        this.CommonShop.active = true;
        this.Exchange.active = false;
        this.CommonBtn.getChildByPath('check').active = true;
        this.ExchangeBtn.getChildByPath('check').active = false;
        this.CommonBtn.getChildByPath('Label').getComponent(Label).outlineColor = math.color('#4F6958');
        this.ExchangeBtn.getChildByPath('Label').getComponent(Label).outlineColor = math.color('#4E4E4E');
    }

    private ExchangeBtnClick() {
        this.CommonShop.active = false;
        this.Exchange.active = true;
        this.CommonBtn.getChildByPath('check').active = false;
        this.ExchangeBtn.getChildByPath('check').active = true;
        this.CommonBtn.getChildByPath('Label').getComponent(Label).outlineColor = math.color('#4E4E4E');
        this.ExchangeBtn.getChildByPath('Label').getComponent(Label).outlineColor = math.color('#4F6958');
    }

    sponsorBtnClick() {
        GM.UIMgr.Open(UIEnum.UIGuildExchangeSend);
    }

    private updateShopUI() {
        const mallSystem = GM.player.mallSystem;
        const { ListNode, ShopData } = this.getStateData();

        for (let i = 0; i < ShopData.length; i++) {
            let config = ShopData[i];
            let temp = ListNode.children[i];
            if (!temp) {
                temp = instantiate(ListNode.children[0]);
                temp.parent = ListNode;
            }
            let buyTimes = mallSystem?.mallInfo.Get(config.ID)?.Purchased || 0;
            temp.getComponent(ShopItem).init(config.ID, buyTimes);
        }

        this.updateCoin();
    }

    updateCoin() {
        this.Coin1Label.string = GM.player.bagMap.Get(1001).itemNum.toString();
        this.Coin2Label.string = GM.player.bagMap.Get(1002).itemNum.toString();
        this.Coin3Label.string = GM.player.bagMap.Get(1005).itemNum.toString();
    }

    getStateData() {
        let ListNode: Node;
        let ShopData: excel.IShop_shopRow[];
        switch (this.Select) {
            case 3:
                ListNode = this.CommonContent
                ShopData = Utils.getShopArray(3);
                break;
        }
        return { ListNode, ShopData }
    }

    updateExchange() {
        this.ExchangeContent.children.forEach(item => item.active = false);
        if (GM.player.guildSystem.exchangeMap) {
            let index = 0;
            GM.player.guildSystem.exchangeMap.ForEach((key, value) => {
                let temp = this.ExchangeContent.children[index++];
                if (!temp) {
                    temp = instantiate(this.ExchangeContent.children[0]);
                    temp.parent = this.ExchangeContent;
                }
                temp.active = true;

                let my = temp.getChildByPath('my');
                let other = temp.getChildByPath('other');
                let cancelBtn = my.getChildByPath('btnCancel');
                let buyBtn = other.getChildByPath('btnBuy');
                let name = temp.getChildByPath('name').getComponent(Label);
                let nan = temp.getChildByPath('gender/boy');
                let nv = temp.getChildByPath('gender/girl');
                let sellGoods = temp.getChildByPath('sellGoods');
                let buyItem = temp.getChildByPath('buyGoods');

                let playerInfo = GM.player.guildSystem.guildMemberMap.guildMemberMap.Get(value.uid);
                name.string = playerInfo.playerBaseInfo.name;
                nan.active = playerInfo.playerBaseInfo.sex == 1;
                nv.active = playerInfo.playerBaseInfo.sex == 0;

                my.active = value.uid == GM.player.playerInfo.uid;
                other.active = value.uid != GM.player.playerInfo.uid;

                sellGoods.children.forEach(item => item.active = false);
                let i = 0;
                value.offerItemMap.ForEach((id, item) => {
                    let goods = sellGoods.children[i++];
                    if (!goods) {
                        goods = instantiate(sellGoods.children[0]);
                        goods.parent = sellGoods;
                    }
                    goods.active = true;
                    goods.getComponent(Goods).init(item.itemId, { num: item.itemNum, showMask: item.status == 1 })
                    return true;
                })
                let itemInfo = Object.values(value.wantItemMap)[0];
                buyItem.getComponent(Goods).init(itemInfo.itemId, { num: itemInfo.itemNum, showMask: itemInfo.status == 1 })

                buyBtn.off(Button.EventType.CLICK);
                buyBtn.on(Button.EventType.CLICK, () => {
                    GM.UIMgr.Open(UIEnum.UIGuildExchange, parseInt(key) as any);
                }, this);

                cancelBtn.off(Button.EventType.CLICK);
                cancelBtn.on(Button.EventType.CLICK, () => {
                    GM.Network.SendMsg(11227, { uuid: key, itemId: 0 }, (proto: number, data: any) => {
                    }, this)
                }, this);
                return true;
            })
        }
    }
}