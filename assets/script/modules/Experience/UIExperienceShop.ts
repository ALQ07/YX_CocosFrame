import { _decorator, Button, Component, instantiate, Label, Node, Sprite } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Goods } from '../Common/Item/Goods';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIPurchaseUIArg } from '../Store/UIPurchase';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;
export interface UIExperienceShopUIArg extends UIArg {
    crisisFlag: boolean;
    contentFlag: boolean;
    trialFlag: boolean;
}
@ccclass('UIExperienceShop')
export class UIExperienceShop extends Component {
    private crisisFlag: boolean;
    private contentFlag: boolean;
    private trialFlag: boolean;

    private shopArray: excel.IShop_shopRow[];
    private crisisLayer: Node;
    private crisisSet: Node;
    private crisisItem: Node;
    private crisiscurrencyLabel: Label;

    private contentLayer: Node;
    private contentSet: Node;
    private contentItem: Node;
    private contentcurrencyLabel1: Label;
    private contentcurrencyLabel2: Label;

    private trialLayer: Node;
    private trialSet: Node;
    private trialItem: Node;
    private trialcurrencyLabel: Label;

    private curSelectId: number = 0;
    private select: Node[][] = [];
    protected onLoad(): void {
        this.crisisFlag = this.node.getComponent(UIComponent).arg.crisisFlag;
        this.contentFlag = this.node.getComponent(UIComponent).arg.contentFlag;
        this.trialFlag = this.node.getComponent(UIComponent).arg.trialFlag;
        //终末危机
        this.crisisLayer = this.node.getChildByPath('bg/CrisisEnd')
        this.crisisSet = this.crisisLayer.getChildByPath('Common/view/content');
        this.crisisItem = instantiate(this.crisisSet.children[0]);
        this.crisiscurrencyLabel = this.crisisLayer.getChildByPath('CoinBox/coin1/icon/num').getComponent(Label);
        //战场争霸
        this.contentLayer = this.node.getChildByPath('bg/BattlefieldCompete');
        this.contentSet = this.contentLayer.getChildByPath('Common/view/content');
        this.contentItem = instantiate(this.contentSet.children[0]);
        this.contentcurrencyLabel1 = this.contentLayer.getChildByPath('CoinBox/coin1/icon/num').getComponent(Label);
        this.contentcurrencyLabel2 = this.contentLayer.getChildByPath('CoinBox/coin2/icon/num').getComponent(Label);
        //元素试炼
        this.trialLayer = this.node.getChildByPath('bg/ElementTrial');
        this.trialSet = this.trialLayer.getChildByPath('Common/view/content');
        this.trialItem = instantiate(this.trialSet.children[0]);
        this.trialcurrencyLabel = this.trialLayer.getChildByPath('CoinBox/coin1/icon/num').getComponent(Label);


        this.shopArray = Object.values(excel.Shop_shop);
    }
    start() {
        if (this.crisisFlag) {
            this.InitShopItem(this.crisisSet, this.crisisItem, this.CrisisInit.bind(this), 5);
            let selectBtn: Node = this.node.getChildByPath('bg/btnGroup/btn_crisisEnd');
            selectBtn.active = true;
            //优先展示
            this.crisisLayer.active = true;
            this.AddSelectButton(selectBtn, this.crisisLayer, 0);
            this.CrisisCurrencyShow();
        }
        if (this.contentFlag) {
            this.InitShopItem(this.contentSet, this.contentItem, this.ContentInit.bind(this), 6);
            let selectBtn: Node = this.node.getChildByPath('bg/btnGroup/btn_battlefieldCompete');
            selectBtn.active = true;
            this.AddSelectButton(selectBtn, this.contentLayer, 1);
            this.ContentCurrencyShow();
        }
        if (this.trialFlag) {
            this.InitShopItem(this.trialSet, this.trialItem, this.TrialInit.bind(this), 7);
            let selectBtn: Node = this.node.getChildByPath('bg/btnGroup/btn_elementTrial');
            selectBtn.active = true;
            this.AddSelectButton(selectBtn, this.trialLayer, 2);
            this.TrialCurrencyShow();
        }
        this.SetCloseButton();
    }
    //终末展示货币
    CrisisCurrencyShow(): void {
        this.crisiscurrencyLabel.string = (GM.player.bagMap[1011] ? GM.player.bagMap[1011].itemNum : 0).toString();
        GM.EventMgr.Listen(['player.bagMap.1011.itemNum'], () => {
            this.crisiscurrencyLabel.string = GM.player.bagMap[1011].itemNum.toString();
        }, this)
    }
    //战场争霸展示货币
    ContentCurrencyShow(): void {
        this.contentcurrencyLabel1.string = (GM.player.bagMap[1012] ? GM.player.bagMap[1011].itemNum : 0).toString();
        GM.EventMgr.Listen(['player.bagMap.1011.itemNum'], () => {
            this.contentcurrencyLabel1.string = GM.player.bagMap[1012].itemNum.toString();
        }, this)
        this.contentcurrencyLabel2.string = (GM.player.bagMap[1001] ? GM.player.bagMap[1001].itemNum : 0).toString();
        GM.EventMgr.Listen(['player.bagMap.1001.itemNum'], () => {
            this.contentcurrencyLabel2.string = GM.player.bagMap[1001].itemNum.toString();
        }, this)
    }
    //终末展示货币
    TrialCurrencyShow(): void {
        this.trialcurrencyLabel.string = (GM.player.bagMap[1013] ? GM.player.bagMap[1013].itemNum : 0).toString();
        GM.EventMgr.Listen(['player.bagMap.1011.itemNum'], () => {
            this.trialcurrencyLabel.string = GM.player.bagMap[1013].itemNum.toString();
        }, this)
    }
    //添加选择按钮
    AddSelectButton(selectNode: Node, selectLayer: Node, selecctId: number): void {
        let selectShow: Node = selectNode.getChildByName('check');
        this.select[selecctId] = [];
        this.select[selecctId][0] = selectShow;
        this.select[selecctId][1] = selectLayer;
        selectNode.on(Button.EventType.CLICK, () => {
            if (this.curSelectId == selecctId) {
                return;
            }
            this.SetSelectedLayer(selecctId);
            this.curSelectId = selecctId;
        })
    }
    //切换展示的页面
    SetSelectedLayer(selectId: number): void {
        for (let i = 0; i < this.select.length; ++i) {
            if (i == selectId) {
                this.select[i][0].active = true;
                this.select[i][1].active = true;
                continue;
            }
            this.select[i][0].active = false;
            this.select[i][1].active = false;
        }
    }
    //关闭按钮
    SetCloseButton(): void {
        let closeBtn: Node = this.node.getChildByPath('bg/btn_close');
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    //初始化每一个商品
    InitShopItem(itemSet: Node, itemNode: Node, initCallback: (itemNode: Node, shopRow: excel.IShop_shopRow) => void, shoptypeId: number): void {
        let index = 0;
        for (const item of this.shopArray) {
            if (item.shoptype == shoptypeId) {
                let tempitemNode: Node = itemSet.children[index];
                if (!tempitemNode) {
                    tempitemNode = instantiate(itemNode);
                    tempitemNode.setParent(itemSet);
                }
                initCallback(tempitemNode, item);
                ++index;
            }
        }
    }
    InitGoods(itemNode: Node, itemId: number, itemNum: number) {
        itemNode.getChildByName('Goods').getComponent(Goods).init(itemId, { num: itemNum });
    }
    InitName(itemNode: Node, itemName: string) {
        itemNode.getChildByName('name').getComponent(Label).string = itemName;
    }
    //物品购买数量变化
    InitLimit(itemNode: Node, limit: number, shopId: number) {
        let purchaseCountLabel: Label = itemNode.getChildByPath('have/have/buy/buyTimes/Label-001').getComponent(Label);
        let limitCountLabel: Label = itemNode.getChildByPath('have/have/buy/buyTimes/Label-003').getComponent(Label);
        let purchaseCount: number = GM.player.mallSystem.mallInfo[shopId] ? GM.player.mallSystem.mallInfo[shopId].Purchased : 0;
        purchaseCountLabel.string = purchaseCount.toString();
        limitCountLabel.string = limit.toString();
        if (purchaseCount >= limit) {
            //限购达到最大
            let noGoodsBtn: Node = itemNode.getChildByPath('have/no');
            noGoodsBtn.active = true;
            itemNode.getChildByPath('have/have').active = false;
        }
        GM.EventMgr.Listen(['player.mallSystem.mallInfo.' + shopId.toString() + '.Purchased'], () => {
            let purchaseCount: number = GM.player.mallSystem.mallInfo[shopId] ? GM.player.mallSystem.mallInfo[shopId].Purchased : 0;
            purchaseCountLabel.string = purchaseCount.toString();
            if (purchaseCount >= limit) {
                //限购达到最大
                let noGoodsBtn: Node = itemNode.getChildByPath('have/no');
                noGoodsBtn.active = true;
                itemNode.getChildByPath('have/have').active = false;
            }

        }, this)

    }
    InitPurchaseButton(itemNode: Node, shopRow: excel.IShop_shopRow): void {
        itemNode.getChildByPath('have').active = true;
        let purchasePriceLabel: Label = itemNode.getChildByPath('have/have/buy/buyBtn/Layout/num').getComponent(Label);
        purchasePriceLabel.string = shopRow.CurrencyNum[0][2].toString();
        let currencyId: number = shopRow.CurrencyNum[0][1];
        let purchaseBtn: Node = itemNode.getChildByPath('have/have/buy/buyBtn');
        purchaseBtn.on(Button.EventType.CLICK, () => {
            let haveCurrency: number = GM.player.bagMap[currencyId] ? GM.player.bagMap[currencyId].itemNum : 0;
            if (haveCurrency < shopRow.CurrencyNum[0][2]) {
                //货币不够
                Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
                return;
            }
            GM.UIMgr.Open(UIEnum.UIShopBuy, {
                shopRow: shopRow
            } as any);
        })
    }
    //道具解锁条件
    DecideUnlockCondition(itemNode: Node, condition: number[]): void {
        let no: Node = itemNode.getChildByPath('no');
        no.active = true;
        no.getChildByName('lock').getComponent(Label).string = no.getChildByName('lock').getComponent(Label).string.replace("%d", excel.Scene_Scene[condition[1]].scene_order.toString());
    }
    //终末商店物品初始化
    CrisisInit(itemNode: Node, shopRow: excel.IShop_shopRow) {
        this.InitGoods(itemNode, shopRow.item[0][0], shopRow.item[0][1]);
        this.InitName(itemNode, excel.Item_item[shopRow.item[0][0]].Name);
        this.InitPurchaseButton(itemNode, shopRow);
        this.InitLimit(itemNode, shopRow.Buytimes, shopRow.ID);
    }
    //战场争霸商店物品初始化
    ContentInit(itemNode: Node, shopRow: excel.IShop_shopRow) {
        this.InitGoods(itemNode, shopRow.item[0][0], shopRow.item[0][1]);
        this.InitName(itemNode, excel.Item_item[shopRow.item[0][0]].Name);
        this.InitPurchaseButton(itemNode, shopRow);
        this.InitLimit(itemNode, shopRow.Buytimes, shopRow.ID);
    }
    //元素试炼商店物品初始化
    TrialInit(itemNode: Node, shopRow: excel.IShop_shopRow) {
        this.InitGoods(itemNode, shopRow.item[0][0], shopRow.item[0][1]);
        this.InitName(itemNode, excel.Item_item[shopRow.item[0][0]].Name);
        if (!shopRow.condition[0] || GM.player.checkPoint.ordinary[shopRow.condition[0][1]] || GM.player.checkPoint.elite[shopRow.condition[0][1]]) {
            //达成解锁条件
            this.InitPurchaseButton(itemNode, shopRow);
            this.InitLimit(itemNode, shopRow.Buytimes, shopRow.ID);
            return;
        }
        this.DecideUnlockCondition(itemNode, shopRow.condition[0]);
    }
}

