import { _decorator, Button, Component, instantiate, Label, Node, Prefab } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import Utils from 'db://assets/GM/Utils/Utils';
import { SoldierSetting } from 'db://assets/plugin/Fighting/FightConfig';
import { UIBuyTimesUIArg } from '../Experience/UIBuyTimes';
import FightHelper from '../Fight/FightHelper';
import { UIRankUIArg } from '../Rank/UIRank';
const { ccclass, property } = _decorator;

@ccclass('UIZhongMoMain')
export class UIZhongMoMain extends Component {
    private closeBtn: Node = null;
    private rankBtn: Node = null;
    private shopBnt: Node = null;
    private chellengeBtn: Node = null;
    private saodangBtn: Node = null;
    private addChellengeBtn: Node = null;
    private damageContent: Node = null;
    private curRank: Label = null;
    private sumDamage: Label = null;
    private nextMaxDamage: Label = null;
    private toDayChellengeCount: Label = null;
    private endTimeLabel: Label = null;
    private bossName: Label = null;

    protected onLoad(): void {
        this.initNode();
        this.initEvent();
    }

    initNode() {
        this.closeBtn = this.node.getChildByPath('bg/btn_close');
        this.rankBtn = this.node.getChildByPath('bg/Challenge/top/btn_rank');
        this.shopBnt = this.node.getChildByPath('bg/Challenge/top/btn_award');
        this.chellengeBtn = this.node.getChildByPath('bg/Challenge/rd_count/Btngroup/btn_challange');
        this.saodangBtn = this.node.getChildByPath('bg/Challenge/rd_count/Btngroup/btn_saodang');
        this.addChellengeBtn = this.node.getChildByPath('bg/Challenge/rd_count/rd_layout/rd_add');
        this.damageContent = this.node.getChildByPath('bg/Challenge/Formation/ScrollView/view/content');
        this.curRank = this.node.getChildByPath('bg/Challenge/Formation/Selfinfo/Title1/Num').getComponent(Label);
        this.sumDamage = this.node.getChildByPath('bg/Challenge/Formation/Selfinfo/Title2/Num').getComponent(Label);
        this.nextMaxDamage = this.node.getChildByPath('bg/Challenge/Formation/Selfinfo/Title3/Num').getComponent(Label);
        this.toDayChellengeCount = this.node.getChildByPath('bg/Challenge/rd_count/rd_layout/rd_times_num').getComponent(Label);
        this.endTimeLabel = this.node.getChildByPath('bg/Challenge/top/rd_img_award/rd_txt_time/rd_time').getComponent(Label);
        this.bossName = this.node.getChildByPath('bg/Challenge/top/rd_img_name/boss_name').getComponent(Label);
    }

    initEvent() {
        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this);
        this.shopBnt.on(Button.EventType.CLICK, () => { GM.UIMgr.Open(UIEnum.UIZhongMoShop) }, this);
        this.addChellengeBtn.on(Button.EventType.CLICK, () => {
            let data = GM.player.terminalCrisisSystem;
            let cfg = excel.ZhongMo_Constant[1];
            let decision: boolean[] = [false];
            let costNum = data.crisisInfo.buyTimes == 0 ? excel.ZhongMo_Constant[2].value3 : excel.ZhongMo_Constant[2].value3 + excel.ZhongMo_Constant[3].value3;
            if (data.crisisInfo.buyTimes < cfg.value3) {
                GM.UIMgr.Open(UIEnum.UIBuyTimes, {
                    messageId: 210001,
                    cost: costNum,
                    decision: decision,
                    callBack: () => {
                        if (!decision[0]) {
                            //点击取消
                            return;
                        }
                        GM.Network.SendMsg(13801, { uid: GM.player.playerInfo.uid }, (proto: number, data: any) => {
                            if (data.code === 0) {
                                let sysData = GM.player.terminalCrisisSystem;
                                this.toDayChellengeCount.string = `${sysData.crisisInfo.tdFre} / ${1 + sysData.crisisInfo.buyTimes}`;
                            } else if (data.code === 3) {
                                Utils.ShowTip('材料不足');
                            }
                        }, this);
                    }
                } as UIBuyTimesUIArg);
            } else {
                Utils.ShowTip('今日购买次数已达上限');
            }

        }, this)
        this.rankBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Open(UIEnum.UIRank, { index: 4, name: "次元入侵" } as UIRankUIArg); }, this)
        GM.EventMgr.Listen([13800, 11219], () => {
            this.showInfo()
        }, this);
        this.saodangBtn.on(Button.EventType.CLICK, () => {
            let isOpen = this.getOpenType()
            if (!isOpen) {
                Utils.ShowTip('暂未开放');
                return;
            }
            let data = GM.player.terminalCrisisSystem
            let decision: boolean[] = [false];// 0:是否购买次数
            if (data.crisisInfo.tdFre <= 0) {
                Utils.ShowTip('扫荡次数不足');
                return;
            }
            let messageId = data.crisisInfo.maxHarm < 5000000 ? 300001 : 300004;
            GM.UIMgr.Open(UIEnum.UIBuyTimes, {
                messageId: messageId,
                cost: data.crisisInfo.maxHarm,
                decision: decision,
                callBack: () => {
                    if (!decision[0]) {
                        //点击取消
                        return;
                    }
                    let isOpen = this.getOpenType()
                    if (data.crisisInfo.maxHarm > 5000000) {
                        if (!isOpen) {
                            Utils.ShowTip('暂未开放');
                            return;
                        }
                        GM.Network.SendMsg(13800, { op: 0, harm: data.crisisInfo.maxHarm }, (proto: number, data: any) => {
                            if (data.code === 0) {
                                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                            }
                        }, this);
                    } else {
                        Utils.ShowTip(excel.Message_mes[300002].message_zh_CN);
                    }
                }
            } as UIBuyTimesUIArg);
        }, this)
        this.chellengeBtn.on(Button.EventType.CLICK, () => {
            let isOpen = this.getOpenType()
            if (!isOpen) {
                Utils.ShowTip('暂未开放');
                return;
            }
            let data = GM.player.terminalCrisisSystem;
            if (data.crisisInfo.tdFre >= 1) {
                let day = this.getChineseWeekday();
                let bossData = data.bossList[day];
                let levelId = bossData;
                FightHelper.Instance.buildFight({
                    levelId,
                    fightCount: 0,
                    seed: Math.floor(Math.random() * 100000),
                    isTest: false,
                    soliderSetting: SoldierSetting.HasStartSoldier
                });
            } else {
                Utils.ShowTip(excel.Message_mes[300003].message_zh_CN);
            }
        })
    }

    start() {
        this.showInfo();
        this.showBossInfo();
        this.schedule(() => { this.showTime() });
    }

    showTime() {
        let isOpen = this.getOpenType();
        if (!isOpen) {
            this.endTimeLabel.node.active = false;
            this.endTimeLabel.node.parent.getComponent(Label).string = '暂未开放';
        }
        let time = this.getStartOfDayTimestamp(Utils.getNowTime() / 1000);
        let curTime = Utils.getNowTime() / 1000;
        const h = 3600;
        let disTime = 3600 * 23 + time - curTime;
        if (curTime - time >= (h * 12) && curTime - time <= (h * 23)) {
            this.endTimeLabel.node.active = true;
            this.endTimeLabel.node.parent.getComponent(Label).string = '活动剩余时间';
            this.endTimeLabel.string = Utils.convertToHHMMSS(disTime).replace(':', '时').replace(':', '分') + '秒';
        } else {
            this.endTimeLabel.node.active = false;
            this.endTimeLabel.node.parent.getComponent(Label).string = '暂未开放';
        }
    }

    showBossInfo() {
        let data = GM.player.terminalCrisisSystem;
        let day = this.getChineseWeekday();
        let bossData = data.bossList[day];
        let sevenCfg = excel.Scene_Scene[bossData];
        let monsterData = excel.Monster_Monster[sevenCfg.enemylist[0]];
        this.bossName.string = monsterData.MonsterName;
        let icon = this.node.getChildByPath("bg/Challenge/top/bossIcon");
        GM.ResMgr.Res.load("Monster/" + monsterData.Model, Prefab, (err: Error, prefab) => {
            let monster = instantiate(prefab);
            monster.setScale(monsterData.Scale / 100, monsterData.Scale / 100);
            monster.setPosition(0, 0, 0);
            icon.removeAllChildren();
            icon.addChild(monster);
        })
    }

    private showInfo() {
        let data = GM.player.terminalCrisisSystem;
        if (data.rank.rank == 0) {
            this.curRank.string = '[当前:暂无排名]';
        } else {
            this.curRank.string = `当前:${data.rank.rank}`;
        }
        this.toDayChellengeCount.string = `${data.crisisInfo.tdFre} / ${1 + data.crisisInfo.buyTimes}`;
        this.sumDamage.string = `${data.rank.cumulative}`;
        this.nextMaxDamage.string = `${data.crisisInfo.maxHarm}`;
        let children = this.damageContent.children;
        let day = this.getChineseWeekday();
        let bossData = data.bossList[day];
        let sevenCfg = excel.Scene_Scene[bossData];
        let monsterData = excel.Monster_Monster[sevenCfg.enemylist[0]];
        children.forEach((item) => { item.active = false });
        let hasData = !data.harmInfo.IsEmpty();
        if (hasData) {
            let arr = Object.values(data.harmInfo).sort((a, b) => { return a.time - b.time });
            let temp = null;
            for (let index = 0; index < arr.length; index++) {
                temp = children[index];
                if (!temp) {
                    temp = instantiate(children[0]);
                    temp.parent = this.damageContent;
                }
                temp.getChildByPath('PlayerName').getComponent(Label).string = arr[index].name;
                temp.getChildByPath('BossName').getComponent(Label).string = monsterData.MonsterName;
                temp.getChildByPath('HitNum').getComponent(Label).string = '造成了' + arr[index].harm + '伤害';
                temp.active = true;
            }
        }
    }

    private getChineseWeekday(ts?: number): number {
        const date = new Date((ts ?? Utils.getNowTime() / 1000) * 1000);
        const weekdays = [7, 1, 2, 3, 4, 5, 6];
        return weekdays[date.getUTCDay()];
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


