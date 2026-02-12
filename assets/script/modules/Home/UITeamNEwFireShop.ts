import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import GM from '../../../GM/GM';
import { Goods } from '../Common/Item/Goods';
import Utils from '../../../GM/Utils/Utils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { excel, } from '../../../GM/DataMgr/ExcelData/excel';
import { UIPurchaseUIArg } from '../Store/UIPurchase';
const { ccclass, property } = _decorator;

@ccclass('UITeamNEwFireShop')
export class UITeamNEwFireShop extends Component {

    private merchandiseSet: Node;
    protected onLoad(): void {
        this.merchandiseSet = this.node.getChildByPath("bg/Common/view/content");

    }
    start() {
        this.SetCloseButton();
        this.InitAllMerchandise();
    }
    InitAllMerchandise(): void {
        let index: number = 0;
        Object.values(excel.Shop_shop).forEach(item => {
            if (item.shoptype == 4 && item.is_regular == 1) {
                let merchandise: Node = this.merchandiseSet.children[index];
                if (!merchandise) {
                    merchandise = instantiate(this.merchandiseSet.children[0]);
                    this.merchandiseSet.addChild(merchandise);
                }
                this.InitMerchandise(merchandise, item);
                ++index;
            }
        })
    }
    InitMerchandise(merchandise: Node, shopRow: excel.IShop_shopRow): void {
        let itemId: number = shopRow.item[0][0];
        let itemNum: number = shopRow.item[0][1];
        this.SetGoods(merchandise, itemId, itemNum);
        this.SetGoodsName(merchandise, excel.Item_item[itemId].Name);
        this.SetPurchaseLimit(merchandise, shopRow.ID, shopRow.Buytimes.toString());
        this.SetPurchaseButton(merchandise, shopRow.CurrencyNum[0][1], shopRow.CurrencyNum[0][2], shopRow);
    }
    //展示的货物
    SetGoods(merchandise: Node, itemId: number, itemNum: number): void {
        merchandise.getChildByName("Goods").getComponent(Goods).init(itemId, { num: itemNum });
    }
    //货物名称
    SetGoodsName(merchandise: Node, name: string): void {
        merchandise.getChildByName("name").getComponent(Label).string = name;
    }
    //购买限制
    SetPurchaseLimit(merchandise: Node, shopId: number, limit: string): void {
        let buyCount: number = GM.player.mallSystem.mallInfo[shopId] ? GM.player.mallSystem.mallInfo[shopId].Purchased : 0;
        let limitLabel: Label = merchandise.getChildByPath("have/have/buy/buyTimes").getComponent(Label);
        limitLabel.string = '每日限购' + buyCount.toString() + '/' + limit;
        GM.EventMgr.Listen(['player.mallSystem.mallInfo.' + shopId.toString() + '.Purchased'], () => {
            limitLabel.string = '每日限购' + GM.player.mallSystem.mallInfo[shopId].Purchased.toString() + '/' + limit;
        }, this)
    }
    //购买按钮
    SetPurchaseButton(merchandise: Node, currencyId: number, price: number, shopRow: excel.IShop_shopRow): void {
        let purchaseBtn: Node = merchandise.getChildByPath("have/have/buy/buyBtn");
        let purchasePrice: Label = purchaseBtn.getChildByPath("Layout/num").getComponent(Label);
        purchasePrice.string = price.toString();
        let limit: number = shopRow.Buytimes;
        purchaseBtn.on(Button.EventType.CLICK, () => {
            let haveCurrency: number = GM.player.bagMap[currencyId] ? GM.player.bagMap[currencyId].itemNum : 0;
            let buyCount: number = GM.player.mallSystem.mallInfo[shopRow.ID] ? GM.player.mallSystem.mallInfo[shopRow.ID].Purchased : 0;
            if (haveCurrency < price) {
                Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
                return;
            }
            if (buyCount >= limit) {
                Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
                return;
            }
            GM.UIMgr.Open(UIEnum.UIShopBuy, {
                shopRow: shopRow
            } as any);
            // GM.UIMgr.Open(UIEnum.UIPurchase, {
            //     purchaseShopRow: shopRow,
            //     purchaseCallback: () => {
            //     }
            // } as UIPurchaseUIArg);

        })
    }
    //关闭按钮
    SetCloseButton(): void {
        let closeBtn: Node = this.node.getChildByPath("bg/btn_close");
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
}


