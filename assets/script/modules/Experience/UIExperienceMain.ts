import { _decorator, Button, Component, instantiate, Label, macro, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { Goods } from '../Common/Item/Goods';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIRuleUIArg } from '../agreement/UIRule';
import { UIExperienceShopUIArg } from './UIExperienceShop';
import { UIAbyssChallengeUIArg } from './UIAbyssChallenge';
import { UIBuyTimesUIArg } from './UIBuyTimes';
import Utils from '../../../GM/Utils/Utils';
import { UIRankUIArg } from '../Rank/UIRank';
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
            shopBtn.active = true;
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
        for (const [index, good] of this.patternRow.ShowReward.entries()) {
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
        // GM.EventMgr.Listen(["player.abyss.times"], () => {
        //     this.open.getChildByPath('times/Label2').getComponent(Label).string = GM.player.abyss.times.toString();
        // }, this.uiExperienceMain);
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
                    this.SetResidue();
                    this.SetRank();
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
            GM.UIMgr.Open(UIEnum.UIRank, { index: 1 } as UIRankUIArg);
        })
    }
    public Update(): void {
        this.uiExperienceMain.State = this.nextState;
        this.nextState.Update();
    }
}
//寰宇救援
class Rescue extends UIPattern {
    constructor(uiExperienceMain: UIExperienceMain) {
        super(uiExperienceMain);
    }
    Init(): void {
        this.InitData(this.uiExperienceMain.node.getChildByPath('bg/ScrollView/view/content/obj2/obj1'));
        this.LockStage();
        this.ReceiveAward();
        this.SetRank();
        this.SetModeIntroduct('寰宇救援', 130005);
        this.nextState = new Expedition(this.uiExperienceMain);
        this.nextState.Init();
    }
    InitData(pattern: Node): void {
        this.pattern = pattern;
        this.patternRow = excel.Experience_Experience[201];
        this.open = this.pattern.getChildByName('Open');
        this.goodsSet = this.pattern.getChildByName('Layout');
        this.good = instantiate(this.goodsSet.children[0]);
        this.introductBtn = this.pattern.getChildByPath('tittle/btn_rule');
    }
    Opened(): void {
        this.open.active = true;
        let goBtn: Node = this.open.getChildByName('btn_go');
        goBtn.on(Button.EventType.CLICK, () => {

        })
    }
    Closed(): void {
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
        this.ReceiveAward();
        this.SetRank();
        this.SetModeIntroduct('终末危机', 130007);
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
        this.uiExperienceMain.crisisShop = true;
        this.limit.active = false;
        this.open.active = true;
        let openFlag = true;
        let opening: Node = this.open.getChildByName('opening');
        let residueTime: Node = this.open.getChildByName('time');
        if (openFlag) {
            //开启时间未到
            opening.active = false;
            residueTime.active = true;
            return;
        }
        let limitCount: number = this.patternRow.DailyTimes;
        let residue: number = 0;
        let times: Node = opening.getChildByName('times-001');
        let residueLabel: Label = times.getChildByName('Label2').getComponent(Label);
        let limitLabel: Label = times.getChildByName('Label4').getComponent(Label);
        residueLabel.string = residue.toString();
        limitLabel.string = limitCount.toString();
        let addBtn: Node = times.getChildByName("btn_add");
        addBtn.on(Button.EventType.CLICK, () => {

        })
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
        let opening: Node = this.open.getChildByName('opening');
        let residueTime: Node = this.open.getChildByName('time');
        if (openFlag) {
            //开启时间未到
            opening.active = false;
            residueTime.active = true;
            return;
        }
        let limitCount: number = this.patternRow.DailyTimes;
        let residue: number = 0;
        let times: Node = opening.getChildByName('times-001');
        let residueLabel: Label = times.getChildByName('Label2').getComponent(Label);
        let limitLabel: Label = times.getChildByName('Label4').getComponent(Label);
        residueLabel.string = residue.toString();
        limitLabel.string = limitCount.toString();
        let addBtn: Node = times.getChildByName("btn_add");
        addBtn.on(Button.EventType.CLICK, () => {

        })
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
        this.InitData(this.uiExperienceMain.node.getChildByPath('bg/ScrollView/view/content/obj5'));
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
        let residueTime: Node = this.open.getChildByName('time');
        if (openFlag) {
            //开启时间未到
            goBtn.active = false;
            residueTime.active = true;
            return;
        }
        goBtn.active = true;
        residueTime.active = false;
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