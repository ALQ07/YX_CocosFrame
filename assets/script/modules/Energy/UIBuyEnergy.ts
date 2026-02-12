import { _decorator, Button, Component, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { Goods } from '../Common/Item/Goods';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIBuyEnergy')
export class UIBuyEnergy extends Component {
    private itemNode: Node = null;
    private residue: number = null;
    private countLabel: Label = null;//购买数
    private buyPriceLabel: Label = null;//购买价格
    private count: number = 1;
    private buyCount = 0;
    private purchaseCallback: (residue: number) => void;
    start() {
        this.InitLabel();
        this.InitButton();
        this.InitGoods();
    }
    protected onLoad(): void {
        this.itemNode = this.node.getChildByName("bg");
        this.residue = this.node.getComponent(UIComponent).arg.residue;
        this.purchaseCallback = this.node.getComponent(UIComponent).arg.PurchaseCallback;
        this.countLabel = this.itemNode.getChildByPath("add_group/num").getComponent(Label);
        this.buyPriceLabel = this.itemNode.getChildByPath("btn_buy/price/Label").getComponent(Label);
    }

    InitLabel(): void {
        this.SetLimitLabel();
        this.SetBuyCount();
        this.SetBuyPrice();
    }
    //设置限制数
    SetLimitLabel(): void {
        let limitLabel: Label = this.itemNode.getChildByPath("times_group/times").getComponent(Label);
        limitLabel.string = this.residue.toString();
    }
    //购买数
    SetBuyCount(): void {
        this.countLabel.string = this.count.toString();
    }
    //购买价格
    SetBuyPrice(): void {
        this.buyCount = this.count * excel.Constant_constant[20].Value1;
        this.buyPriceLabel.string = this.buyCount.toString();
    }
    InitButton(): void {
        this.SetLeftButton();
        this.SetRightButton();
        this.SetBuyButton();
        this.SetCloseButton();
    }
    //减少按钮
    SetLeftButton(): void {
        let leftButton: Node = this.itemNode.getChildByPath("add_group/reduce");
        leftButton.on(Button.EventType.CLICK, () => {
            this.NumberChangeCallback(this.count - 1);
        })
    }
    //增加按钮
    SetRightButton(): void {
        let rightButton: Node = this.itemNode.getChildByPath("add_group/add");
        rightButton.on(Button.EventType.CLICK, () => {
            this.NumberChangeCallback(this.count + 1);
        })
    }
    //数字改变回调
    NumberChangeCallback(tmpCount: number): void {
        do {
            if (tmpCount <= 1) {
                this.count = 1;
                break;
            }
            if (tmpCount > this.residue) {
                //剩余数为0时显示1
                this.count = this.residue ? this.residue : 1;
                break;
            }
            this.count = tmpCount;
        } while (0)
        this.SetBuyCount();
        this.SetBuyPrice();
    }
    //购买按钮
    SetBuyButton(): void {
        let buyButton: Node = this.itemNode.getChildByName("btn_buy");
        buyButton.on(Button.EventType.CLICK, () => {
            let currency: number = GM.player.bagMap[1001] ? GM.player.bagMap[1001].itemNum : 0;
            if (currency < this.buyCount) {
                Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
                return;
            }
            if (this.residue <= 0) {
                //次数不够
                return;


            }
            GM.Network.SendMsg(11710, {
                op: 3,
                num: this.count
            }, (proto, data: any) => {
                if (data.errCode == 0) {
                    let reward: { [key: string]: number } = {};
                    reward[1003] = this.count * 15;
                    GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                    this.residue = data.timesMap[3];
                    //检查数是否正常并设置相关字符
                    this.NumberChangeCallback(this.count);
                    //设置限制数
                    this.SetLimitLabel();
                    //修改上一个页面的回调
                    this.purchaseCallback(this.residue);
                }
            }, this)
        }
        )
    }
    //关闭按钮
    SetCloseButton(): void {
        let closeButton: Node = this.itemNode.getChildByName("close");
        closeButton.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    //商品初始化
    InitGoods(): void {
        this.itemNode.getChildByName("Goods").getComponent(Goods).init(1003, { num: 15 });
    }
}


