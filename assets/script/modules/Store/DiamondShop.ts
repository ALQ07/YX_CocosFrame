import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { ShopFunc } from './Shopfunc';
import { UIMailShop } from './UIMailShop';
import { Indextype } from './UIShopCommon';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
const { ccclass, property } = _decorator;

export class DiamondShop extends ShopFunc {
    private purchaseLabel: string = null;
    private purchaseGiftLabel: string = null;
    private purchasePriceLabel: string = null;
    //设置商店商品的所有文字
    SetItemLabel(productItem: Node, excelId: number, index: number): void {
        let curRecharge_RechargeRow = excel.Recharge_Recharge[excelId];
        this.SetPurchaseCount(productItem, curRecharge_RechargeRow);
        this.SetPurchasePrice(productItem, curRecharge_RechargeRow);
    }
    //购买钻石数量
    SetPurchaseCount(productItem: Node, curRecharge_RechargeRow: excel.IRecharge_RechargeRow) {
        let purchaseLabelNode: Label = productItem.getChildByPath("item/bg-001/rd_amount").getComponent(Label);
        if (!this.purchaseLabel) {
            this.purchaseLabel = purchaseLabelNode.string;
        }
        purchaseLabelNode.string = this.purchaseLabel.replace("%d", curRecharge_RechargeRow.RewardNum.toString());

    }
    //购买赠送数量
    SetPurchaseGift(shopComponent: UIMailShop, productItem: Node, curRecharge_RechargeRow: excel.IRecharge_RechargeRow) {
        let purchaseGiftNode: Node = productItem.getChildByPath("item/title");
        let purchaseGiftLabelNode: Label = purchaseGiftNode.getChildByPath("desc").getComponent(Label);
        if (!this.purchaseGiftLabel) {
            this.purchaseGiftLabel = purchaseGiftLabelNode.string;
        }
        let haveGift: number = GM.player.rechargeSystem.recharge ? GM.player.rechargeSystem.recharge[curRecharge_RechargeRow.ID] : 0;
        if (haveGift) {
            //已经赠送过首充了
            purchaseGiftNode.active = false;
            return;
        }
        purchaseGiftLabelNode.string = this.purchaseGiftLabel.replace("%d", curRecharge_RechargeRow.Gift.toString());
        GM.EventMgr.Listen(['player.rechargeSystem.recharge.' + curRecharge_RechargeRow.ID.toString()], () => {
            if (GM.player.rechargeSystem.recharge[curRecharge_RechargeRow.ID] == 1) {
                //首充已经赠送
                purchaseGiftNode.active = false;
            }
        }, shopComponent)
    }
    //购买价格
    SetPurchasePrice(productItem: Node, curRecharge_RechargeRow: excel.IRecharge_RechargeRow) {
        let purchasePriceLabelNode: Label = productItem.getChildByPath("button/rd_recharge").getComponent(Label);
        if (!this.purchasePriceLabel) {
            this.purchasePriceLabel = purchasePriceLabelNode.string;
        }
        purchasePriceLabelNode.string = this.purchasePriceLabel.replace("%d", curRecharge_RechargeRow.num.toString())
    }
    //设置商店商品的图片
    //abstract SetItemIcon(productItem: Node, excelId: number, index: number): void
    //设置商店商品的按钮
    SetItemButton(shopComponent: UIMailShop, productItem: Node, excelId: number, index: number): void {
        let curRecharge_RechargeRow = excel.Recharge_Recharge[excelId];
        let purchaseBtn: Node = productItem.getChildByPath("button");
        this.SetPurchaseGift(shopComponent, productItem, curRecharge_RechargeRow);
        purchaseBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11300, { id: curRecharge_RechargeRow.ID }, (proto, data: any) => {
                if (data.code == 0) {
                    // let reward: { [key: string]: number } = {};
                    // reward[1001] = purchaseNum;
                    GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
                }
            }, shopComponent);
        })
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
    update(): void {

    }
}


