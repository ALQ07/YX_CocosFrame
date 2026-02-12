import { _decorator, Component, Node, Sprite, Button, instantiate, Label } from 'cc';
const { ccclass, property } = _decorator;
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIMailShop } from './UIMailShop'
import { ShopFunc } from './Shopfunc';
import { Indextype, UITipUIArg } from './UIShopCommon';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
export class GiftPackShop extends ShopFunc {
    //同步关卡信息到左右按钮
    private curIndex: number = 0;
    //防止重复注册事件
    private arrowAlreadly: boolean = false;
    private buttonAlreadly: boolean = false;
    private ablePurchase: number[] = [];
    private good: Node;
    private goodSet: Node;
    private productItemName: Node
    private productItemPurchaseLabel: Node
    private productItemLimit: Label;
    private productPurchaseButton: Node
    private LabelNode: Node;
    private leftArrow: Node;
    private rightArrow: Node;
    //设置商店商品的所有文字
    SetItemLabel(productItem: Node, excelId: number, index: number = -1): void {
        let ILevelGiftPack_LevelgiftpackRow: excel.ILevelGiftPack_LevelgiftpackRow = excel.LevelGiftPack_Levelgiftpack[excelId];
        if (index == Indextype.No_Additional_Children) {
            this.productItemName = productItem.getChildByPath("Gftbg/Sprite/Desc");
            this.productItemPurchaseLabel = productItem.getChildByPath("Gftbg/Button/icon");
            this.productItemLimit = productItem.getChildByPath("Gftbg/Button/limit").getComponent(Label);
            this.SetItemName(ILevelGiftPack_LevelgiftpackRow, productItem)
            this.SetPurchaseCount(ILevelGiftPack_LevelgiftpackRow, productItem);
            return
        }
        if (index == Indextype.No_Children_And_Exists) {
            this.SetItemName(ILevelGiftPack_LevelgiftpackRow, productItem)
            this.SetPurchaseCount(ILevelGiftPack_LevelgiftpackRow, productItem);
        }
        //递增的多个商品
    }
    //设置商店商品的按钮
    SetItemButton(shopComponent: UIMailShop, productItem: Node, excelId: number, index: number): void {
        //不递归的商品
        if (index == Indextype.No_Additional_Children) {
            this.productPurchaseButton = productItem.getChildByPath("Gftbg/Button");
            this.LabelNode = productItem.getChildByPath("Gftbg/tipbg");
            if (!this.arrowAlreadly) {
                this.SetArrowsButton(shopComponent, productItem, excelId);
            }
            this.SetPurchaseButton(shopComponent, productItem, excelId, index);
            this.goodSet = productItem.getChildByPath('Gftbg/RewardShow');
            this.good = this.goodSet.children[0];
            this.InitGoods(productItem);
            this.ListenPass(shopComponent);
            this.ListenShowLevel(shopComponent, productItem);
        }
        if (index == Indextype.No_Children_And_Exists) {
            this.SetPurchaseButton(shopComponent, productItem, excelId, index);
            this.InitGoods(productItem);
        }
    }
    //获取商店商品所在的孩子节点
    GetIndexNode(productGather: Node, productItemprime: Node, index: number): Node {
        if (index == Indextype.No_Additional_Children) {
            return productGather;
        }
        if (index == Indextype.No_Children_And_Exists) {
            return productGather;
        }
        while (!productGather.children[index]) {
            let tmpMode: Node = instantiate(productItemprime)
            tmpMode.setParent(productGather);
        }

        return productGather.children[index];
    }
    //设置礼包名称
    SetItemName(giftPackRow: excel.ILevelGiftPack_LevelgiftpackRow, productItem: Node): void {
        this.productItemName.getComponent(Label).string = giftPackRow.Name;

    }
    //设置按钮所需货币数量
    SetPurchaseCount(giftPackRow: excel.ILevelGiftPack_LevelgiftpackRow, productItem: Node): void {
        this.productItemPurchaseLabel.getChildByName("num").getComponent(Label).string = giftPackRow.price[0][1].toString();

    }
    //设置购买限制
    SetItemLimit(giftPackRow: excel.ILevelGiftPack_LevelgiftpackRow, productItem: Node): void {
        let purchaseCount: number = 0;
        if (GM.player.mallSystem.checkpoint) {
            purchaseCount = GM.player.mallSystem.checkpoint[giftPackRow.ID];
        }
        this.productItemLimit.string = "终生限购" + purchaseCount.toString() + '/';
        this.productItemLimit.string = this.productItemLimit.string + giftPackRow.Limit.toString();
    }
    SetItemProductName(giftPackRow: excel.ILevelGiftPack_LevelgiftpackRow, productItem: Node, index: number): void {

    }
    //初始化货物
    InitGoods(productItem: Node): void {
        this.goodSet.removeAllChildren();
        let reward: number[][] = excel.LevelGiftPack_Levelgiftpack[this.ablePurchase[this.curIndex]].Reward;
        let i = 0;
        for (; i < reward.length; ++i) {

            let good: Node = instantiate(this.good);
            good.setParent(this.goodSet);
            good.getComponent(Goods).init(reward[i][0], { num: reward[i][1] });
        }
    }
    //设置商店商品的图片
    SetItemIcon(productItem: Node, excelId: number): void {

    }
    //箭头按钮设置
    SetArrowsButton(shopComponent: UIMailShop, productItem: Node, excelId: number) {
        let productItemLeftArrow: Node = productItem.getChildByPath("Gftbg/L");
        let productItemRightArrow: Node = productItem.getChildByPath("Gftbg/R");
        this.curIndex = 0;
        this.InitAblePurchase();
        productItemLeftArrow.off(Button.EventType.CLICK);
        productItemRightArrow.off(Button.EventType.CLICK);
        productItemLeftArrow.on(Button.EventType.CLICK, () => {
            this.SetArrowsButtonCallback(true, false, shopComponent, productItem);
        })
        productItemRightArrow.on(Button.EventType.CLICK, () => {
            this.SetArrowsButtonCallback(false, true, shopComponent, productItem);
        })
        this.leftArrow = productItemLeftArrow;
        this.rightArrow = productItemRightArrow;
        //箭头事件已经初始化
        this.arrowAlreadly = true;
        //最初的情况
        this.DecideArrowShow();
    }
    InitAblePurchase(): void {
        this.ablePurchase.length = 0;
        let levelGift: excel.ILevelGiftPack_LevelgiftpackRow[] = Object.values(excel.LevelGiftPack_Levelgiftpack)
        for (let i = 0; i < levelGift.length; ++i) {
            let giftId: number = levelGift[i].ID;
            if (GM.player.mallSystem.checkpoint[giftId] == 0) {
                this.ablePurchase.push(giftId);
            }
        }
    }
    //设置商品是否无法购买
    SetProductDisable(): boolean {
        let ILevelGiftPack_LevelgiftpackRow: excel.ILevelGiftPack_LevelgiftpackRow = excel.LevelGiftPack_Levelgiftpack[this.ablePurchase[this.curIndex]]
        let curPass: number = GM.player.playerInfo.battleIndex - 1;
        if (ILevelGiftPack_LevelgiftpackRow.condition > curPass) {
            this.productPurchaseButton.active = false;
            this.LabelNode.active = true;
            this.LabelNode.getChildByName("Label").getComponent(Label).string = '通关' + excel.Scene_Scene[ILevelGiftPack_LevelgiftpackRow.condition].scene_order.toString() + '关后可购买'
            return true;
        }
        this.productPurchaseButton.active = true;
        this.LabelNode.active = false;
        return false;
    }
    //购买按钮设置
    SetPurchaseButton(shopComponent: UIMailShop, productItem: Node, excelId: number, index: number) {
        //   let ILevelGiftPack_LevelgiftpackRow: excel.ILevelGiftPack_LevelgiftpackRow = excel.LevelGiftPack_Levelgiftpack[excelId];
        this.SetProductDisable()
        if (index == Indextype.No_Additional_Children && !this.buttonAlreadly) {
            this.productPurchaseButton.on(Button.EventType.CLICK, () => {
                this.SetPurchaseButtonCallback(shopComponent, productItem);
            })
            //事件已初始化
            this.buttonAlreadly = true;
        }
    }
    //监听过关
    ListenPass(shopComponent: UIMailShop): void {
        GM.EventMgr.Listen(['player.playerInfo.battleIndex'], () => {
            if (this.ablePurchase.length == 0) {
                return;//已经买完||关卡未解锁
            }
            if (excel.LevelGiftPack_Levelgiftpack[this.ablePurchase[this.curIndex]].condition == GM.player.playerInfo.battleIndex - 1) {
                //显示当前礼包且关卡符合要求
                this.SetProductDisable();
                this.DecideArrowShow();
            }
        }, shopComponent);
    }
    //监听等级要求
    ListenShowLevel(shopComponent: UIMailShop, productItem: Node): void {
        if (excel.LevelGiftPack_Levelgiftpack[this.ablePurchase[this.curIndex]].ShowLevel > GM.player.playerInfo.level) {
            //等级不够
            productItem.active = false;
        }
        GM.EventMgr.Listen(['player.playerInfo.level'], (proto, data: any) => {
            if (this.ablePurchase.length == 0) {
                return;//已经买完
            }
            if (this.ablePurchase[this.curIndex + 1] && (Number(data.old) < excel.LevelGiftPack_Levelgiftpack[this.ablePurchase[this.curIndex + 1]].ShowLevel
                && Number(data.new) >= excel.LevelGiftPack_Levelgiftpack[this.ablePurchase[this.curIndex + 1]].ShowLevel)) {
                //刷新箭头
                this.DecideArrowShow();
            }
            if (Number(data.old) < excel.LevelGiftPack_Levelgiftpack[this.ablePurchase[this.curIndex]].ShowLevel
                && Number(data.new) >= excel.LevelGiftPack_Levelgiftpack[this.ablePurchase[this.curIndex]].ShowLevel) {
                //等级满足
                productItem.active = true;
                this.SetArrowsButtonCallback(false, false, shopComponent, productItem);
            }
        }, shopComponent);
    }
    //购买按钮回调
    SetPurchaseButtonCallback(shopComponent: UIMailShop, productItem: Node) {
        let ILevelGiftPack_LevelgiftpackRow: excel.ILevelGiftPack_LevelgiftpackRow = excel.LevelGiftPack_Levelgiftpack[this.ablePurchase[this.curIndex]];
        //获取需要的货币数
        let needCurrency: number = ILevelGiftPack_LevelgiftpackRow.price[0][1]
        let currency: number = GM.player.bagMap[1001] ? GM.player.bagMap[1001].itemNum : 0;
        //货币不够
        if (currency < needCurrency) {
            Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
            return;
        }
        GM.Network.SendMsg(11101, { id: this.ablePurchase[this.curIndex] }, (proto, data: any) => {
            if (data.code == 0) {
                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                this.ablePurchase.splice(this.curIndex, 1);
                //往后顺延
                --this.curIndex;
                this.SetArrowsButtonCallback(false, true, shopComponent, productItem);
            }
        }, shopComponent)
    }
    //判断左右箭头是否存在
    DecideArrowShow(): void {
        let rightIndex: number = this.curIndex + 1;
        let leftIndex: number = this.curIndex - 1;
        let haveRight: boolean = true;
        let haveleft: boolean = true;
        if (rightIndex >= this.ablePurchase.length) {
            haveRight = false;
        }
        if (leftIndex < 0) {
            haveleft = false;
        }
        // let curPass: number = GM.player.playerInfo.battleIndex - 1;
        if (haveRight && excel.LevelGiftPack_Levelgiftpack[this.ablePurchase[rightIndex]].ShowLevel > GM.player.playerInfo.level) {
            haveRight = false;

        }
        //需要设置左边按钮
        if (haveRight) {
            this.rightArrow.active = true;
        }
        else {
            this.rightArrow.active = false;
        }
        //需要设置右边按钮
        if (haveleft) {
            this.leftArrow.active = true;
        }
        else {
            this.leftArrow.active = false;
        }
    }
    //设置左右按钮的点击事件
    SetArrowsButtonCallback(left: boolean, right: boolean, shopComponent: UIMailShop, productItem: Node): void {
        if (right) {
            ++this.curIndex;
            if (this.curIndex >= this.ablePurchase.length) {
                //后面的礼包买完了
                left = true;
            }
        }
        if (left) {
            this.curIndex--;
        }
        if (this.curIndex < 0) {
            //没有礼包可以买
            productItem.active = false;
            return;
        }
        if (excel.LevelGiftPack_Levelgiftpack[this.ablePurchase[this.curIndex]].ShowLevel > GM.player.playerInfo.level) {
            //等级不够
            productItem.active = false;
            return;
        }
        this.DecideArrowShow();
        shopComponent.GiftPackArrowsButton(productItem, excel.LevelGiftPack_Levelgiftpack[this.ablePurchase[this.curIndex]], Indextype.No_Children_And_Exists);
    }
    update(): void {

    }
}
