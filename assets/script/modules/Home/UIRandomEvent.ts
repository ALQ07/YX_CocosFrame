import { _decorator, Button, color, Component, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;

@ccclass('UIRandomEvent')
export class UIRandomEvent extends Component {
    //private serverId: number;//后端数组索引
    private curCurrency: number;

    //节点
    private randomEventNode: Node;
    private refuseBtn: Node;//拒绝购买
    private purchaseBtn: Node;//购买
    private freePuchaseBtn: Node;//视频购买

    start() {
        this.InitAllNode();
        this.SetPurchaseBtn();
        this.SetRefuseBtn();
        this.SetFreePurchaseBtn();
    }
    protected onLoad(): void {
        GM.EventMgr.Listen(["player.playerInfo.randomEvent"], (proto: number, data: any) => {
            //当购买后后端会刷新随机事件
            this.InitAllNode();
        }, this)
        this.randomEventNode = this.node.getChildByName("bg");
        this.purchaseBtn = this.randomEventNode.getChildByPath("Content/btngroup/btn_bug");
        this.refuseBtn = this.randomEventNode.getChildByPath("Content/btngroup/btn_no");
        this.freePuchaseBtn = this.randomEventNode.getChildByPath("Content/btngroup/btn_free");

    }
    InitAllNode(): void {
        if (GM.player.playerInfo.randomEvent.length < 1) {
            //没有随机事件
            GM.UIMgr.Close(this.node);
            return;
        }
        this.node.active = true;
        let eventRow: excel.IRandomEvent_RandomEventRow = excel.RandomEvent_RandomEvent[GM.player.playerInfo.randomEvent[0].id]
        this.SetEventRole();
        this.SetGoods(eventRow);
        this.SetEventStore(eventRow);
        this.SetPurchaseInfo(eventRow);
    }
    //设置事件角色
    SetEventRole(): void {
        let modelNode = this.node.getChildByName("model");
    }
    //设置道具信息
    SetGoods(eventRow: excel.IRandomEvent_RandomEventRow): void {
        this.randomEventNode.getChildByPath("Content/rewardlist/Goods").getComponent(Goods).init(eventRow.reward_1[0][0], { num: eventRow.reward_1[0][1] });
    }
    //设置事件故事
    SetEventStore(eventRow: excel.IRandomEvent_RandomEventRow): void {
        let eventLabel: Label = this.randomEventNode.getChildByPath("Content/desc").getComponent(Label);
        eventLabel.string = eventRow.Story;
    }
    //设置购买情况
    SetPurchaseInfo(eventRow: excel.IRandomEvent_RandomEventRow): void {
        switch (eventRow.Eventtype) {
            case 1:
                this.PuchaseOfCurrency(eventRow);
                break;
            case 2:
                this.FreePurchase();
                break;
            default:
                break;
        }
    }
    //使用货币购买
    PuchaseOfCurrency(eventRow: excel.IRandomEvent_RandomEventRow): void {
        this.freePuchaseBtn.active = false;
        this.purchaseBtn.active = true;
        this.refuseBtn.active = true;
        //设置货币
        this.curCurrency = GM.player.bagMap[eventRow.price[0][0]] ? GM.player.bagMap[eventRow.price[0][0]].itemNum : 0;
        let currencyLabel: Label = this.purchaseBtn.getChildByPath("costLabel/Num").getComponent(Label);
        currencyLabel.string = this.curCurrency.toString();
        //设置价格
        let costCurrency: number = eventRow.price[0][1];
        let priceLabel: Label = this.purchaseBtn.getChildByPath("costLabel/Num3").getComponent(Label);
        priceLabel.string = costCurrency.toString();
        //货币不足
        if (this.curCurrency < costCurrency) {
            currencyLabel.color = color(255, 0, 0);
            return;
        }
        //货币足够
        currencyLabel.color = color(0, 255, 127);


    }
    //购买按钮
    SetPurchaseBtn(): void {
        //设置购买按钮
        this.purchaseBtn.on(Button.EventType.CLICK, () => {
            let eventRow: excel.IRandomEvent_RandomEventRow = excel.RandomEvent_RandomEvent[GM.player.playerInfo.randomEvent[0].id]
            if (this.curCurrency < eventRow.price[0][1]) {
                Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
                return
            }
            GM.Network.SendMsg(11700, {
                function: 3,
                id: 0,
                num: 1
            }, (proto, data: any) => {
                // let reward: { [key: string]: number } = {};
                // reward[eventRow.reward_1[0][0]] = eventRow.reward_1[0][1];
                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
            }, this)
        })
    }
    //拒绝购买按钮
    SetRefuseBtn(): void {
        this.refuseBtn.on(Button.EventType.CLICK, () => {
            let eventRow: excel.IRandomEvent_RandomEventRow = excel.RandomEvent_RandomEvent[GM.player.playerInfo.randomEvent[0].id]
            GM.Network.SendMsg(11700, {
                function: 3,
                id: 0,
                num: 0
            }, (proto, data: any) => {
                // let reward: { [key: string]: number } = {};
                // reward[eventRow.reward_2[0][0]] = eventRow.reward_2[0][1];
                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
            }, this)
        })
    }
    //视频购买
    FreePurchase(): void {
        this.freePuchaseBtn.active = true;
        this.purchaseBtn.active = false;
        this.refuseBtn.active = false;
    }
    //视频购买按钮
    SetFreePurchaseBtn(): void {
        this.freePuchaseBtn.on(Button.EventType.CLICK, () => {
            let eventRow: excel.IRandomEvent_RandomEventRow = excel.RandomEvent_RandomEvent[GM.player.playerInfo.randomEvent[0].id]
            GM.Network.SendMsg(11700, {
                function: 3,
                id: 0,
                num: 1
            }, (proto, data: any) => {
                // let reward: { [key: string]: number } = {};
                // reward[eventRow.reward_1[0][0]] = eventRow.reward_1[0][1];
                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
            }, this)
        })
    }
}


