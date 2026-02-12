import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
const { ccclass, property } = _decorator;

@ccclass('UIDiamondShop')
export class UIDiamondShop extends Component {
    private rechargeSet: Node;
    private recharge: Node;
    private purchaseLabel: string;
    private purchaseGiftLabel: any;
    private purchasePriceLabel: string;
    protected onLoad(): void {
        this.rechargeSet = this.node.getChildByPath('bg/ScrollView/view/layout');
        this.recharge = instantiate(this.rechargeSet.children[0]);
        this.rechargeSet.removeAllChildren();
        let purchaseLabelNode: Label = this.recharge.getChildByPath("item/bg-001/rd_amount").getComponent(Label);
        this.purchaseLabel = purchaseLabelNode.string;
        let purchaseGiftLabelNode: Label = this.recharge.getChildByPath("item/title/desc").getComponent(Label);
        this.purchaseGiftLabel = purchaseGiftLabelNode.string;
        let purchasePriceLabelNode: Label = this.recharge.getChildByPath("button/rd_recharge").getComponent(Label);
        this.purchasePriceLabel = purchasePriceLabelNode.string;
    }
    start() {
        this.InitCloseButton();
        this.InitAllRecharge();
    }
    InitAllRecharge(): void {
        Object.values(excel.Recharge_Recharge).forEach(item => {
            let recharge: Node = instantiate(this.recharge);
            this.rechargeSet.addChild(recharge);
            this.InitRecharge(recharge, item);
        })
    }
    InitRecharge(recharge: Node, rechargeRow: excel.IRecharge_RechargeRow): void {
        this.InitLabel(recharge, rechargeRow);
        this.InitButton(recharge, rechargeRow);
    }
    InitLabel(recharge: Node, rechargeRow: excel.IRecharge_RechargeRow): void {
        this.InitRechargeCount(recharge, rechargeRow)
        this.InitRechargeGift(recharge, rechargeRow);
    }
    InitRechargeCount(recharge: Node, rechargeRow: excel.IRecharge_RechargeRow): void {
        let purchaseLabelNode: Label = recharge.getChildByPath("item/bg-001/rd_amount").getComponent(Label);
        if (!this.purchaseLabel) {
            this.purchaseLabel = purchaseLabelNode.string;
        }
        purchaseLabelNode.string = this.purchaseLabel.replace("%d", rechargeRow.RewardNum.toString());
    }
    InitRechargeGift(recharge: Node, rechargeRow: excel.IRecharge_RechargeRow): void {
        let purchaseGiftNode: Node = recharge.getChildByPath("item/title");
        let purchaseGiftLabelNode: Label = purchaseGiftNode.getChildByPath("desc").getComponent(Label);
        let haveGift: number = GM.player.rechargeSystem.recharge ? GM.player.rechargeSystem.recharge[rechargeRow.ID] : 0;
        if (haveGift) {
            //已经赠送过首充了
            purchaseGiftNode.active = false;
            return;
        }
        purchaseGiftLabelNode.string = this.purchaseGiftLabel.replace("%d", rechargeRow.Gift.toString());
        GM.EventMgr.Listen(['player.rechargeSystem.recharge.' + rechargeRow.ID.toString()], () => {
            if (GM.player.rechargeSystem.recharge[rechargeRow.ID] == 1) {
                //首充已经赠送
                purchaseGiftNode.active = false;
            }
        }, this)
    }
    InitButton(recharge: Node, rechargeRow: excel.IRecharge_RechargeRow): void {
        this.InitPurchaseButton(recharge, rechargeRow);
    }
    InitCloseButton(): void {
        let closeBtn: Node = this.node.getChildByPath('bg/btn_close');
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(GM.UIMgr.FindByClass(UIDiamondShop));
        })
    }
    InitPurchaseButton(recharge: Node, rechargeRow: excel.IRecharge_RechargeRow): void {
        let purchaseBtn: Node = recharge.getChildByPath("button");
        let purchasePriceLabelNode: Label = purchaseBtn.getChildByPath("rd_recharge").getComponent(Label);
        purchasePriceLabelNode.string = this.purchasePriceLabel.replace("%d", rechargeRow.num.toString())
        purchaseBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11300, { id: rechargeRow.ID }, (proto, data: any) => {
                if (data.code == 0) {
                    GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
                }
            }, this);
        })
    }


}


