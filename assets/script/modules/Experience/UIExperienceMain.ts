import { _decorator, Button, Component, instantiate, Label, macro, Node } from 'cc';
import { LevelType } from 'db://assets/plugin/FightUtils';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { UIRuleUIArg } from '../agreement/UIRule';
import { Goods } from '../Common/Item/Goods';
import { UIRankUIArg } from '../Rank/UIRank';
import { UIAbyssChallengeUIArg } from './UIAbyssChallenge';
import { UIBuyTimesUIArg } from './UIBuyTimes';
import { UIExperienceShopUIArg } from './UIExperienceShop';
const { ccclass, property } = _decorator;

@ccclass('UIExperienceMain')
export class UIExperienceMain extends Component {
    private curState: UIPattern;
    public allready: boolean;

    public crisisShop: boolean = false;//终末危机商店
    public striveShop: boolean = false;//战场争霸商店
    public trialShop: boolean = false;//元素试炼商店


    chasmChallengeData: { times: number/**剩余次数 */, rank: number /**当前层数 */, buyTimes/**购买次数 */ };//深渊数据

    public set State(state: UIPattern) {
        this.curState = state;
    }
    public get State(): UIPattern {
        return this.curState;
    }
    GetData(): void {
        GM.Network.SendMsg(11740, {
            function: 0,
            op: 0
        }, (proto, data: any) => {
            if (data.code == 0) {
                this.chasmChallengeData = { times: data.abyss.times, rank: data.abyss.nowLv - 1, buyTimes: data.abyss.buyTimes }
                this.Init();
            }
        }, this)
    }
    Init(): void {
        this.State = new ChasmChallenge(this);
        this.curState.Init();
        this.SetCloseButton();
        this.SetShopButton();
    }
    protected onLoad(): void {
        this.GetData();
        GM.AudioMgr.playOneShot(`SoundRes/UI/点击、切页`); //播放音效
    }
    start() {
        this.updateTime();
        this.schedule(this.updateTime, 1, macro.REPEAT_FOREVER);
    }
    SetCloseButton(): void {
        let closeBtn: Node = this.node.getChildByPath('bg/btn_close');
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    //商店按钮
    SetShopButton(): void {
        if (this.crisisShop) {
            let shopBtn: Node = this.node.getChildByPath('bg/btn_shop');
            // shopBtn.active = true;暂时屏蔽
            shopBtn.on(Button.EventType.CLICK, () => {
                GM.UIMgr.Open(UIEnum.UIExperienceShop, {
                    crisisFlag: this.crisisShop,
                    contentFlag: this.striveShop,
                    trialFlag: this.trialShop
                } as UIExperienceShopUIArg)
            })
        }
    }
    protected updateTime(): void {
        if (this.allready && this.curState) {
            this.curState.Update();
        }
    }
}
abstract class UIPattern {
    protected uiExperienceMain: UIExperienceMain;//页面节点
    protected patternRow: excel.IExperience_ExperienceRow;//表id
    protected nextState: UIPattern;

    protected pattern: Node;//自身所在节点
    protected open: Node;//解锁后展示
    protected limit: Node;//未解锁
    protected goodsSet: Node;//货物集合
    protected good: Node;
    protected introductBtn: Node;
    private sceneList: excel.IScene_SceneRow[] = [];
    constructor(uIExperienceMain: UIExperienceMain) {
        this.uiExperienceMain = uIExperienceMain;
    }
    public abstract Init(): void;
    public abstract Update(): void;
    /**是否解锁 */
    protected WhetherUnlock(): boolean {
        let fuctionRow: excel.IFuction_functionRow = excel.Fuction_function[this.patternRow.functionID];
        let condition: number[] = fuctionRow.condition;
        if (condition) {
            //存在解锁条件
            switch (condition[0]) {
                case 1:
                    //等级
                    let lv: number = GM.player.playerInfo.level;
                    if (lv >= fuctionRow.condition_num[0]) {
                        break;
                    }
                    return false;
                    break;
                case 2:
                    //关卡
                    let stage: number = fuctionRow.condition_num[0];
                    if (GM.player.checkPoint.ordinary[stage]) {
                        break;
                    }
                    return false;
                    break;
                default:
                    break;
            }
        }
        return true;
    }
    /**已经解锁 */
    abstract Opened(): void;
    /**未解锁 */
    abstract Closed(): void;
    /**解锁状态 */
    LockStage(): void {
        let fuctionRow: excel.IFuction_functionRow = excel.Fuction_function[this.patternRow.functionID];
        let condition: number[] = fuctionRow.condition;
        if (condition && condition[0] == 1) {
            GM.EventMgr.Listen(['player.playerInfo.level'], () => {
                if (!this.open.active) {
                    //未解锁则判断
                    if (this.WhetherUnlock()) {
                        this.Opened();
                    }
                }
            }, this.uiExperienceMain)
        }
        if (this.WhetherUnlock()) {
            this.Opened();
            return;
        }
        this.Closed();
    }
    /**可获得的货物 */
    ReceiveAward(): void {
        const rewards = excel.Drop_Drop_BootyID[this.patternRow.ShowReward];
        rewards.forEach((reward, index) => {
            let goodNode: Node = this.goodsSet.children[index];
            if (!goodNode) {
                goodNode = instantiate(this.good);
                goodNode.setParent(this.goodsSet);
            }
            goodNode.getComponent(Goods).init(reward.ItemID, { num: reward.ItemCnt });
        });
    }

    // 寰球救援奖励单独展示
    ReceivehuanqiuAward(): void {
        Object.values(excel.Scene_Scene).forEach(row => {
            if (row.Scene_type == LevelType.Global) {
                this.sceneList.push(row);
            }
        })
        const eliteIds = Object.values(GM.player.checkPoint.elite).map(e => e.id as number);
        const maxEliteId = eliteIds.length > 0 ? Math.max(...eliteIds) : 21100;
        const targetScene = this.sceneList.find(scene =>
            scene.onlock === maxEliteId
        ) || this.sceneList[0];
        for (const [index, good] of targetScene.Reward_Show.entries()) {
            let goodNode: Node = this.goodsSet.children[index];
            if (!goodNode) {
                goodNode = instantiate(this.good);
                goodNode.setParent(this.goodsSet);
            }
            goodNode.getComponent(Goods).init(good[0], { num: good[1] });
        }
    }
    /**设置模式介绍 */
    SetModeIntroduct(titleStr: string, textId: number): void {
        this.introductBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIRule, {
                text: excel.Message_mes[textId].message_zh_CN,
                title: titleStr
            } as UIRuleUIArg)
        });
    }
}
//深渊挑战
class ChasmChallenge extends UIPattern {
    private residueLabel: Label;
    private rankLabel: Label;
    private haveRank: Node;
    private noRank: Node;
    constructor(uiExperienceMain: UIExperienceMain) {
        super(uiExperienceMain);
    }
    Init(): void {
        this.InitData(this.uiExperienceMain.node.getChildByPath('bg/ScrollView/view/content/obj1'));
        this.LockStage();
        this.ReceiveAward();
        this.SetRank();
        this.SetRankButton();
        this.SetModeIntroduct(excel.Message_mes[120004].message_zh_CN, 130004);
        this.nextState = new Rescue(this.uiExperienceMain);
        this.nextState.Init();
    }
    InitData(pattern: Node): void {
        this.pattern = pattern;
        this.patternRow = excel.Experience_Experience[101];
        this.open = this.pattern.getChildByName('Open');
        this.limit = this.pattern.getChildByName('limit');
        this.goodsSet = this.pattern.getChildByName('Layout');
        this.good = instantiate(this.goodsSet.children[0]);
        this.introductBtn = this.pattern.getChildByPath('tittle/btn_rule');
        this.residueLabel = this.open.getChildByPath('times/Label2').getComponent(Label);
        this.rankLabel = this.pattern.getChildByPath('btn_rank/Rank/Label-001').getComponent(Label);
        this.haveRank = this.pattern.getChildByPath('btn_rank/Rank');
        this.noRank = this.pattern.getChildByPath('btn_rank/no');
    }
    Opened(): void {
        this.limit.active = false;
        this.open.active = true;
        this.SetBuytimesLimit();
        this.SetResidue();
        this.SetBuytimesButton();
        this.SetChallengeButton();
    }
    Closed(): void {
        this.limit.active = true;
        this.open.active = false;
        let fuctionRow: excel.IFuction_functionRow = excel.Fuction_function[this.patternRow.functionID];
        let limit: number = fuctionRow.condition_num[0];
        if (fuctionRow.condition[0] == 2) {
            //关卡限制
            limit = excel.Scene_Scene[limit].scene_order;
        }
        this.limit.getComponent(Label).string = this.limit.getComponent(Label).string.replace('%d', limit.toString());
    }
    //购买次数
    Purchase(): void {
        GM.Network.SendMsg(11740, {
            function: 101,
            op: 2
        }, (proto, data: any) => {
            if (data.code == 0) {
                this.uiExperienceMain.chasmChallengeData.times = data.abyss.times;
                this.uiExperienceMain.chasmChallengeData.buyTimes = data.abyss.buyTimes;
                Utils.ShowTip(excel.Message_mes[100003].message_zh_CN);
                this.SetResidue();
            } else if (data.code == 1174004) {
                Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
            } else if (data.code == 1174003) {
                Utils.ShowTip(excel.Message_mes[170005].message_zh_CN);
            }
        }, this.uiExperienceMain)
    }
    //设置购买次数按钮
    SetBuytimesButton(): void {
        let addBtn: Node = this.open.getChildByPath("times/btn_add");
        addBtn.on(Button.EventType.CLICK, () => {
            if (this.uiExperienceMain.chasmChallengeData.buyTimes == 0) {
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
    //设置挑战按钮
    SetChallengeButton(): void {
        let goBtn: Node = this.open.getChildByName('btn_go');
        goBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIAbyssChallenge, {
                chasmChallengeData: this.uiExperienceMain.chasmChallengeData,
                refresh: () => {
                    if (this.uiExperienceMain.node) {
                        this.SetResidue();
                        this.SetRank();
                    }
                }
            } as UIAbyssChallengeUIArg);
        })
    }

    //购买上限
    SetBuytimesLimit(): void {
        let limitCount: number = this.patternRow.DailyTimes;
        let limitLabel: Label = this.open.getChildByPath('times/Label4').getComponent(Label);
        limitLabel.string = limitCount.toString();
    }
    //剩余次数
    SetResidue(): void {
        this.residueLabel.string = GM.player.abyss.times.toString();
    }
    //排名
    SetRank(): void {
        let rank: number = this.uiExperienceMain.chasmChallengeData.rank;
        if (rank) {
            this.haveRank.active = true;
            this.noRank.active = false;
            this.rankLabel.string = rank.toString();
            return;
        }
        this.haveRank.active = false;
        this.noRank.active = true;
    }
    //设置排名按钮
    SetRankButton(): void {
        let rankBtn: Node = this.pattern.getChildByName('btn_rank');
        rankBtn.on(Button.EventType.CLICK, () => {
            if (this.DecideUnlock(16)) {
                GM.UIMgr.Open(UIEnum.UIRank, { index: 1, name: "伏魔排行" } as UIRankUIArg);
            } else {
                GM.UIMgr.Open(UIEnum.UIRank, { index: 0, name: "主线关卡" } as UIRankUIArg);
            }
        })
    }
    public Update(): void {
        this.uiExperienceMain.State = this.nextState;
        this.nextState.Update();
    }
    DecideUnlock(functionID: number) {
        let fuctionRow: excel.IFuction_functionRow = excel.Fuction_function[functionID];
        let condition: number[] = fuctionRow.condition;
        if (condition) {
            //存在解锁条件
            switch (condition[0]) {
                case 1:
                    //等级
                    let lv: number = GM.player.playerInfo.level;
                    if (lv >= fuctionRow.condition_num[0]) {
                        break;
                    }
                    return false;
                    break;
                case 2:
                    //关卡
                    let stage: number = fuctionRow.condition_num[0];
                    if (GM.player.checkPoint.ordinary[stage]) {
                        break;
                    }
                    return false;
                    break;
                default:
                    break;
            }
        }
        return true;
    }
}
//位面探索
class Rescue extends UIPattern {
    constructor(uiExperienceMain: UIExperienceMain) {
        super(uiExperienceMain);
    }
    Init(): void {
        this.InitData(this.uiExperienceMain.node.getChildByPath('bg/ScrollView/view/content/obj2/obj1'));
        this.LockStage();
        this.ReceivehuanqiuAward();
        // this.SetRank();
        this.SetModeIntroduct('位面探索', 130005);
        this.nextState = new Expedition(this.uiExperienceMain);
        this.nextState.Init();
    }
    InitData(pattern: Node): void {
        this.pattern = pattern;
        this.patternRow = excel.Experience_Experience[201];
        this.open = this.pattern.getChildByName('Open');
        this.limit = this.pattern.getChildByName('limit');
        this.goodsSet = this.pattern.getChildByName('Layout');
        this.good = instantiate(this.goodsSet.children[0]);
        this.introductBtn = this.pattern.getChildByPath('tittle/btn_rule');
    }
    Opened(): void {
        this.open.active = true;
        this.limit.active = false;
        GM.EventMgr.Listen(['player.rescueSystem.rank.rank'], () => {
            let rankBtn = this.pattern.getChildByName('btn_rank');
            let data = GM.player.rescueSystem
            if (data.rank.rank == 0) {
                rankBtn.getChildByPath('Rank/Label').getComponent(Label).string = '未上榜'
            } else {
                rankBtn.getChildByPath('Rank/Label').getComponent(Label).string = `第${data.rank.rank}名`
            }
        }, this.uiExperienceMain);
        let goBtn: Node = this.open.getChildByName('btn_go');
        goBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIGlobalRescueMain);
        })
        let rankBtn = this.pattern.getChildByName('btn_rank');
        rankBtn.active = true
        rankBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Open(UIEnum.UIRank, { index: 3, name: "位面探索" } as UIRankUIArg); })
        rankBtn.getChildByPath('Rank/Label-001').active = false
        rankBtn.getChildByPath('Rank/Label-002').active = false
        let data = GM.player.rescueSystem
        if (data.rank.rank == 0) {
            rankBtn.getChildByPath('Rank/Label').getComponent(Label).string = '未上榜'
        } else {
            rankBtn.getChildByPath('Rank/Label').getComponent(Label).string = `第${data.rank.rank}名`
        }
    }
    Closed(): void {
        this.open.active = false;
        this.limit.active = true;
        this.limit.getComponent(Label).string = `玩家等级到达${excel.Fuction_function[17].condition_num[0]}级开启`;
    }
    SetRank(): void {
        let rank: number = 0;
        let haveRank: Node = this.pattern.getChildByPath('btn_rank/Rank');
        let noRank: Node = this.pattern.getChildByPath('btn_rank/no');
        let rankLabel: Label = haveRank.getChildByName('Label-001').getComponent(Label);
        if (rank) {
            haveRank.active = true;
            noRank.active = false;
            rankLabel.string = rank.toString();
            return;
        }
        haveRank.active = false;
        noRank.active = true;
    }
    public Update(): void {
        this.uiExperienceMain.State = this.nextState;
        this.nextState.Update();
    }
}
//寰球远征
class Expedition extends UIPattern {
    constructor(uiExperienceMain: UIExperienceMain) {
        super(uiExperienceMain);
    }
    Init(): void {
        this.InitData(this.uiExperienceMain.node.getChildByPath('bg/ScrollView/view/content/obj2/obj2'));
        this.LockStage();
        this.ReceiveAward();
        this.SetModeIntroduct('寰球远征', 130006);
        this.nextState = new Crisis(this.uiExperienceMain);
        this.nextState.Init();
    }
    InitData(pattern: Node): void {
        this.pattern = pattern;
        this.patternRow = excel.Experience_Experience[202];
        this.open = this.pattern.getChildByName('Open');
        this.limit = this.pattern.getChildByName('limit');
        this.goodsSet = this.pattern.getChildByName('Layout');
        this.good = instantiate(this.goodsSet.children[0]);
        this.introductBtn = this.pattern.getChildByPath('tittle/btn_rule');
    }
    Opened(): void {
        this.limit.active = false;
        this.open.active = true;
        let goBtn: Node = this.open.getChildByName('btn_go');
        goBtn.on(Button.EventType.CLICK, () => {

        })
    }
    Closed(): void {
        this.limit.active = true;
        this.open.active = false;
        let fuctionRow: excel.IFuction_functionRow = excel.Fuction_function[this.patternRow.functionID];
        let limit: number = fuctionRow.condition_num[0];
        if (fuctionRow.condition[0] == 2) {
            //关卡限制
            limit = excel.Scene_Scene[limit].scene_order;
        }
        this.limit.getComponent(Label).string = this.limit.getComponent(Label).string.replace('%d', limit.toString());
    }
    public Update(): void {
        this.uiExperienceMain.State = this.nextState;
        this.nextState.Update();
    }
}
//终末危机
class Crisis extends UIPattern {
    constructor(uiExperienceMain: UIExperienceMain) {
        super(uiExperienceMain);
    }
    Init(): void {
        this.InitData(this.uiExperienceMain.node.getChildByPath('bg/ScrollView/view/content/obj3'));
        this.LockStage();
        this.showReward()
        // this.ReceiveAward();
        // this.SetRank();
        this.SetModeIntroduct('次元入侵', 130007);
        this.nextState = new Contend(this.uiExperienceMain);
        this.nextState.Init();
    }
    InitData(pattern: Node): void {
        this.pattern = pattern;
        this.patternRow = excel.Experience_Experience[301];
        this.open = this.pattern.getChildByName('Open');
        this.limit = this.pattern.getChildByName('limit');
        this.goodsSet = this.pattern.getChildByName('Layout');
        this.good = instantiate(this.goodsSet.children[0]);
        this.introductBtn = this.pattern.getChildByPath('tittle/btn_rule');
    }
    Opened(): void {
        GM.EventMgr.Listen([13800, 11219, 13801], () => {
            let limitCount: number = 1 + GM.player.terminalCrisisSystem.crisisInfo.buyTimes;
            let residue: number = GM.player.terminalCrisisSystem.crisisInfo.tdFre;
            residueLabel.string = residue.toString();
            limitLabel.string = limitCount.toString();

        }, this.uiExperienceMain);
        GM.EventMgr.Listen(['player.terminalCrisisSystem.rank.rank'], () => {
            let rankBtn = this.pattern.getChildByName('btn_rank');
            let data = GM.player.terminalCrisisSystem
            if (data.rank.rank == 0) {
                rankBtn.getChildByPath('Rank/Label').getComponent(Label).string = '未上榜'
            } else {
                rankBtn.getChildByPath('Rank/Label').getComponent(Label).string = `当前:${data.rank.rank}`
            }

        }, this.uiExperienceMain);
        let goBtn: Node = this.open.getChildByName('btn_go');
        goBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIZhongMoMain);
        })
        let playerData = GM.player.playerInfo
        this.uiExperienceMain.crisisShop = true;
        this.limit.active = playerData.level < excel.Fuction_function[19].condition_num[0];
        this.open.active = playerData.level >= excel.Fuction_function[19].condition_num[0];
        let openFlag = true;
        // let opening: Node = this.open.getChildByName('times');
        // let residueTime: Node = this.open.getChildByName('time');
        if (openFlag) {
            //开启时间未到
            // opening.active = false;
            // residueTime.active = true;
            // return;
        }
        let rankBtn = this.pattern.getChildByName('btn_rank');
        rankBtn.active = true
        rankBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Open(UIEnum.UIRank, { index: 4, name: "次元入侵" } as UIRankUIArg); })
        rankBtn.getChildByPath('Rank/Label-001').active = false
        rankBtn.getChildByPath('Rank/Label-002').active = false
        let data = GM.player.terminalCrisisSystem
        if (data.rank.rank == 0) {
            rankBtn.getChildByPath('Rank/Label').getComponent(Label).string = '未上榜'
        } else {
            rankBtn.getChildByPath('Rank/Label').getComponent(Label).string = `当前:${data.rank.rank}`
        }
        let limitCount: number = 1 + GM.player.terminalCrisisSystem.crisisInfo.buyTimes;
        let residue: number = GM.player.terminalCrisisSystem.crisisInfo.tdFre;
        let times: Node = this.open.getChildByName('times');
        let residueLabel: Label = times.getChildByName('Label2').getComponent(Label);
        let limitLabel: Label = times.getChildByName('Label4').getComponent(Label);
        residueLabel.string = residue.toString();
        limitLabel.string = limitCount.toString();
        let addBtn: Node = times.getChildByName("btn_add");
        addBtn.on(Button.EventType.CLICK, () => {
            let data = GM.player.terminalCrisisSystem
            let cfg = excel.ZhongMo_Constant[1]
            let decision: boolean[] = [false];
            let costNum = data.crisisInfo.buyTimes == 0 ? excel.ZhongMo_Constant[2].value3 : excel.ZhongMo_Constant[2].value3 + excel.ZhongMo_Constant[3].value3
            if (data.crisisInfo.buyTimes < cfg.value3) {
                GM.UIMgr.Open(UIEnum.UIBuyTimes, {
                    messageId: 210001,
                    cost: costNum,
                    decision: decision,
                    callBack: () => {
                        GM.Network.SendMsg(13801, { uid: GM.player.playerInfo.uid }, (proto: number, data: any) => {
                            if (data.code === 0) {
                                let sysData = GM.player.terminalCrisisSystem
                                residueLabel.string = sysData.crisisInfo.tdFre.toString();
                                limitLabel.string = (1 + sysData.crisisInfo.buyTimes).toString();
                            } else if (data.code === 3) {
                                Utils.ShowTip('材料不足')
                            }
                        }, this.uiExperienceMain);
                    }
                } as UIBuyTimesUIArg)
            } else {
                Utils.ShowTip('今日购买次数已达上限')
            }
        })
        this.showTime()
    }

    showReward() {
        let reward = excel.ZhongMo_Constant[4].Value1;
        let rewardPar = this.pattern.getChildByName('Layout')
        for (const [index, good] of reward.entries()) {
            let goodNode: Node = rewardPar.children[index];
            if (!goodNode) {
                goodNode = instantiate(this.good);
                goodNode.setParent(rewardPar);
            }
            goodNode.getComponent(Goods).init(good[0], { num: good[1] });
        }
    }


    Closed(): void {
        this.limit.active = true;
        this.open.active = false;
        let fuctionRow: excel.IFuction_functionRow = excel.Fuction_function[this.patternRow.functionID];
        let limit: number = fuctionRow.condition_num[0];
        if (fuctionRow.condition[0] == 2) {
            //关卡限制
            limit = excel.Scene_Scene[limit].scene_order;
        }
        this.limit.getComponent(Label).string = this.limit.getComponent(Label).string.replace('%d', limit.toString());
    }
    SetRank(): void {
        let rank: number = 0;
        let haveRank: Node = this.pattern.getChildByPath('btn_rank/Rank');
        let noRank: Node = this.pattern.getChildByPath('btn_rank/no');
        let rankLabel: Label = haveRank.getChildByName('Label-001').getComponent(Label);
        if (rank) {
            haveRank.active = true;
            noRank.active = false;
            rankLabel.string = rank.toString();
            return;
        }
        haveRank.active = false;
        noRank.active = true;
    }
    public Update(): void {
        this.uiExperienceMain.State = this.nextState;
        this.nextState.Update();
        this.showTime()
    }

    showTime() {
        let isOpen = this.getOpenType()
        if (isOpen) {
            this.open.getChildByName('times').active = true
            this.open.getChildByName('openTime').active = false
        } else {
            this.open.getChildByName('times').active = false
            this.open.getChildByName('openTime').active = true
            let time = this.getStartOfDayTimestamp(Utils.getNowTime() / 1000);
            let curTime = Utils.getNowTime() / 1000;
            let disTime = 3600 * 12 + time - curTime;
            this.open.getChildByName('openTime').getComponent(Label).string = `开启倒计时:${Utils.convertToHHMMSS(disTime).replace(':', '时').replace(':', '分') + '秒'}`
        }
    }

    getOpenType() {
        let bool = false;
        let time = this.getStartOfDayTimestamp(Utils.getNowTime() / 1000);
        let curTime = Utils.getNowTime() / 1000;
        const h = 3600;
        const cfg = excel.ZhongMo_Constant[6].Value1;
        if (curTime - time >= (h * cfg[0][0]) && curTime - time <= (h * cfg[1][0])) {
            bool = true;
        }
        return bool;
    }

    getStartOfDayTimestamp(ts: number): number {
        // 创建一个新的Date对象，基于传入的时间戳ts（假设ts是以秒为单位）
        const date = new Date(ts * 1000);

        // 设置时间为00:00:00.000
        date.setHours(0, 0, 0, 0);

        // 返回新的时间戳，注意要除以1000将毫秒转换回秒
        return Math.floor(date.getTime() / 1000);
    }
}
//战场争霸
class Contend extends UIPattern {
    constructor(uiExperienceMain: UIExperienceMain) {
        super(uiExperienceMain);
    }
    Init(): void {
        this.InitData(this.uiExperienceMain.node.getChildByPath('bg/ScrollView/view/content/obj4'));
        this.LockStage();
        this.ReceiveAward();
        this.SetRank();
        this.SetModeIntroduct('战场争霸', 130008);
        this.nextState = new Labyrinth(this.uiExperienceMain);
        this.nextState.Init();
    }
    InitData(pattern: Node): void {
        this.pattern = pattern;
        this.patternRow = excel.Experience_Experience[401];
        this.open = this.pattern.getChildByName('Open');
        this.limit = this.pattern.getChildByName('limit');
        this.goodsSet = this.pattern.getChildByName('Layout');
        this.good = instantiate(this.goodsSet.children[0]);
        this.introductBtn = this.pattern.getChildByPath('tittle/btn_rule');
    }
    Opened(): void {
        this.uiExperienceMain.striveShop = true;
        this.limit.active = false;
        this.open.active = true;
        let openFlag = true;
        // let opening: Node = this.open.getChildByName('opening');
        // let residueTime: Node = this.open.getChildByName('time');
        if (openFlag) {
            //开启时间未到
            // opening.active = false;
            // residueTime.active = true;
            // return;
        }
        let limitCount: number = this.patternRow.DailyTimes;
        let residue: number = 0;
        let times: Node = this.open.getChildByName('times');
        let residueLabel: Label = times.getChildByName('Label2').getComponent(Label);
        let limitLabel: Label = times.getChildByName('Label4').getComponent(Label);
        residueLabel.string = residue.toString();
        limitLabel.string = limitCount.toString();
        let addBtn: Node = times.getChildByName("btn_add");
        addBtn.on(Button.EventType.CLICK, () => {

        })
        let goBtn: Node = this.open.getChildByName('btn_go');
        goBtn.active = true
        goBtn.on(Button.EventType.CLICK, () => {
            // GM.UIMgr.Open(UIEnum.UIBattleRank)
        })
    }
    Closed(): void {
        this.limit.active = true;
        this.open.active = false;
        let fuctionRow: excel.IFuction_functionRow = excel.Fuction_function[this.patternRow.functionID];
        let limit: number = fuctionRow.condition_num[0];
        if (fuctionRow.condition[0] == 2) {
            //关卡限制
            limit = excel.Scene_Scene[limit].scene_order;
        }
        this.limit.getComponent(Label).string = this.limit.getComponent(Label).string.replace('%d', limit.toString());
    }
    SetRank(): void {
        let rank: number = 0;
        let haveRank: Node = this.pattern.getChildByPath('btn_rank/Rank');
        let noRank: Node = this.pattern.getChildByPath('btn_rank/no');
        let rankLabel: Label = haveRank.getChildByName('Label-001').getComponent(Label);
        if (rank) {
            haveRank.active = true;
            noRank.active = false;
            rankLabel.string = rank.toString();
            return;
        }
        haveRank.active = false;
        noRank.active = true;
    }
    public Update(): void {
        this.uiExperienceMain.State = this.nextState;
        this.nextState.Update();
    }
}
//雾镜迷宫
class Labyrinth extends UIPattern {
    constructor(uiExperienceMain: UIExperienceMain) {
        super(uiExperienceMain);
    }
    Init(): void {
        this.InitData(this.uiExperienceMain.node.getChildByPath('bg/ScrollView/view/content/obj4'));
        this.LockStage();
        this.ReceiveAward();
        this.SetRank();
        this.SetModeIntroduct('雾镜迷宫', 130009);
        this.nextState = new Trial(this.uiExperienceMain);
        this.nextState.Init();
    }
    InitData(pattern: Node): void {
        this.pattern = pattern;
        this.patternRow = excel.Experience_Experience[501];
        this.open = this.pattern.getChildByName('Open');
        this.limit = this.pattern.getChildByName('limit');
        this.goodsSet = this.pattern.getChildByName('Layout');
        this.good = instantiate(this.goodsSet.children[0]);
        this.introductBtn = this.pattern.getChildByPath('tittle/btn_rule');
    }
    Opened(): void {
        this.limit.active = false;
        this.open.active = true;
        let openFlag = true;
        let goBtn: Node = this.open.getChildByName('btn_go');
        let residueTime: Node = this.open.getChildByName('times');
        // if (openFlag) {
        //     //开启时间未到
        //     goBtn.active = false;
        //     residueTime.active = true;
        //     return;
        // }
        goBtn.active = true;
        residueTime.active = false;
        goBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIFogMazeMain);
        })
    }
    Closed(): void {
        this.limit.active = true;
        this.open.active = false;
        let fuctionRow: excel.IFuction_functionRow = excel.Fuction_function[this.patternRow.functionID];
        let limit: number = fuctionRow.condition_num[0];
        if (fuctionRow.condition[0] == 2) {
            //关卡限制
            limit = excel.Scene_Scene[limit].scene_order;
        }
        this.limit.getComponent(Label).string = this.limit.getComponent(Label).string.replace('%d', limit.toString());
    }
    SetRank(): void {
        let rank: number = 0;
        let haveRank: Node = this.pattern.getChildByPath('btn_rank/Rank');
        let noRank: Node = this.pattern.getChildByPath('btn_rank/no');
        let rankLabel: Label = haveRank.getChildByName('Label-001').getComponent(Label);
        if (rank) {
            haveRank.active = true;
            noRank.active = false;
            rankLabel.string = rank.toString();
            return;
        }
        haveRank.active = false;
        noRank.active = true;
    }
    public Update(): void {
        this.uiExperienceMain.State = this.nextState;
        this.nextState.Update();
    }
}
//元素试炼
class Trial extends UIPattern {
    constructor(uiExperienceMain: UIExperienceMain) {
        super(uiExperienceMain);
    }
    Init(): void {
        this.InitData(this.uiExperienceMain.node.getChildByPath('bg/ScrollView/view/content/obj6'));
        this.LockStage();
        this.ReceiveAward();
        this.SetRank();
        this.SetModeIntroduct('元素试炼', 130010);
        this.uiExperienceMain.allready = true;
        this.nextState = this.uiExperienceMain.State;
    }
    InitData(pattern: Node): void {
        this.pattern = pattern;
        this.patternRow = excel.Experience_Experience[601];
        this.open = this.pattern.getChildByName('Open');
        this.limit = this.pattern.getChildByName('limit');
        this.goodsSet = this.pattern.getChildByName('Layout');
        this.good = instantiate(this.goodsSet.children[0]);
        this.introductBtn = this.pattern.getChildByPath('tittle/btn_rule');
    }
    Opened(): void {
        this.uiExperienceMain.trialShop = true;
        this.limit.active = false;
        this.open.active = true;
        let goBtn: Node = this.open.getChildByName('btn_go');
        goBtn.on(Button.EventType.CLICK, () => {


        })
    }
    Closed(): void {
        this.limit.active = true;
        this.open.active = false;
        let fuctionRow: excel.IFuction_functionRow = excel.Fuction_function[this.patternRow.functionID];
        let limit: number = fuctionRow.condition_num[0];
        if (fuctionRow.condition[0] == 2) {
            //关卡限制
            limit = excel.Scene_Scene[limit].scene_order;
        }
        this.limit.getComponent(Label).string = this.limit.getComponent(Label).string.replace('%d', limit.toString());
    }
    //排名
    SetRank(): void {
        let rank: number = 0;
        let haveRank: Node = this.pattern.getChildByPath('btn_rank/Rank');
        let noRank: Node = this.pattern.getChildByPath('btn_rank/no');
        let rankLabel: Label = haveRank.getChildByName('Label-001').getComponent(Label);
        if (rank) {
            haveRank.active = true;
            noRank.active = false;
            rankLabel.string = rank.toString();
            return;
        }
        haveRank.active = false;
        noRank.active = true;
    }
    public Update(): void {
        this.uiExperienceMain.State = this.nextState;
    }
}