import { _decorator, Button, instantiate, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import Utils from '../../../GM/Utils/Utils';
import { ShopFunc } from './Shopfunc';
import { UIMailShop } from './UIMailShop';
import { Indextype } from './UIShopCommon';
import internal from 'stream';
import Network from '../../../GM/Network/Network';
import { goldshopRed } from './goldshopRed';
const { ccclass, property } = _decorator;
interface UIGoadMailUIArg extends UIArg {
    itemId: number;//物品id
    itemCount: number;//商品数量
};
interface TimeCount {
    buttonNode: Node;
    productButtonLabel: Node;
    timeLabel: Node;
    timeStamp: number;
    timeLayout: Node;
}
export class GoldMailShop extends ShopFunc {
    private countDown: TimeCount[] = [];
    //设置商店商品的所有文字
    SetItemLabel(productItem: Node, excelId: number, index: number = -1): void {
        let shopRow: excel.IShop_shopRow = excel.Shop_shop[excelId];
        if (index == Indextype.Child_Already_Exists) {
            this.SetItemLimit(productItem, shopRow);
            return
        }
        this.SetItemName(productItem, shopRow);
        this.SetItemLimit(productItem, shopRow);
        this.PurchaseProductCount(productItem, shopRow)
        this.setDiscount(productItem, shopRow);
    }
    //获取商店商品所在的孩子节点
    GetIndexNode(productGather: Node, productItemprime: Node, index: number): Node {
        if (index == Indextype.Child_Already_Exists) {
            return productGather;
        }
        while (!productGather.children[index]) {
            let tmpMode: Node = instantiate(productItemprime)
            tmpMode.setParent(productGather);
        }
        return productGather.children[index];
    }
    //设置商店商品的按钮
    SetItemButton(shopComponent: UIMailShop, productItem: Node, excelId: number, index: number): void {
        let shopRow: excel.IShop_shopRow = excel.Shop_shop[excelId];
        if (index == Indextype.Child_Already_Exists) {
            this.SetPurchaseButton(shopComponent, productItem, shopRow, index)
            return
        }
        productItem.getChildByPath("button/red").getComponent(goldshopRed).Init(excelId);
        this.SetPurchaseButton(shopComponent, productItem, shopRow, index)
        this.SetStroeDetailButton(productItem, shopRow, index);
    }
    //设置购买按钮
    SetPurchaseButton(shopComponent: UIMailShop, productItem: Node, shopRow: excel.IShop_shopRow, index: number): void {
        let productItemButton: Node = productItem.getChildByName("button");
        let productButtonLabel: Node = productItemButton.getChildByPath("layout/rd_recharge");
        let purchaseCount: number = 0;
        if (GM.player.mallSystem.mallInfo) {
            purchaseCount = GM.player.mallSystem.mallInfo[shopRow.ID] ? GM.player.mallSystem.mallInfo[shopRow.ID].Purchased : 0;
        }
        if (shopRow.Buytimes == -1) {
            this.UnlimitedPurchase(shopComponent, productItemButton, shopRow);
            return
        }
        if (purchaseCount < shopRow.Buytimes) {
            if (index != Indextype.Child_Already_Exists) {
                //获取需要的货币数
                let needCurrency: number = 0;
                //如果购买为免费
                if (shopRow.CurrencyNum[0].length == 1) {
                    //视频免费
                    if (shopRow.CurrencyNum[0][0] == 2) {
                        productButtonLabel.getComponent(Label).string = "视频免费";
                    }
                    //免费
                    else if (shopRow.CurrencyNum[0][0] == 3) {
                        productButtonLabel.getComponent(Label).string = "免费";

                    }
                }
                //购买不免费
                else {
                    productButtonLabel.getComponent(Label).string = shopRow.CurrencyNum[0][2].toString();
                    needCurrency = shopRow.CurrencyNum[0][2];
                }
                productItemButton.off(Button.EventType.CLICK);
                productItemButton.on(Button.EventType.CLICK, () => {
                    let currency: number = GM.player.bagMap[1001].itemNum ? GM.player.bagMap[1001].itemNum : 0;
                    //货币不够
                    if (currency < needCurrency) {
                        Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
                        return;
                    }
                    GM.Network.SendMsg(11102, { productId: shopRow.ID, num: 1 }, (proto, data: any) => {
                        if (data.code == 0) {
                            // const rewards: { [key: number]: number } = {};
                            // rewards[shopRow.item[0][0]] = shopRow.item[0][1];
                            GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
                            shopComponent.GoldPurchaseCallback(productItem, shopRow, Indextype.Child_Already_Exists)
                        }
                    }, shopComponent)
                })
            }
        }
        //购买次数达到限制
        else {
            // productButtonLabel.getComponent(Label).string = "已售罄";
            productItemButton.getChildByName("Sellout").active = true;
            productButtonLabel.active = false;
            productItemButton.getComponent(Button).interactable = false;
            productItemButton.getComponent(Sprite).grayscale = true;

        }
        //设置商品图标
    }
    //无限购买商品设置
    UnlimitedPurchase(shopComponent: UIMailShop, productItemButton: Node, shopRow: excel.IShop_shopRow): void {
        let productButtonLabel: Node = productItemButton.getChildByPath("layout/rd_recharge");
        let productButton: Node = productItemButton.getChildByPath("layout");
        let timeStamp: number = GM.player.mallSystem.mallInfo[shopRow.ID] ? GM.player.mallSystem.mallInfo[shopRow.ID].BuyTime : 1;
        let timeLabel: Node = productItemButton.getChildByName("time");
        let length = this.countDown.length;
        //设置购买价格
        productButtonLabel.getComponent(Label).string = shopRow.CurrencyNum[0][2].toString();
        this.countDown.push({
            buttonNode: productItemButton,
            productButtonLabel: productButtonLabel,
            timeLabel: timeLabel,
            timeStamp: timeStamp + shopRow.Buytimestype[0][1] * 60,
            timeLayout: productButton
        })
        let needCurrency: number = shopRow.CurrencyNum[0][2];
        productItemButton.on(Button.EventType.CLICK, () => {
            let currency: number = GM.player.bagMap[1001].itemNum ? GM.player.bagMap[1001].itemNum : 0;
            //货币不够
            if (currency < needCurrency) {
                Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
                return;
            }
            GM.Network.SendMsg(11102, { productId: shopRow.ID, num: 1 }, (proto, data: any) => {
                if (data.code == 0) {
                    // const rewards: { [key: number]: number } = {};
                    // rewards[shopRow.item[0][0]] = shopRow.item[0][1];
                    GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
                    let timeCount: TimeCount = this.countDown[length];
                    timeCount.timeStamp = GM.player.mallSystem.mallInfo[shopRow.ID].BuyTime + shopRow.Buytimestype[0][1] * 60;
                }
            }, shopComponent)
        })
    }
    //设置倒计时
    SetTimeDown(timeCount: TimeCount): void {
        let internal: number = timeCount.timeStamp - Network.getInstance().GetServerTime();// Math.floor(Date.now() / 1000);
        if (internal < 0) {
            //时间到了
            timeCount.timeStamp = -1;
            timeCount.productButtonLabel.active = true;
            timeCount.timeLabel.active = false;
            timeCount.buttonNode.getComponent(Button).interactable = true;
            timeCount.timeLayout.active = true;
            return;
        }
        timeCount.timeLayout.active = false;
        timeCount.buttonNode.getComponent(Button).interactable = false;
        timeCount.timeLabel.active = true;
        timeCount.productButtonLabel.active = false;
        timeCount.timeLabel.getComponent(Label).string = Utils.convertToHHMMSS(internal);
    }
    //查看商品详情
    SetStroeDetailButton(productItem: Node, shopRow: excel.IShop_shopRow, index: number): void {
        let itemDetailNode = productItem.getChildByPath("bg-001/icon");
        itemDetailNode.off(Button.EventType.CLICK);
        itemDetailNode.on(Button.EventType.CLICK, () => {
            // GM.UIMgr.Open(UIEnum.UIStoreDetails, {
            //     itemId: shopRow.item[0][0],
            //     itemCount: shopRow.item[0][1]
            // } as UIGoadMailUIArg);
            GM.UIMgr.Open(UIEnum.UIItemtip, {
                id: shopRow.item[0][0],
                num: shopRow.item[0][1],
            } as any);
        });
    }
    //设置商品的标题名
    SetItemName(productItem: Node, shopRow: excel.IShop_shopRow): void {
        let itemExcel: excel.IItem_itemRow = excel.Item_item[shopRow.item[0][0]];
        let productItemName: Node = productItem.getChildByName("Itemname")
        productItemName.getComponent(Label).string = itemExcel.Name;
    }
    //设置商品的购买限制
    SetItemLimit(productItem: Node, shopRow: excel.IShop_shopRow): void {
        let purchaseCount: number = 0;
        if (GM.player.mallSystem.mallInfo) {
            purchaseCount = GM.player.mallSystem.mallInfo[shopRow.ID] ? GM.player.mallSystem.mallInfo[shopRow.ID].Purchased : 0;
        }
        let limitCount: number = shopRow.Buytimes
        let productItemName: Node = productItem.getChildByName("Itemname")
        //有限制
        if (limitCount != -1) {
            let productItemLimit: Label = productItemName.getChildByName("limit").getComponent(Label);
            productItemLimit.string = "每日限购" + purchaseCount.toString() + '/';
            productItemLimit.string = productItemLimit.string + limitCount.toString();
        }
        //没限制
        else {
            productItemName.getChildByName("limit").active = false;
        }
    }
    //设置购买商品的数量
    PurchaseProductCount(productItem: Node, shopRow: excel.IShop_shopRow): void {
        let productItemCount: Label = productItem.getChildByName("Num").getComponent(Label);
        productItemCount.string = 'x' + shopRow.item[0][1].toString()
    }
    // 设置商品的折扣
    setDiscount(productItem: Node, shopRow: excel.IShop_shopRow): void {
        let itemExcel: Number = excel.Shop_shop[shopRow.ID].tage;
        let productItemDiscount: Label = productItem.getChildByPath("sales/rd_sales_txt").getComponent(Label);
        let discount: Node = productItem.getChildByPath("sales");
        if (!itemExcel) {
            discount.active = false;
            return;
        }
        productItemDiscount.getComponent(Label).string = itemExcel.toString() + '折';
    }
    update(): void {
        for (let value of this.countDown) {
            if (value.timeStamp == -1) {
                continue;
            }
            this.SetTimeDown(value);
        }
    }
}

