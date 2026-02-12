import { _decorator, Component, Node, Sprite, Button, instantiate, Label } from 'cc';
const { ccclass, property } = _decorator;
import { MaterialMailshop } from './MaterialMailshop';
import { GoldMailShop } from './GoldMailShop';
import { ShopFunc } from './Shopfunc';
import { GiftPackShop } from './GiftPackShop';
import { ChestShop } from './ChestShop';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIMailShop } from './UIMailShop';
import { DiamondShop } from './DiamondShop';
export interface UITipUIArg extends UIArg {
    str: string;//索引字符
};
export enum DoType {
    none = 0,
    pay = 1,
    goodsBuy = 2,
    watchAD = 3,
    goDiamondShop = 4,
}

export enum ItemType {
    DiamondShop = 5,
    ChestShop = 4,
    GiftPackShop = 3,
    materialsShop = 2,
    goldShop = 1,
}
export enum Indextype {
    //初始化有孩子节点：index>=0
    //初始化没有孩子的父节点
    No_Additional_Children = -1,
    //刷新已经存在的节点
    Child_Already_Exists = -2,
    //刷新没有孩子且已经存在的父节点
    No_Children_And_Exists = -3
}
@ccclass('UIShopCommon')
export class UIShopCommon {
    private static shopCommon: UIShopCommon = null;
    private goldmail: GoldMailShop;
    private materialmail: MaterialMailshop;
    private giftPackmail: GiftPackShop;
    private ChestShop: ChestShop;
    private diamondShop: DiamondShop;
    constructor() {
        this.goldmail = new GoldMailShop();
        this.materialmail = new MaterialMailshop();
        this.giftPackmail = new GiftPackShop();
        this.ChestShop = new ChestShop();
        this.diamondShop = new DiamondShop();
    }
    public static getInstance(): UIShopCommon {
        if (UIShopCommon.shopCommon == null) {
            UIShopCommon.shopCommon = new UIShopCommon();
        }
        return UIShopCommon.shopCommon;
    }
    DecideShopType(itemType: ItemType): ShopFunc {
        switch (itemType) {
            case ItemType.goldShop:
                return this.goldmail;
                break;
            case ItemType.materialsShop:
                return this.materialmail;
                break;
            case ItemType.GiftPackShop:
                return this.giftPackmail;
                break
            case ItemType.ChestShop:
                return this.ChestShop;
                break
            case ItemType.DiamondShop:
                return this.diamondShop;
                return
            default:
                //error
                break;
        }
    }
    public static SetItemLabel(productItem: Node, excelId: number, itemType: ItemType, index: number): void {
        UIShopCommon.getInstance().DecideShopType(itemType).SetItemLabel(productItem, excelId, index);
    }
    public static SetItemButton(shopComponent: UIMailShop, productItem: Node, excelId: number, itemType: ItemType, index: number): void {
        UIShopCommon.getInstance().DecideShopType(itemType).SetItemButton(shopComponent, productItem, excelId, index);
    }
    public static GetIndexNode(productGather: Node, productItemprime: Node, index: number, itemType: ItemType): Node {
        return UIShopCommon.getInstance().DecideShopType(itemType).GetIndexNode(productGather, productItemprime, index);
    }
    public static update(itemType: ItemType) {
        UIShopCommon.getInstance().DecideShopType(itemType).update();
    }

}
