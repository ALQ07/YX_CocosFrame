import { _decorator, Button, Component, Label, macro, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { Goods } from '../Common/Item/Goods';
import Utils from '../../../GM/Utils/Utils';
import Network from '../../../GM/Network/Network';
const { ccclass, property } = _decorator;
interface UIBuyEnergyUIArg extends UIArg {
    //剩余次数
    residue: number;
    //修改回调
    PurchaseCallback: (residue: number) => void
}
@ccclass('UIEnergy')
export class UIEnergy extends Component {
    private freeEnergy: Node = null;
    //剩余数
    private freeEnergyResidue: number = 0;
    private freeEnergyResidueString: string = null;
    private timestamp: number = 0;//时间戳
    private energy: Node = null;
    private energyResidue: number = 0;
    private energyResidueString: string = null;
    private beforeEnergy: Node = null;
    private beforeEnergyResidue: number = 0;
    private beforeEnergyResidueString: string = null;
    private canteenEnergy: Node = null;
    private canteenEnergyResidue: number = 0;
    private canteenEnergyResidueString: string = null;

    //提前初始化，节省内存
    private FreeButtonTime: Node = null;
    private FreeButtonTimeLabel: Label;
    private FreeButtonBuy: Node;
    private FreeButtonLimit: Node;
    private freeEnergyLimitLabel: Label;
    private EnergylimitLabel: Label;
    private energyButtonBuy: Node;
    private energyButtonLimit: Node;
    private energyButtonBuyLabel: Label
    private BeforeGetlimitLabel: Label;
    protected onLoad(): void {
        this.freeEnergy = this.node.getChildByPath("bg/free");
        this.energy = this.node.getChildByPath("bg/noFree");
        this.beforeEnergy = this.node.getChildByPath("bg/go1");
        this.canteenEnergy = this.node.getChildByPath("bg/go2");
        this.FreeButtonTime = this.freeEnergy.getChildByPath("btn_time");
        this.FreeButtonTimeLabel = this.FreeButtonTime.getChildByName("time").getComponent(Label);
        this.FreeButtonBuy = this.freeEnergy.getChildByPath("btn_buy");
        this.FreeButtonLimit = this.freeEnergy.getChildByPath("btn_limit");
        this.freeEnergyLimitLabel = this.freeEnergy.getChildByPath("times_group/times").getComponent(Label);
        this.EnergylimitLabel = this.energy.getChildByPath("times_group/times").getComponent(Label)
        this.energyButtonBuy = this.energy.getChildByPath("btn_buy");
        this.energyButtonLimit = this.energy.getChildByPath("btn_limit");
        this.energyButtonBuyLabel = this.energyButtonBuy.getChildByName("Label").getComponent(Label);
        this.BeforeGetlimitLabel = this.beforeEnergy.getChildByPath("times_group/times").getComponent(Label);
    }
    start() {
        this.InitServerDate();
        this.updateFreeEnergy();
    }
    IninAllModule(): void {
        this.InitFreeEnergyAndEnergyGoods();
        this.FreeEnergyModule();
        this.EnergyModule();
        this.BeforeGetEnergyModule();
        this.CanteenEnergyModule();
        this.InitCloseButton();

    }
    InitCloseButton(): void {
        let closeButton: Node = this.node.getChildByPath("bg/close");
        closeButton.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    //初始化各个剩余数
    InitServerDate(): void {
        GM.Network.SendMsg(11710, { op: 4, num: 0 }, (proto, data: any) => {
            if (data.errCode == 0) {
                this.freeEnergyResidue = data.timesMap[1];
                this.energyResidue = data.timesMap[2];
                this.beforeEnergyResidue = data.timesMap[3];
                this.canteenEnergyResidue = data.timesMap[0];
                this.timestamp = data.timeStamp[0];
                //防止后端数据来慢了
                this.IninAllModule();
                this.schedule(this.updateFreeEnergy, 1, macro.REPEAT_FOREVER);
            }
        }, this)
    }
    InitFreeEnergyAndEnergyGoods(): void {
        //设置免费体力和体力的货物信息
        this.freeEnergy.getChildByName("Goods").getComponent(Goods).init(1003, { num: 5 });
        this.energy.getChildByName("Goods").getComponent(Goods).init(1003, { num: 15 });
    }
    //视频免费体力获取模块
    FreeEnergyModule(): void {
        this.InitFreeEnergyLabelState();
        this.InitFreeEnergyButtonState();
    }
    //设置免费字符状态
    InitFreeEnergyLabelState(): void {
        //设置领取限制

        if (!this.freeEnergyResidueString) {
            this.freeEnergyResidueString = this.freeEnergyLimitLabel.string;
        }
        this.freeEnergyLimitLabel.string = this.freeEnergyResidueString.replace("%d", this.freeEnergyResidue.toString());
    }
    //设置免费按钮状态
    InitFreeEnergyButtonState(): void {
        if (this.freeEnergyResidue > 0) {
            let time: string = this.GetTime();
            //时间到了，或者最开始的时候
            if (time == "") {
                this.FreeButtonBuy.active = true;
                //  FreeButtonLimit.active = false;
                this.FreeButtonTime.active = false;
                this.InitFreeEnergyButtonClick();
                return;
            }
            //正在计时
            this.FreeButtonBuy.active = false;
            //FreeButtonLimit.active = false;
            this.FreeButtonTime.active = true;
            this.FreeButtonTimeLabel.string = time;
            return
        }
        //没有剩余次数
        this.FreeButtonBuy.off(Button.EventType.CLICK);
        this.FreeButtonBuy.active = false;
        this.FreeButtonLimit.active = true;
        this.FreeButtonTime.active = false;
    }
    //免费购买按钮事件
    InitFreeEnergyButtonClick(): void {
        this.FreeButtonBuy.off(Button.EventType.CLICK)
        this.FreeButtonBuy.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11710, {
                op: 1,
                num: 1
            }, (proto, data: any) => {
                if (data.errCode == 0) {
                    // let reward: { [key: string]: number } = {};
                    // reward[1003] = 5;
                    GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
                    this.freeEnergyResidue = data.timesMap[1];
                    this.timestamp = data.timeStamp[0];
                    //重新初始化数据
                    this.FreeEnergyModule();
                    this.updateFreeEnergy();
                }
            }, this)
        })
    }
    //根据服务器时间戳获取返回字符串
    GetTime(): string {
        if (this.timestamp == 0) {
            return "";
        }
        //获取剩余时间  
        let residueTime: number = Network.getInstance().GetServerTime() - this.timestamp;//转化为秒级时间戳
        // //将秒计算为小时，分钟，和秒
        // let hours: number = Math.trunc(residueTime / (60 * 60));//只要整数，把小数去掉
        // residueTime %= (60 * 60);
        // let minutes: number = Math.trunc(residueTime / (60));
        // residueTime %= 60;
        // let seconds: number = residueTime;
        if (residueTime <= 300) {
            //将秒计算为小时，分钟，和秒
            let countDown = 300 - residueTime;//倒计时的秒数
            let hours: number = Math.trunc(countDown / (60 * 60));//只要整数，把小数去掉
            countDown %= (60 * 60);
            let minutes: number = Math.trunc(countDown / (60));
            countDown %= 60;
            let seconds: number = countDown;
            // 格式化秒数，确保两位数 
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        this.timestamp = 0;
        return "";
    }
    //购买体力获取模块
    EnergyModule(): void {
        this.SetEnergyModuleLabelState();
        this.SetEnergyModuleButtonState();
    }
    //体力字符状态设置
    SetEnergyModuleLabelState(): void {
        //设置领取限制
        if (!this.energyResidueString) {
            this.energyResidueString = this.EnergylimitLabel.string;
        }
        this.EnergylimitLabel.string = this.energyResidueString.replace("%d", this.energyResidue.toString());
    }
    //体力按钮状态设置
    SetEnergyModuleButtonState(): void {
        //没有剩余次数
        if (this.energyResidue == 0) {
            this.energyButtonBuy.off(Button.EventType.CLICK);
            this.energyButtonBuy.active = false;
            this.energyButtonLimit.active = true;
            return;
        }
        this.SetEnergyModuleButtonClick();
    }
    //体力按钮事件设置
    SetEnergyModuleButtonClick(): void {

        //按钮货币数设置
        this.energyButtonBuyLabel.string = excel.Constant_constant[20].Value1.toString();
        this.energyButtonBuy.on(Button.EventType.CLICK, () => {
            let currency: number = GM.player.bagMap[1001] ? GM.player.bagMap[1001].itemNum : 0;
            if (currency < excel.Constant_constant[20].Value1) {
                //货币不够
                Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
                return;
            }
            GM.Network.SendMsg(11710, {
                op: 2,
                num: 1
            }, (proto, data: any) => {
                if (data.errCode == 0) {
                    //领取物品
                    // let reward: { [key: string]: number } = {};
                    // reward[1003] = 15;
                    GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
                    this.energyResidue = data.timesMap[2];
                    this.EnergyModule();
                }
            }, this)

        })
    }
    //储存的体力购买次数模块
    BeforeGetEnergyModule(): void {
        this.SetBeforeGetEnergyLabelState();
        this.SetBeforeGetEnergyButtonState();
    }
    //储存体力字符状态
    SetBeforeGetEnergyLabelState(): void {

        if (!this.beforeEnergyResidueString) {
            this.beforeEnergyResidueString = this.BeforeGetlimitLabel.string;
        }
        this.BeforeGetlimitLabel.string = this.beforeEnergyResidueString.replace("%d", this.beforeEnergyResidue.toString());
        this.BeforeGetlimitLabel.string = this.BeforeGetlimitLabel.string.replace("%d", excel.Constant_constant[18].Value1.toString());
    }
    SetBeforeGetEnergyButtonState(): void {
        let goButton: Node = this.beforeEnergy.getChildByName("btn_go");
        goButton.on(Button.EventType.CLICK, () => {
            if (this.beforeEnergyResidue < 1) {
                //次数不够
                return;
            }
            GM.UIMgr.Open(UIEnum.UIBuyEnergy, {
                residue: this.beforeEnergyResidue,
                PurchaseCallback: (residue: number) => {
                    //修改次数即可，无需修改按钮状态
                    this.beforeEnergyResidue = residue;
                    this.SetBeforeGetEnergyLabelState();
                },
            } as UIBuyEnergyUIArg)
        })
    }
    //食堂体力获取模块
    CanteenEnergyModule(): void {
        this.SetCanteenEnergyLabelState();
        this.SetCanteenEnergyButtonState();
    }
    //储存体力字符状态
    SetCanteenEnergyLabelState(): void {
        let limitLabel: Label = this.canteenEnergy.getChildByPath("times_group/times1").getComponent(Label);
        let haveLabel: Label = this.canteenEnergy.getChildByPath("times_group/times2").getComponent(Label);
        limitLabel.string = this.canteenEnergyResidue.toString();
        haveLabel.string = excel.Constant_constant[19].Value1.toString();
    }
    SetCanteenEnergyButtonState(): void {
        let goButton: Node = this.canteenEnergy.getChildByName("btn_go");
        goButton.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UISavedEnergy)
            GM.UIMgr.Close(this.node);
        })
    }
    updateFreeEnergy(): void {
        if (this.freeEnergyResidue <= 0) {
            //没有次数，无需计时
            return;
        }
        //更新时间
        if (this.timestamp) {
            let time: string = this.GetTime();
            //时间到了
            if (time == "") {
                this.UpdateFreeEnergyDate();
                return;
            }
            //正在计时

            this.FreeButtonTimeLabel.string = time;
        }
    }
    //初始化各个剩余数
    UpdateFreeEnergyDate(): void {
        GM.Network.SendMsg(11710, { op: 4, num: 0 }, (proto, data: any) => {
            if (data.errCode == 0) {
                this.freeEnergyResidue = data.timesMap[1];
                this.energyResidue = data.timesMap[2];
                this.beforeEnergyResidue = data.timesMap[3];
                this.canteenEnergyResidue = data.timesMap[0];
                this.timestamp = data.timeStamp[0];
                //防止后端数据来慢了
                this.FreeEnergyModule();
            }
        }, this)
    }
    protected update(dt: number): void {
        // this.updateFreeEnergy();
    }
}


