import { _decorator, Component, Node, Sprite, Button, instantiate, Label, UITransform, Vec3, macro } from 'cc';
const { ccclass, property } = _decorator;
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Indextype, ItemType, UIShopCommon } from './UIShopCommon'
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
@ccclass('UIMailShop')
export class UIMailShop extends Component {
    //金币
    private GoldproductGather: Node = null;
    private GoldproductItemPrim: Node = null;
    //材料
    private MaterialproductGather: Node = null;
    private MaterialproductItemPrim: Node = null;

    //钻石
    private DiamondproductGather: Node = null;
    private DiamondproductItemPrim: Node = null;
    //副本
    private GiftPackproductGather: Node = null;

    //宝箱
    private CommonChestGather: Node = null;
    private BrightChestGather: Node = null;
    onLoad() {
        this.InitNode();
    }
    start() {
        this.ShowGoldMail()
        this.PurchaseGold();
        this.updateTime();
        this.schedule(this.updateTime, 1, macro.REPEAT_FOREVER);
    }
    InitNode(): void {
        this.GoldproductGather = this.node.getChildByPath("GoldMall/Node");
        this.GoldproductItemPrim = instantiate(this.GoldproductGather.children[0])

        this.MaterialproductGather = this.node.getChildByPath("MaterialMall/Node");
        this.MaterialproductItemPrim = instantiate(this.MaterialproductGather.children[0])

        this.DiamondproductGather = this.node.getChildByPath("DiamondMall/Node");
        this.DiamondproductItemPrim = instantiate(this.DiamondproductGather.children[0]);

        this.GiftPackproductGather = this.node.getChildByPath("GiftPack");

        this.CommonChestGather = this.node.getChildByPath("Chest/Nbox");
        this.BrightChestGather = this.node.getChildByPath("Chest/Gbox");
    }
    ShowGoldMail(): void {

        //金币商店
        let goldIndex = -1
        Object.values(excel.Shop_shop).forEach(item => {
            if (item.shoptype == 2 && item.is_regular == 1) {
                goldIndex++
                this.LoadMailItem(this.GoldproductGather, this.GoldproductItemPrim, ItemType.goldShop, item.ID, goldIndex);
            }
        });
        //材料商店
        let MaterialproductGatherIndex = -1
        Object.values(excel.Shop_shop).forEach(item => {
            if (item.shoptype == 1 && item.is_regular == 1) {
                MaterialproductGatherIndex++
                this.LoadMailItem(this.MaterialproductGather, this.MaterialproductItemPrim, ItemType.materialsShop, item.ID, MaterialproductGatherIndex);
            }
        });
        //钻石商店
        let diamondIndex = 0;
        Object.values(excel.Recharge_Recharge).forEach(item => {
            this.LoadMailItem(this.DiamondproductGather, this.DiamondproductItemPrim, ItemType.DiamondShop, item.ID, diamondIndex++);
        });
        //副本商店
        let item: excel.ILevelGiftPack_LevelgiftpackRow = null;
        let levelGift: excel.ILevelGiftPack_LevelgiftpackRow[] = Object.values(excel.LevelGiftPack_Levelgiftpack)
        for (let i = 0; i < levelGift.length; ++i) {
            let giftId: number = levelGift[i].ID;
            if (GM.player.mallSystem.checkpoint[giftId] == 0) {
                item = levelGift[i];
                break;
            }
        }
        if (item) {
            this.LoadMailItem(this.GiftPackproductGather, this.GiftPackproductGather, ItemType.GiftPackShop, item.ID, Indextype.No_Additional_Children)
        } else {
            //全部买完了
            this.GiftPackproductGather.active = false;
        }
        //普通宝箱
        this.LoadMailItem(this.CommonChestGather, this.BrightChestGather, ItemType.ChestShop, 1, Indextype.No_Additional_Children)
        //监听钥匙变化
        GM.EventMgr.Listen(['player.bagMap.2020.itemNum'], (proto, data: any) => {      //监听过关
            this.LoadMailItem(this.CommonChestGather, this.BrightChestGather, ItemType.ChestShop, 1, Indextype.No_Children_And_Exists);
        }, this);
        //璀璨宝箱
        this.LoadMailItem(this.BrightChestGather, this.BrightChestGather, ItemType.ChestShop, 2, Indextype.No_Additional_Children)
        //监听钥匙变化
        GM.EventMgr.Listen(['player.bagMap.2021.itemNum'], (proto, data: any) => {      //监听过关
            this.LoadMailItem(this.BrightChestGather, this.BrightChestGather, ItemType.ChestShop, 2, Indextype.No_Children_And_Exists)
        }, this);
    }
    //外部购买金币接口
    PurchaseGold(): void {
        GM.EventMgr.Listen(['PurchaseGold'], () => {
            let viewHight = this.node.getParent().getComponent(UITransform).height;
            let goldHight = this.node.getChildByName('GoldMall').getComponent(UITransform).height;
            let curHight = this.node.getComponent(UITransform).height;
            let vec3: Vec3 = this.node.getPosition();
            vec3.y = curHight - viewHight - goldHight / 2;
            this.node.setPosition(vec3);
        }, this)
    }
    LoadMailItem(productGather: Node, productItemPrim: Node, itemType: ItemType, excelId: number, index: number): void {
        let productItem: Node = UIShopCommon.GetIndexNode(productGather, productItemPrim, index, itemType)
        //  let excelId = shopRow.ID;
        UIShopCommon.SetItemLabel(productItem, excelId, itemType, index);
        UIShopCommon.SetItemButton(this, productItem, excelId, itemType, index);
    }
    //金币商店购买刷新回调
    GoldPurchaseCallback(productItem: Node, shopRow: excel.IShop_shopRow, index: number) {
        this.LoadMailItem(productItem, productItem, ItemType.goldShop, shopRow.ID, index);
    }
    //材料商店购买刷新回调
    MaterialPurchaseCallback(productItem: Node, shopRow: excel.IShop_shopRow, index: number) {
        this.LoadMailItem(productItem, productItem, ItemType.materialsShop, shopRow.ID, index);
    }
    //关卡礼包箭头事件刷新回调
    GiftPackArrowsButton(productItem: Node, ILevelGiftPack_LevelgiftpackRow: excel.ILevelGiftPack_LevelgiftpackRow, index: number) {
        this.LoadMailItem(productItem, productItem, ItemType.GiftPackShop, ILevelGiftPack_LevelgiftpackRow.ID, index);
    }
    //宝箱刷新回调
    ChestPurchaseCallback(productItem: Node, excelId: number, index: number) {
        this.LoadMailItem(productItem, productItem, ItemType.ChestShop, excelId, index);
    }
    protected updateTime(): void {
        UIShopCommon.update(ItemType.goldShop);
    }
}


