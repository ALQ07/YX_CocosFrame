import { _decorator, Button, Component, instantiate, Label, Layout, Node, ProgressBar, ScrollView, Sprite, UITransform } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_FriendNormal } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_FriendNormal';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import Utils from '../../../GM/Utils/Utils';
import { UIExGratiaUIArg } from '../Activity/ExGratia/UIExGratia';
import { UIRuleUIArg } from '../agreement/UIRule';
import { Goods } from '../Common/Item/Goods';
import { UIRankUIArg } from '../Rank/UIRank';
import { AbyssDataManager } from './AbyssDataManager';
import { UIBuyTimesUIArg } from './UIBuyTimes';
const { ccclass, property } = _decorator;
export interface UIAbyssChallengeUIArg extends UIArg {
    chasmChallengeData: { times: number/**剩余次数 */, rank: number /**当前层数 */, buyTimes/**购买次数 */ };//深渊数据
    refresh: () => void;
}
@ccclass('UIAbyssChallenge')
export class UIAbyssChallenge extends Component {
    private haveReward: number;
    chasmChallengeData: { times: number/**剩余次数 */, rank: number /**当前层数 */, buyTimes/**购买次数 */ };//深渊数据
    private showPeople: PB_t_FriendNormal[];

    private rewardPos: { pier: number, reward: Node, good: Node, goodId: number, num: number }[] = [];
    private curIndex: number = 0;//已领取的下一个节点

    private refresh: () => void;

    private rewardSet: Node;
    private reward: Node;
    private progress: Node;
    private rank: { have: Node, no: Node, name: Label, level: Label, title: Label }[] = [];
    private levelShow: Label;
    private remainTime: Label;
    private cleanBtn: Node;
    private nofight: boolean = false;
    private sceneid: number;//关卡id
    protected onLoad(): void {
        this.rewardSet = this.node.getChildByPath('bg/ScrollView/view/content/reward');
        this.reward = instantiate(this.rewardSet.children[0]);
        this.progress = this.node.getChildByPath('bg/ScrollView/view/content/ProgressBar');

        for (let i = 0; i < 3; ++i) {
            let show: Node = this.node.getChildByPath('bg/Top_Rank/Rank' + (i + 1).toString());
            this.rank[i] = {
                have: show.getChildByName('have'),
                no: show.getChildByName('no'),
                name: show.getChildByPath('have/Name/Txt_Name').getComponent(Label),
                level: show.getChildByPath('have/Layer').getComponent(Label),
                title: show.getChildByPath('have/Title/Txt_Title').getComponent(Label),
            }
        }

        this.levelShow = this.node.getChildByPath('bg/di/currentLevel/Label').getComponent(Label);

        this.remainTime = this.node.getChildByPath('bg/times/num/Label2').getComponent(Label);
        this.node.getChildByPath('bg/times/num/Label4').getComponent(Label).string = excel.Experience_Experience[101].DailyTimes.toString();

        this.cleanBtn = this.node.getChildByPath('bg/btnGroup/btn_clean');
        this.chasmChallengeData = this.node.getComponent(UIComponent).arg.chasmChallengeData;
        this.refresh = this.node.getComponent(UIComponent).arg.refresh;
        AbyssDataManager.Instance.init(this);
    }
    start() {
        this.node.active = false;
        this.InitDate();
        GM.EventMgr.Listen(["player.abyss.times"], () => {
            this.remainTime.string = GM.player.abyss.times.toString();
        }, this);
        GM.EventMgr.Listen(["player.abyss.nowLv"], () => {
            this.InitDate();
        }, this);
    }
    InitDate(): void {
        GM.Network.SendMsg(11740, {
            function: 101,
            op: 0
        }, (proto, data: any) => {
            if (data.code == 0) {
                this.node.active = true;
                this.chasmChallengeData.rank = data.abyss.nowLv - 1;
                this.chasmChallengeData.times = data.abyss.times;
                this.showPeople = data.abyss.rank;
                this.haveReward = data.abyss.reward;
                this.chasmChallengeData.buyTimes = data.abyss.buyTimes;
                this.sceneid = 1000000 + data.abyss.nowLv;
                this.InitReward();
                this.InitShowWide();
                this.SetProgressPlan();
                this.InitShowPeople();
                this.SetCurLevel();
                this.SetResidue();
                this.CleanawayButton();
                this.ChallengeButton();
                this.PurchaseTimeButton();
                this.SetAbyssChallengePassButton();
                this.SetAbyssChallengeRankButton();
                this.SetIntroductButton();
                this.SetCloseButton();
            }
        }, this)
    }
    //可获得的奖励
    InitReward(): void {
        Object.values(excel.Experience_AbyssReward).forEach((item: excel.IExperience_AbyssRewardRow, index: number) => {
            let reward: Node = this.rewardSet.children[index];
            if (!reward) {
                reward = instantiate(this.reward);
                reward.setParent(this.rewardSet);
            }
            this.rewardPos.push({ pier: item.Level, reward: reward, good: reward.getChildByName('Goods'), goodId: item.Reward[0][0], num: item.Reward[0][1] });
            if (item.Level <= this.haveReward) {
                //商品已经领取
                reward.getChildByName('Goods').getComponent(Goods).init(item.Reward[0][0], { num: item.Reward[0][1], showGeted: true, showMask: true });
                this.curIndex = this.rewardPos.length;
            }
            else {
                reward.getChildByName('Goods').getComponent(Goods).init(item.Reward[0][0], { num: item.Reward[0][1], showMask: true });
            }
            let num: Label = reward.getChildByName('num').getComponent(Label);
            num.string = num.string.replace('%d', item.Level.toString());
        })
        this.rewardSet.children[this.rewardSet.children.length - 1].getChildByName('dian').active = false;//最后一个节点的箭头不显示
        this.rewardSet.getComponent(Layout).updateLayout();
    }
    //设置页面和进度条宽度
    InitShowWide(): void {
        let content: Node = this.node.getChildByPath('bg/ScrollView/view/content');
        let wide: number = this.rewardSet.getComponent(UITransform).width;
        content.getComponent(UITransform).width = wide + this.reward.getChildByName('Goods').getComponent(UITransform).width / 2;
        this.progress.getComponent(UITransform).width = wide;
        this.progress.getComponent(ProgressBar).totalLength = wide;
        //刷新边界
        this.node.getChildByPath('bg/ScrollView').getComponent(ScrollView).content = null;
        this.node.getChildByPath('bg/ScrollView').getComponent(ScrollView).content = this.node.getChildByPath('bg/ScrollView/view/content');
    }
    //设置进度条进度
    SetProgressPlan(): void {
        if (this.chasmChallengeData.rank < this.rewardPos[0].pier) {
            //小于第一个层级
            this.progress.getComponent(ProgressBar).progress = 0;
            return;
        }
        if (this.chasmChallengeData.rank > this.haveReward) {
            //存在待领取
            let i = this.curIndex;
            while (i < this.rewardPos.length) {
                if (this.rewardPos[i].pier > this.chasmChallengeData.rank) {
                    break;
                }
                this.rewardPos[i].good.getComponent(Goods).init(this.rewardPos[i].goodId, { num: this.rewardPos[i].num, onClick: this.HaveReward.bind(this) })
                ++i;
            }
            //哪种方式导致退出循环都得减1；
            --i
            let pos: number = this.rewardPos[i].reward.position.x;
            let width: number = this.progress.getComponent(UITransform).width;
            this.progress.getComponent(ProgressBar).progress = Math.round((pos / width) * 10) / 10;
            return;
        }
        //不存在待领取
        let pos: number = this.rewardPos[this.curIndex - 1].reward.position.x;
        let width: number = this.progress.getComponent(UITransform).width;
        this.progress.getComponent(ProgressBar).progress = Math.round((pos / width) * 10) / 10;
    }
    //领取奖励
    HaveReward(): void {
        GM.Network.SendMsg(11740, {
            function: 101,
            op: 3
        }, (proto, data: any) => {
            if (data.code == 0) {
                this.haveReward = data.abyss.reward;
                for (; this.curIndex < this.rewardPos.length; ++this.curIndex) {
                    if (this.rewardPos[this.curIndex].pier > this.haveReward) {
                        break;
                    }
                    //更新到最新进度
                    this.rewardPos[this.curIndex].good.getComponent(Goods).init(this.rewardPos[this.curIndex].goodId, { num: this.rewardPos[this.curIndex].num, showGeted: true, showMask: true })
                }
                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
            }
        }, this)
    }
    //设置展示排名
    InitShowPeople(): void {
        let i = 0;
        for (; i < this.showPeople.length; ++i) {
            this.InitShow(i, this.showPeople[i]);
        }
        while (i < 3) {
            this.rank[i].no.active = true;
            ++i;
        }
    }
    //初始化显示的人
    InitShow(index: number, peopleInfo: PB_t_FriendNormal): void {
        this.rank[index].no.active = false;
        this.rank[index].have.active = true;
        this.InitName(index, peopleInfo.fName);
        this.InitLevel(index, peopleInfo.online);
    }
    //名称
    InitName(index: number, name: string): void {
        this.rank[index].name.string = name;
    }
    //层数
    InitLevel(index: number, level: number): void {
        this.rank[index].level.string = '第' + level.toString() + '层';
    }
    //设置当前层数
    SetCurLevel(): void {
        //是否开启扫荡
        if (this.chasmChallengeData.rank >= excel.Experience_Constant[1].Value1) {
            this.cleanBtn.active = true;
            if (this.chasmChallengeData.buyTimes == excel.Experience_Experience[101].BuyTimeLimit && this.chasmChallengeData.times == excel.Experience_Experience[101].DailyTimes) {
                this.nofight = true;
                this.cleanBtn.getComponent(Sprite).grayscale = true;
            }
        } else {
            this.cleanBtn.active = false;
        }
        this.levelShow.string = this.chasmChallengeData.rank.toString();
    }
    //设置次数
    SetResidue(): void {
        this.remainTime.string = this.chasmChallengeData.times.toString();
    }

    //扫荡
    CleanawayButton(): void {
        this.cleanBtn.on(Button.EventType.CLICK, () => {
            if (this.nofight) {
                //未进行战斗
                return;
            }
            if (!this.chasmChallengeData.times) {
                //次数不足
                return;
            }
            GM.Network.SendMsg(11740, {
                function: 101,
                op: 4
            }, (proto, data: any) => {
                if (data.code == 1174002) {
                    //先打一次才能扫荡

                }
                if (data.code == 0) {
                    this.chasmChallengeData.times = data.abyss.times;
                    GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                    this.SetResidue();
                }
            }, this)
        })
    }
    //挑战
    ChallengeButton(): void {
        let challenge: Node = this.node.getChildByPath('bg/btnGroup/btn_battle');
        challenge.on(Button.EventType.CLICK, () => {
            this.StageSkip()
        })
    }
    //跳关
    OpenSkip(): void {
        GM.Network.SendMsg(11740, {
            function: 101,
            op: 5
        }, (proto, data: any) => {
            if (data.code == 0) {
                this.chasmChallengeData.rank = data.abyss.nowLv - 1;
                this.showPeople = data.abyss.rank;
                this.InitShowPeople();
                this.SetProgressPlan();
                this.SetCurLevel();
            }
        }, this)
    }
    //开始战斗回调
    OpenFight(): void {
        if (!this.chasmChallengeData.times) {
            //次数不足
            return;
        }
        AbyssDataManager.Instance.setNextFight(true);
        AbyssDataManager.Instance.setShenYuanChooseSkillLimit(0);
        AbyssDataManager.Instance.removeHistoryChoseCards();
        AbyssDataManager.Instance.enterFight();

    }
    //检测战力是否可以跳关
    StageSkip(): void {
        let curexcelId: number = 1000000 + this.chasmChallengeData.rank + 1;
        let stageInfo: excel.IScene_SceneRow = excel.Scene_Scene[curexcelId];
        let power: number = GM.player.powerInfo.power;
        let decision: boolean[] = [false];
        if (stageInfo) {
            if (stageInfo.PowerNeed <= power) {
                //有关可以跳
                GM.UIMgr.Open(UIEnum.UIBuyTimes, {
                    messageId: 210002,
                    cost: 0,
                    decision: decision,
                    title: "是否跳过",
                    callBack: () => {
                        if (decision[0]) {
                            this.OpenSkip();
                            return;
                        }
                        this.OpenFight();
                    }
                } as UIBuyTimesUIArg)
                return;
            }
        }
        this.OpenFight();
    }
    //购买次数
    Purchase(): void {
        GM.Network.SendMsg(11740, {
            function: 101,
            op: 2
        }, (proto, data: any) => {
            if (data.code == 0) {
                this.chasmChallengeData.times = data.abyss.times;
                this.chasmChallengeData.buyTimes = data.abyss.buyTimes;
                Utils.ShowTip(excel.Message_mes[100003].message_zh_CN);
                this.SetResidue();
            } else if (data.code == 1174004) {
                Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
            } else if (data.code == 1174003) {
                Utils.ShowTip(excel.Message_mes[170005].message_zh_CN);
            }
        }, this)
    }
    //购买次数
    PurchaseTimeButton(): void {
        let purchase: Node = this.node.getChildByPath('bg/times/btn_rule');
        purchase.on(Button.EventType.CLICK, () => {
            if (this.chasmChallengeData.buyTimes == 0) {
                //次数不足
                Utils.ShowTip(excel.Message_mes[170005].message_zh_CN);
                return;
            }
            let decision: boolean[] = [false];
            GM.UIMgr.Open(UIEnum.UIBuyTimes, {
                messageId: 210001,
                cost: excel.Experience_Experience[101].BuyTimesCost[0][1],
                decision: decision,
                callBack: () => {
                    if (decision[0]) {
                        this.Purchase();
                        return;
                    }
                }
            } as UIBuyTimesUIArg)
        })
    }
    //深渊战令
    SetAbyssChallengePassButton(): void {
        let pass: Node = this.node.getChildByPath('bg/btn_warOrder');
        pass.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIExGratia, { index: 1 } as UIExGratiaUIArg);
        })
    }
    //深渊排名
    SetAbyssChallengeRankButton(): void {
        let rank: Node = this.node.getChildByPath('bg/btn_rank');
        rank.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIRank, { index: 1 } as UIRankUIArg);
        })
    }
    SetCloseButton(): void {
        let closeBtn: Node = this.node.getChildByPath('bg/btn_close');
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    //介绍按钮
    SetIntroductButton(): void {
        let introductBtn: Node = this.node.getChildByPath('bg/btn_rule');
        introductBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIRule, {
                text: excel.Message_mes[130004].message_zh_CN,
                title: excel.Message_mes[120004].message_zh_CN
            } as UIRuleUIArg)
        })
    }
    protected onDestroy(): void {
        this.refresh();
    }
}


