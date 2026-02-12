import { _decorator, Button, color, Component, instantiate, Label, Layout, macro, Node, Sprite, UITransform, Vec3 } from 'cc';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { EventList } from '../../../GM/EventMgr/EventList';
import Network from '../../../GM/Network/Network';
import { CanteenRed } from './CanteenRed';
const { ccclass, property } = _decorator;
interface TimeStamp { [key: number]: number }
@ccclass('UISavedEnergy')
export class UISavedEnergy extends Component {
    private foodTime: number[] = [];//食堂时间
    private foodStr: string[] = [];//食堂时间字符
    private itemNode: Node = null;
    private serverLimitLabel: Label = null;//用户领取上限
    private limitLabel: Label = null;//储存上限
    private foodGather: Node = null;//食物集合
    private foodprim: Node = null;//初始节点
    private makeFoodLabel: Label = null;
    private residue: number = 0;
    private afterFoodPos: number = 0;
    private timeString: string = null;
    private afterTimeString: string = null;
    private timeNumber: number[] = [];
    private overdueTimeNumber: TimeStamp = {};
    private lastTime: number = 0;//过了1分钟才刷新食物时间
    private alreadyInit: boolean = false;//初始化完才计时
    protected onLoad(): void {
        this.itemNode = this.node.getChildByPath("bg");
        this.serverLimitLabel = this.itemNode.getChildByPath("tipsGroup/time1").getComponent(Label);
        this.limitLabel = this.itemNode.getChildByPath("tipsGroup/time2").getComponent(Label);
        this.foodGather = this.itemNode.getChildByPath("ScrollView/view/content");
        GM.AudioMgr.playOneShot(`SoundRes/UI/点击、切页`); //播放音效
        this.foodprim = instantiate(this.foodGather.children[0]);
        this.lastTime = this.GetNowTimeStamp();
        this.lastTime = this.lastTime - this.lastTime % 60;//只要整数分钟
        for (let i = 0; i < 4; i++) {
            this.foodTime[i] = excel.Constant_constant[21].Value3[i][0];
            this.foodStr[i] = excel.Message_mes[170001 + i].message_zh_CN;
        }
    }
    start() {
        this.node.active = false;
        this.InitCanteenData();
    }
    //更新时间
    updateAllTime(): void {
        this.UpdateFutureTime();
        this.UpdateFoodTime();
        this.schedule(this.UpdateFutureTime, 1, macro.REPEAT_FOREVER);
        let serverTime: number = Network.getInstance().GetServerTime();
        //整数分钟后开始
        let delay: number = 60 - serverTime % 60 + 1;
        this.schedule(this.UpdateFoodTime, 60, macro.REPEAT_FOREVER, delay);
    }
    //初始化所有可改变的节点
    InitAllChangeNode(): void {
        this.InitLabel();
        this.InitCanteenFood();
        this.InitCanteenfutureFood();
    }
    //初始化无需改变的节点
    InitAllNodeChangeNode(): void {
        this.InitButton();
    }
    //获取当前时间的秒级时间戳
    GetNowTimeStamp(): number {
        return Network.getInstance().GetServerTime();// Math.floor(Date.now() / 1000);
    }
    //将页面移动到最后
    SetViewPos(): void {
        //在这帧更新状态
        this.foodGather.getComponent(Layout).updateLayout();
        let contentWidth: number = this.foodGather.getComponent(UITransform).contentSize.width;
        let viewWidth: number = this.node.getChildByPath("bg/ScrollView/view").getComponent(UITransform).contentSize.width;
        if (contentWidth > viewWidth) {
            //position返回的是引用
            let pos: Vec3 = this.foodGather.getPosition();
            pos.x = viewWidth - viewWidth / 2 - contentWidth;
            this.foodGather.setPosition(pos);
        }
    }
    InitCanteenData(): void {
        GM.Network.SendMsg(11710, {
            op: 5,
            num: 0
        }, (proto, data: any) => {
            if (data.errCode == 0) {
                this.node.active = true;
                this.residue = data.timeStamp.length - 1;
                this.afterFoodPos = this.residue;
                this.timeNumber = data.timeStamp;
                this.InitAllChangeNode();
                this.InitAllNodeChangeNode();
                this.SetViewPos();
                this.alreadyInit = true;
                this.updateAllTime();
            }
        }, this)
    }
    GetCanteeDate(): void {
        GM.Network.SendMsg(11710, {
            op: 5,
            num: 0
        }, (proto, data: any) => {
            if (data.errCode == 0) {
                this.residue = data.timeStamp.length - 1;
                this.afterFoodPos = this.residue;
                this.timeNumber = data.timeStamp;
                //增加数据后清空所有数据并重新初始化
                this.foodGather.removeAllChildren();
                this.overdueTimeNumber = {};
                this.InitAllChangeNode();
            }
        }, this)
    }
    InitLabel(): void {
        this.SetServerLimitLabel(this.residue);
        this.SetLimitLabel();
    }
    //可领取上限
    SetServerLimitLabel(residue: number): void {
        this.serverLimitLabel.string = residue.toString();
    }
    //食堂上限
    SetLimitLabel(): void {
        this.limitLabel.string = excel.Constant_constant[19].Value1.toString();
    }
    InitButton(): void {
        this.SetAllGetButton();
        this.SetCloseButton();
    }
    //一键领取
    SetAllGetButton(): void {
        let allGetButton: Node = this.itemNode.getChildByName("btn_receive");
        allGetButton.on(Button.EventType.CLICK, () => {
            let energyCount: number = this.RemoveResidueNode();
            if (energyCount <= 0) {
                return;
            }
            GM.Network.SendMsg(11710, {
                op: 0,
                num: 0
            }, (proto, data: any) => {
                if (data.errCode == 0) {
                    //全部领取后把食物全部隐藏
                    //  let energyCount: number = this.RemoveResidueNode();
                    // let reward: { [key: string]: number } = {};
                    // reward[1003] = energyCount * 15;
                    if (!CanteenRed.alreadyReceived) {
                        CanteenRed.alreadyReceived = true;
                    };
                    GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
                    //修改剩余数
                    this.SetServerLimitLabel(data.timeStamp.length - 1);
                }
            }, this)
        })

    }
    SetCloseButton(): void {
        let closeButton: Node = this.itemNode.getChildByName("close");
        closeButton.on(Button.EventType.CLICK, () => {
            if (!CanteenRed.alreadyReceived) {
                CanteenRed.alreadyReceived = true;
            };
            GM.UIMgr.Close(this.node);
        })
    }
    //初始化食堂食物
    InitCanteenFood(): void {
        let pos: number = 0;
        for (let i = this.residue - 1; i >= 0; --i, ++pos) {
            let tempNode: Node = this.foodGather.children[pos];
            if (!tempNode) {
                tempNode = instantiate(this.foodprim);
                tempNode.setParent(this.foodGather);
            }
            this.ChangeTimeStamp(this.timeNumber[i], this.foodGather.children.length - 1);//遍历时需要按顺序计时
            //设置剩余领取时间
            let timeLabel: Label = tempNode.getChildByPath("timeGroup1/time").getComponent(Label);
            if (!this.timeString) {
                this.timeString = timeLabel.string;
            }
            let tempTime: string = this.TimeDifference(i);
            if (tempTime == "") {
                tempNode.active = false;
                continue;
            }
            timeLabel.string = tempTime;
            //设置早晚餐
            let foodTimeLabel: Label = tempNode.getChildByName("Label").getComponent(Label);
            foodTimeLabel.string = this.DecideFood(i);
            tempNode.on(Button.EventType.CLICK, () => {
                GM.Network.SendMsg(11710, {
                    op: 0, num: this.timeNumber[i]
                }, (proto, data: any) => {
                    if (data.errCode == 0) {
                        if (!CanteenRed.alreadyReceived) {
                            CanteenRed.alreadyReceived = true;
                        };
                        GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
                        tempNode.active = false;
                        //修改剩余数
                        this.SetServerLimitLabel(data.timeStamp.length - 1);
                    }
                }, this)
            })
        }
    }
    //初始化正在制作食物
    InitCanteenfutureFood(): void {
        let tempNode: Node = this.foodGather.children[this.afterFoodPos];
        if (!tempNode) {
            tempNode = instantiate(this.foodprim);
            tempNode.setParent(this.foodGather);
        }
        //保存制作食物的节点Lable
        this.makeFoodLabel = tempNode.getChildByPath("timeGroup2/time").getComponent(Label);
        tempNode.getComponent(Button).interactable = false;
        //展示待制作的参数
        tempNode.getChildByName("timeGroup1").active = false;
        tempNode.getChildByName("timeGroup2").active = true;
        // tempNode.getChildByName("di").getComponent(Sprite).color = color("#B3AA86");
        tempNode.getChildByName("icon").getComponent(Sprite).color = color("#B3AA86");
        // tempNode.getChildByName("bg").getComponent(Sprite).color = color("#B3AA86");
        tempNode.getChildByName("tili").getComponent(Sprite).color = color("#B3AA86");

        //制作还剩的时间
        let timeLabel: Label = tempNode.getChildByPath("timeGroup2/time").getComponent(Label);
        if (!this.afterTimeString) {
            this.afterTimeString = timeLabel.string;
        }
        timeLabel.string = this.FutureTimeDifference(this.afterFoodPos);
        //设置早晚餐
        let foodTimeLabel: Label = tempNode.getChildByName("Label").getComponent(Label);
        foodTimeLabel.string = this.DecideFood(this.afterFoodPos);

    }
    //一键领取后将所有子节点隐藏
    RemoveResidueNode(): number {
        let ret: number = 0;
        let pos = 0;
        while (pos < this.residue) {
            let tempNode = this.foodGather.children[pos];
            if (tempNode.active) {
                tempNode.active = false;
                ++ret
            }
            ++pos;
        }
        //领取的个数
        return ret;
    }
    //转换时间戳到过期时间戳并保存
    ChangeTimeStamp(timeStamp: number, id: number): void {
        let addTime: number = excel.Constant_constant[27].Value1 * 24 * 60 * 60;//表里天的秒数
        timeStamp += addTime;
        this.overdueTimeNumber[id] = timeStamp;
    }
    //计算待领取时间差值
    TimeDifference(id: number): string {
        let futureTime: number = this.overdueTimeNumber[id];
        let nowTime: number = this.GetNowTimeStamp();
        if (nowTime >= futureTime) {
            //食物过期
            return "";
        }
        let timeDifference = futureTime - nowTime;
        //获取当前时间和过期时间的时间戳差值
        //将差值转换为时间
        let days: number = Math.trunc(timeDifference / (60 * 60 * 24));
        timeDifference %= (60 * 60 * 24);
        let hours: number = Math.trunc(timeDifference / (60 * 60));
        timeDifference %= (60 * 60);
        let minutes: number = Math.trunc(timeDifference / (60));
        let ret: string = this.timeString.replace("%d", days.toString());
        ret = ret.replace("%d", hours.toString().padStart(2, '0'));
        ret = ret.replace("%d", minutes.toString().padStart(2, '0'));
        return ret;
    }
    //计算食物制作完成时间
    FutureTimeDifference(id: number): string {
        //获取当前时间和制作时间戳差值
        let timeDifference = this.timeNumber[id] - this.GetNowTimeStamp();
        //将差值转换为时间
        let hours: number = Math.trunc(timeDifference / (60 * 60));
        timeDifference %= (60 * 60);
        let minutes: number = Math.trunc(timeDifference / (60));
        timeDifference %= 60
        let ret: string = this.afterTimeString.replace("%d", hours.toString().padStart(2, '0'));
        ret = ret.replace("%d", minutes.toString().padStart(2, '0'));
        ret = ret.replace("%d", timeDifference.toString().padStart(2, '0'));
        return ret;
    }
    //判断早晚餐
    DecideFood(id: number): string {
        let date = new Date(this.timeNumber[id] * 1000);//转化为毫秒级时间戳
        let hours = date.getHours();
        switch (hours) {
            case this.foodTime[0]:
                return this.foodStr[0];
                break;
            case this.foodTime[1]:
                return this.foodStr[1];
                break;
            case this.foodTime[2]:
                return this.foodStr[2];
                break
            case this.foodTime[3]:
                return this.foodStr[3];
                break
            default:
                break;
        }
        return "";
    }
    protected update(dt: number): void {
        // if (this.alreadyInit) {
        //     //过了整数分钟才刷新
        //     let internal = this.GetNowTimeStamp() % 60;
        //     if (!internal) {
        //         this.UpdateFoodTime();
        //     }

        //     this.UpdateFutureTime();
        // }
    }
    //更新制作好的食物的时间
    UpdateFoodTime(): void {
        if (!this.alreadyInit) {
            return;
        }
        let pos = 0;
        while (pos < this.residue) {
            let tempNode = this.foodGather.children[pos];
            if (!tempNode.active) {
                return;
            }
            //设置时间
            let timeLabel: Label = tempNode.getChildByPath("timeGroup1/time").getComponent(Label);
            let tempTime: string = this.TimeDifference(pos);
            if (tempTime == "") {
                tempNode.active = false;
                continue;
            }
            timeLabel.string = tempTime;
            ++pos;
        }
    }
    //更新待制作食物时间
    UpdateFutureTime(): void {
        if (!this.alreadyInit) {
            return;
        }
        // let tempNode: Node = this.foodGather.children[this.afterFoodPos];
        if (this.WehterFutureFoodmake()) {
            this.GetCanteeDate();
            return
        }
        this.makeFoodLabel.string = this.FutureTimeDifference(this.afterFoodPos);
    }
    //食物是否已经制作好了
    WehterFutureFoodmake(): boolean {
        let futureTime: number = this.timeNumber[this.afterFoodPos];
        let nowTime: number = this.GetNowTimeStamp();
        if (nowTime > futureTime) {
            return true;
        }
        return false;
    }
}


