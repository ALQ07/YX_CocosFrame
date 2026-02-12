import { _decorator, Button, Component, EditBox, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;
export interface UIPurchaseUIArg extends UIArg {
    purchaseShopRow: excel.IShop_shopRow//商城表
    purchaseCallback?: () => void;//成功回调
};
@ccclass('UIPurchase')
export class UIPurchase extends Component {
    // private purchaseCount: number;
    private shopRow: excel.IShop_shopRow;
    private itemRow: excel.IItem_itemRow
    private itemNode: Node;
    private purchaseCount: number = 0;//已购买的数量
    private residue: number = 0;//剩余购买数量
    private lastValidText: string = '1';//上一个有效值
    private leftButton: Node;//减按钮
    private rightButton: Node;//加按钮
    private purchaseButton: Node;//购买按钮
    private buttonLabel: Label;
    private closeButton: Node;//关闭按钮
    private iconButton: Node;
    private editBox: EditBox
    private maxBtn: Node
    private purchaseCallback: () => void;
    start() {
        this.InitNode();
    }
    protected onLoad(): void {
        this.shopRow = this.getComponent(UIComponent).arg.purchaseShopRow;
        this.purchaseCallback = this.getComponent(UIComponent).arg.purchaseCallback;
        this.itemRow = excel.Item_item[this.shopRow.item[0][0]];
        this.itemNode = this.node.getChildByPath("bg/item")
        if (GM.player.mallSystem.mallInfo) {
            this.purchaseCount = GM.player.mallSystem.mallInfo[this.shopRow.ID].Purchased ? GM.player.mallSystem.mallInfo[this.shopRow.ID].Purchased : 0;
        }
        this.residue = this.shopRow.Buytimes - this.purchaseCount;
        this.editBox = this.itemNode.getChildByPath("purchaseCount/editBox").getComponent(EditBox);
        this.leftButton = this.itemNode.getChildByPath("purchaseCount/button1");
        this.rightButton = this.itemNode.getChildByPath("purchaseCount/button2");
        this.purchaseButton = this.node.getChildByPath("bg/purchaseButton");
        this.buttonLabel = this.purchaseButton.getChildByPath("buttonIcon/label").getComponent(Label);
        this.closeButton = this.node.getChildByPath("bg/title/button");
        this.iconButton = this.itemNode.getChildByName("item");
        this.maxBtn = this.node.getChildByPath("bg/btn_max");
    }
    InitNode(): void {
        this.InitItem();
        this.InitEditBox();
        this.InitButton();
    }
    InitItem(): void {
        //商品名称初始化
        let itemName: Node = this.itemNode.getChildByName("itemLabel");
        itemName.getComponent(Label).string = this.itemRow.Name;
        //商品图片初始化
        let itemIcon: Node = this.itemNode.getChildByName("item");
        //商品数量初始化
        let itemCount: Node = itemIcon.getChildByName("itemCount");
        itemCount.getComponent(Label).string = this.shopRow.item[0][1].toString();
        this.InitpurchaseCount()

    }
    InitpurchaseCount() {
        //剩余次数初始化
        let itemLimit: Node = this.itemNode.getChildByName("limit");
        itemLimit.getComponent(Label).string = "剩余次数：" + this.residue.toString();
        //购买所需货币初始化
        if (this.residue > 0) {
            this.buttonLabel.string = (this.shopRow.CurrencyNum[0][2]).toString();
        }
        else {
            this.purchaseButton.getChildByName("buttonIcon").active = false;;
            this.purchaseButton.getChildByName("label2").active = true;
            this.purchaseButton.getComponent(Sprite).grayscale = true;
            this.purchaseButton.off(Button.EventType.CLICK);
        }
    }
    InitButton() {
        //关闭按钮
        this.closeButton.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node)
        })
        //减数量
        this.leftButton.on(Button.EventType.CLICK, () => {
            this.EditCallback((Number(this.lastValidText) - 1).toString());
        })
        //加数量
        this.rightButton.on(Button.EventType.CLICK, () => {
            this.EditCallback((Number(this.lastValidText) + 1).toString());
        })
        this.maxBtn.on(Button.EventType.CLICK, () => {
            this.lastValidText = this.residue.toString();
            this.EditCallback(this.lastValidText);
        })
        //获取需要的货币数
        let needCurrency: number = this.shopRow.CurrencyNum[0][2];
        //点击购买
        let currencyId: number = this.shopRow.CurrencyNum[0][1];
        this.purchaseButton.on(Button.EventType.CLICK, () => {
            let num: number = Number(this.lastValidText);
            let currency: number = GM.player.bagMap[currencyId] ? GM.player.bagMap[currencyId].itemNum : 0;
            //货币不够
            if (currency < needCurrency * num) {
                Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
                return;
            }
            GM.Network.SendMsg(11102, { productId: this.shopRow.ID, num: num }, (proto, data: any) => {
                if (data.code == 0) {
                    //获得道具
                    // let reward: { [key: string]: number } = {};
                    // reward[this.shopRow.item[0][0]] = Number(this.lastValidText) * this.shopRow.item[0][1];
                    GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
                    //购买成功，剩余数变化
                    if (GM.player.mallSystem.mallInfo) {
                        this.purchaseCount = GM.player.mallSystem.mallInfo[this.shopRow.ID].Purchased ? GM.player.mallSystem.mallInfo[this.shopRow.ID].Purchased : 0;
                    }
                    this.residue = this.shopRow.Buytimes - this.purchaseCount;
                    this.InitpurchaseCount()
                    //重新根据数字初始化货币
                    this.EditCallback(this.editBox.string);
                    if (this.purchaseCallback) {
                        //刷新上个页面的参数
                        this.purchaseCallback()
                    }
                }
            }, this)
        })
        //图片详情
        this.iconButton.on(Button.EventType.CLICK, () => {
            // GM.UIMgr.Open(UIEnum.UIStoreDetails, {
            //     itemId: this.shopRow.item[0][0],
            //     itemCount: this.shopRow.item[0][1]
            // } as UIPurchaseUIArg);
            GM.UIMgr.Open(UIEnum.UIItemtip, {
                id: this.shopRow.item[0][0],
                num: this.shopRow.item[0][1],
            } as any);
        })
    }
    InitEditBox() {
        this.editBox.node.on("text-changed", (node) => {
            this.EditCallback(node.string);
        })
    }
    EditCallback(newText: string) {
        let isValid: boolean = true; // 假设输入是有效的 
        do {
            if (!/^\d*$/.test(newText)) {
                isValid = false;
                break;
            }
            if (Number(newText) > this.residue || Number(newText) < 1) {
                isValid = false;
                break;
            }
            let currencyId: number = this.shopRow.CurrencyNum[0][1];
            let currencyCount = GM.player.bagMap[currencyId] ? GM.player.bagMap[currencyId].itemNum : 0;
            if (currencyCount < (Number(newText) * this.shopRow.CurrencyNum[0][2])) {
                isValid = false;
                break;
            }
        }
        while (0)
        if (!isValid) {
            //当购买后大于剩余数
            if (Number(this.lastValidText) > this.residue) {
                this.lastValidText = (this.residue ? this.residue : 1).toString();
            }
            this.editBox.string = this.lastValidText;
            //更新货币数量
            // let purchaseLabel: Node = this.purchaseButton.getChildByName("buttonIcon/label");
            this.buttonLabel.getComponent(Label).string = (Number(this.lastValidText) * this.shopRow.CurrencyNum[0][2]).toString();
        } else {
            // 如果输入合理，则更新有效文本  
            this.editBox.string = this.lastValidText = this.lastValidText = newText;
            //更新货币数量
            // let purchaseLabel: Node = this.purchaseButton.getChildByName("buttonIcon/label");
            this.buttonLabel.getComponent(Label).string = (Number(newText) * this.shopRow.CurrencyNum[0][2]).toString();
        }
    }

}


