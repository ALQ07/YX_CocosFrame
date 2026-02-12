import { _decorator, Component, Node, Sprite, Button, instantiate, Label } from 'cc';
const { ccclass, property } = _decorator;
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIMailShop } from './UIMailShop'
import { ShopFunc } from './Shopfunc';
import { Indextype } from './UIShopCommon';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { Goods } from '../Common/Item/Goods';
interface UIMateriaMailUIArg extends UIArg {
    itemId: number;//物品id
    itemCount: number;//商品数量
};
interface UIMateriaMailPurchaseUIArg extends UIArg {
    purchaseShopRow: excel.IShop_shopRow
    purchaseCallback?: () => void;
};
export class MaterialMailshop extends ShopFunc {
    update(): void {
    }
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
        this.SetPurchaseButton(shopComponent, productItem, shopRow, index)
        this.SetStroeDetailButton(productItem, shopRow, index);
    }
    //设置购买按钮
    SetPurchaseButton(shopComponent: UIMailShop, productItem: Node, shopRow: excel.IShop_shopRow, index: number): void {
        let productItemButton: Node = productItem.getChildByName("button");
        let productButtonLabel: Node = productItemButton.getChildByPath("layout/rd_recharge");
        let purchaseCount: number = 0;
        if (GM.player.mallSystem.mallInfo) {
            purchaseCount = GM.player.mallSystem.mallInfo[shopRow.ID].Purchased ? GM.player.mallSystem.mallInfo[shopRow.ID].Purchased : 0;
        }
        if (purchaseCount < shopRow.Buytimes) {
            if (index != Indextype.Child_Already_Exists) {
                //已经设置过就不设置了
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
                }
                productItemButton.off(Button.EventType.CLICK);
                productItemButton.on(Button.EventType.CLICK, () => {
                    GM.UIMgr.Open(UIEnum.UIShopBuy, {
                        shopRow: shopRow, callBack: () => {
                            shopComponent.MaterialPurchaseCallback(productItem, shopRow, Indextype.Child_Already_Exists);
                        }
                    } as any);

                    // GM.UIMgr.Open(UIEnum.UIPurchase, {
                    //     purchaseShopRow: shopRow,
                    //     //如果购买了则会调用该函数刷新
                    //     purchaseCallback: () => {
                    //         shopComponent.MaterialPurchaseCallback(productItem, shopRow, Indextype.Child_Already_Exists);
                    //     }
                    // } as UIMateriaMailPurchaseUIArg);
                })
            }
        }
        //购买次数达到限制
        else {
            productItemButton.getChildByName("Sellout").active = true;
            productButtonLabel.active = false;
            productItemButton.getComponent(Button).interactable = false;
            productItemButton.getComponent(Sprite).grayscale = true;
        }
    }
    //查看商品详情
    SetStroeDetailButton(productItem: Node, shopRow: excel.IShop_shopRow, index: number): void {
        let itemDetailNode = productItem.getChildByPath("bg-001/icon");
        itemDetailNode.children[0].getComponent(Goods).init(shopRow.item[0][0], {
            num: shopRow.item[0][1],
            onClick: () => {
                GM.UIMgr.Open(UIEnum.UIItemtip, {
                    id: shopRow.item[0][0],
                    num: shopRow.item[0][1],
                } as any);
            }
        });
        // itemDetailNode.off(Button.EventType.CLICK);
        // itemDetailNode.on(Button.EventType.CLICK, () => {
        //     // GM.UIMgr.Open(UIEnum.UIStoreDetails, {
        //     //     itemId: shopRow.item[0][0],
        //     //     itemCount: shopRow.item[0][1]
        //     // } as UIMateriaMailUIArg);
        //     GM.UIMgr.Open(UIEnum.UIItemtip, {
        //         id: shopRow.item[0][0],
        //         num: shopRow.item[0][1],
        //     } as any);
        // });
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
            purchaseCount = GM.player.mallSystem.mallInfo[shopRow.ID].Purchased ? GM.player.mallSystem.mallInfo[shopRow.ID].Purchased : 0;
        }
        let limitCount: number = shopRow.Buytimes
        let productItemName: Node = productItem.getChildByName("Itemname")
        //有限制
        if (limitCount) {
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

}





