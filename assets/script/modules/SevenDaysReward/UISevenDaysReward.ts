import { _decorator, Button, Component, instantiate, Label, Node, ProgressBar, ScrollView, Tween, tween, UITransform, Vec3 } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { UIShowTabChatData } from '../Chat/UIShowTabChat';
import { Goods } from '../Common/Item/Goods';
import { UIAbyssChallengeUIArg } from '../Experience/UIAbyssChallenge';
import { UIHome } from '../Home/UIHome';
import { UIMain } from '../Home/UIMain';
const { ccclass, property } = _decorator;

@ccclass('UISevenDaysReward')
export class UISevenDaysReward extends Component {
    private CloseBtn: Node;
    private EndTime: Label;
    private LivenessNum: Label;
    private ActiveItems: Node;
    private TaskContent: Node;
    private DayScrollView: ScrollView;
    private DayContent: Node;
    private LeftRed: Node;
    private RightRed: Node;
    private leftBtn: Node;
    private rightBtn: Node;

    private time_format: string;

    private NowSeclectDay: number = 1; // 当前选择是哪一天 默认第一天
    private ViewWorldPos: Vec3;  //DayScrollView的view节点的世界坐标，用来和content下的节点作比较
    private LeftX: number;         //view节点左边的x轴的值
    private RightX: number;        //view节点右边的x轴的值  

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.EndTime = this.node.getChildByPath('bg/endTime').getComponent(Label);
        this.LivenessNum = this.node.getChildByPath('bg/active/liveness/num').getComponent(Label);
        this.ActiveItems = this.node.getChildByPath('bg/active');
        this.TaskContent = this.node.getChildByPath('bg/taskList/view/content');
        this.DayContent = this.node.getChildByPath('bg/btnGroup/view/content');
        this.DayScrollView = this.node.getChildByPath('bg/btnGroup').getComponent(ScrollView);
        this.LeftRed = this.node.getChildByPath('bg/leftRed');
        this.RightRed = this.node.getChildByPath('bg/rightRed');
        this.leftBtn = this.node.getChildByPath('bg/btnGroup/rd_left_btn');
        this.rightBtn = this.node.getChildByPath('bg/btnGroup/rd_right_btn');
        this.time_format = this.EndTime.string;

        this.ViewWorldPos = this.DayContent.parent.getWorldPosition();
        this.LeftX = this.ViewWorldPos.x - this.DayContent.parent.getComponent(UITransform).width / 2;
        this.RightX = this.ViewWorldPos.x + this.DayContent.parent.getComponent(UITransform).width / 2;

        GM.EventMgr.Listen(['player.sevenDaysSystem.nowDay', 'player.sevenDaysSystem.schedule', 'player.sevenDaysSystem.schedule', 'player.sevenDaysSystem.acquire', 'player.sevenDaysSystem.content.*', 'player.sevenDaysSystem.content.*.result', 'player.sevenDaysSystem.content.*.taskSc'], () => {
            this.updateUI();
        }, this)
        this.leftBtn.on(Button.EventType.CLICK, () => { this.changeDay(-1) }, this)
        this.rightBtn.on(Button.EventType.CLICK, () => { this.changeDay(1) }, this)
        this.CloseBtn.on(Button.EventType.CLICK, () => GM.UIMgr.Close(this.node), this);
        this.DayScrollView.node.on('scroll-ended', this.scrollended, this);
        this.DayScrollView.node.on('scrolling', this.scrolling, this);
    }

    protected start(): void {
        this.updateTime();
        this.updateUI();
        this.changeClickBtn()
    }

    scrolling(scrollView: ScrollView) {
        this.updateLeftRed();
        this.updateRightRed();
    }

    scrollended(scrollView: ScrollView) {
        this.updateLeftRed();
        this.updateRightRed();
    }

    updateUI() {
        this.updateActive();
        this.updateTask();
        this.updateDay();
        this.updateLeftRed();
        this.updateRightRed();
    }


    private cell: any;
    updateTime() {
        let curTIme = 24 * 3600 - (Utils.getNowTime() / 1000 - this.getStartOfDayTimestamp(Utils.getNowTime() / 1000))
        let endTime = (7 - GM.player.sevenDaysSystem.nowDay) * 24 * 3600 + curTIme  //this.getStartOfDayTimestamp(GM.player.serverInfo.openingTime) + 7 * 24 * 3600;
        let disTime = (7 - GM.player.sevenDaysSystem.nowDay) * 24 * 3600 + curTIme//endTime - Math.ceil(Utils.getNowTime() / 1000);
        if (disTime > 0) {
            this.EndTime.string = this.time_format.replace('%d', Utils.convertToHHMMSS(disTime));
            this.EndTime.schedule(this.cell = () => {
                let disTime = endTime-- //- Math.ceil(Utils.getNowTime() / 1000);
                if (disTime > 0) {
                    this.EndTime.string = this.time_format.replace('%d', Utils.convertToHHMMSS(disTime));
                } else {
                    this.EndTime.string = '活动已结束';
                    this.EndTime.unschedule(this.cell);
                }
            }, 1);
        } else {
            this.EndTime.string = '活动已结束';
        }
    }

    updateActive() {
        let todayActivation = GM.player.sevenDaysSystem.schedule;
        this.LivenessNum.string = todayActivation + '';
        let lastNum = 0
        Object.values(excel.SevenDaysReward_Active).forEach((item, index) => {
            let temp = this.ActiveItems.getChildByPath(`Box${item.ID}`);
            let progress = temp.getChildByPath('ProgressBar').getComponent(ProgressBar);
            let img = temp.getChildByPath('box');
            let num = temp.getChildByPath('num').getComponent(Label);
            let check = temp.getChildByPath('red');
            let get = temp.getChildByPath('get');
            let open = temp.getChildByPath('open');
            let good = temp.getChildByPath('Goods');
            let boxAni = temp.getChildByPath('Effect_Glow')

            num.string = item.ActiveNum.toString();
            progress.progress = (todayActivation - lastNum) / (item.ActiveNum - lastNum);
            progress.node.getChildByPath('dian/check').active = progress.progress >= 1;
            lastNum = item.ActiveNum;

            if (item.ID == 7) {
                good.getComponent(Goods).init(item.reward[0][0], { num: item.reward[0][1], showGeted: GM.player.sevenDaysSystem.acquire == 7 });
            }

            img.off(Button.EventType.CLICK);
            img.on(Button.EventType.CLICK, () => {
                const pos = img.getWorldPosition();
                const size = img.getComponent(UITransform).contentSize;
                const scale = img.scale;

                GM.UIMgr.Open(UIEnum.UIGoodsList, { pos, size, info: item, scale: scale } as any);
            }, this);

            open.off(Button.EventType.CLICK);
            open.on(Button.EventType.CLICK, () => {
                const pos = img.getWorldPosition();
                const size = img.getComponent(UITransform).contentSize;
                const scale = img.scale;

                GM.UIMgr.Open(UIEnum.UIGoodsList, { pos, size, info: item, scale: scale } as any);
            }, this);

            get.active = false;
            boxAni.active = false;
            check.active = false;
            open.active = false;
            img.active = false;

            if (todayActivation >= item.ActiveNum) {//可领取或已领取
                if (GM.player.sevenDaysSystem.acquire >= item.ID) {//已领取
                    open.active = true;
                } else {//可领取
                    img.active = true;
                    check.active = true;
                    get.active = true;
                    boxAni.active = true;
                    get.off(Button.EventType.CLICK);
                    get.on(Button.EventType.CLICK, () => {
                        GM.Network.SendMsg(13301, { uid: 13301 }, (proto, data) => {
                            if (data.code == 0) {
                                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                            }
                        }, this);
                    }, this);
                }
            } else {//不可领取状态
                if (item.ID != 7) {
                    img.active = true;
                }
            }
        })
    }

    updateTask() {
        let task: excel.ISevenDaysReward_TaskRow[] = Object.values(excel.SevenDaysReward_Task).filter(item => item.days == this.NowSeclectDay);
        this.TaskContent.children.forEach(item => item.active = false);
        task.forEach((item, index) => {
            let temp = this.TaskContent.children[index];
            if (!temp) {
                temp = instantiate(this.TaskContent.children[0]);
                temp.parent = this.TaskContent;
            }
            temp.active = true;

            let num = temp.getChildByPath('reward/num').getComponent(Label);
            let title = temp.getChildByPath('tltie').getComponent(Label);
            let progressBar = temp.getChildByPath('ProgressBar').getComponent(ProgressBar);
            let progress = temp.getChildByPath('ProgressBar/Progress').getComponent(Label);
            let go = temp.getChildByPath('btn_go');
            let get = temp.getChildByPath('btn_Receive');
            let geted = temp.getChildByPath('own');

            num.string = item.reward + '';
            title.string = item.text.replace('%d', item.request + '');
            let data = GM.player.sevenDaysSystem.content.Get(item.ID);
            let value = data?.taskSc || 0;
            if (item.categories == 15) {
                if (value) {
                    value = excel.Scene_Scene[value].scene_order;
                }
                let all: number = excel.Scene_Scene[item.request].scene_order;
                progressBar.progress = value / all;
                progress.string = `${value}/${all}`;
            } else {
                progressBar.progress = value / item.request;
                progress.string = `${value}/${item.request}`;
            }

            go.active = false;
            get.active = false;
            geted.active = false;

            if (data.result == 0 || data.result == -1) {
                if ((data?.taskSc || 0) >= item.request) {
                    get.active = true;
                    get.off(Button.EventType.CLICK);
                    get.on(Button.EventType.CLICK, () => {
                        GM.Network.SendMsg(13300, { id: item.ID }, (proto, data) => {
                            if (data.code == 0) {
                                //GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                            }
                        }, this);
                    }, this);
                } else {
                    go.active = true;
                    go.off(Button.EventType.CLICK);
                    go.on(Button.EventType.CLICK, () => {
                        this.goTo(item);
                    }, this);
                }
            } else {
                geted.active = true;
            }
        })
    }

    changeDay(dir: number) {
        this.NowSeclectDay += dir;
        const scrollView = this.DayContent.parent.parent.getComponent(ScrollView)
        const dayItemWidth = this.DayContent.children[0].getComponent(UITransform).width; // 获取每个 DayItem 的宽度
        // const content = scrollView.content
        // const targetPosX = this.DayContent.position.x - (dayItemWidth * 1.5) * dir
        // scrollView.scrollTo(
        //     new Vec2(targetPosX, content.position.y), // 目标位置
        //     0.3, // 滚动时间
        //     false // 是否启用弹性动画
        // );
        this.DayContent.children.forEach((item, index) => {
            let selcet = item.getChildByPath('check');
            let lock = item.getChildByPath('bg/layout/lock');
            selcet.active = (index + 1) == this.NowSeclectDay;
            lock.active = (index + 1) > GM.player.sevenDaysSystem.nowDay;
        })
        Tween.stopAllByTarget(this.DayContent); // 停止所有正在运行的缓动
        if (dir > 0) {
            if (this.DayContent.children[this.NowSeclectDay - 1].getWorldPosition().x > this.RightX) {
                tween(this.DayContent) // 创建一个缓动
                    .by(0.2, { position: new Vec3(-(dayItemWidth * 1.5) * dir, this.DayContent.position.y, this.DayContent.position.z) }) // 移动 DayContent 到新的位置
                    .start()
            }
        } else {
            if (this.DayContent.children[this.NowSeclectDay - 1].getWorldPosition().x < this.LeftX) {
                tween(this.DayContent) // 创建一个缓动
                    .by(0.2, { position: new Vec3((dayItemWidth * 1.5), this.DayContent.position.y, this.DayContent.position.z) }) // 移动 DayContent 到新的位置
                    .start()
            }
        }


        // this.DayContent.parent.parent.getComponent(ScrollView).scrollToRight(0.3, false)
        this.updateActive();
        this.updateTask();
        this.updateLeftRed();
        this.updateRightRed();
        this.changeClickBtn()
    }

    changeClickBtn() {
        this.leftBtn.active = this.NowSeclectDay != 1
        this.rightBtn.active = this.NowSeclectDay != this.DayContent.children.length && this.NowSeclectDay < GM.player.sevenDaysSystem.nowDay
    }

    updateDay() {
        this.DayContent.children.forEach((item, index) => {
            let selcet = item.getChildByPath('check');
            let lock = item.getChildByPath('bg/layout/lock');
            selcet.active = (index + 1) == this.NowSeclectDay;
            lock.active = (index + 1) > GM.player.sevenDaysSystem.nowDay;

            item.off(Button.EventType.CLICK);
            item.on(Button.EventType.CLICK, () => {
                if (this.NowSeclectDay == index + 1) return;
                if ((index + 1) > GM.player.sevenDaysSystem.nowDay) return;
                this.NowSeclectDay = index + 1;
                this.DayContent.children.forEach(item => item.getChildByPath('check').active = false);
                selcet.active = true;
                this.updateTask();
                this.changeClickBtn()
            }, this);
        })
    }

    updateLeftRed() {
        let show = false;
        this.DayContent.children.forEach((item, index) => {
            let pos = item.getWorldPosition();
            if (pos.x < this.LeftX) {//当前节点已经在view视图范围外且是在左边
                if (this.checkRed(index + 1)) show = true;
            }
        })
        this.LeftRed.active = show;
    }

    updateRightRed() {
        let show = false;
        this.DayContent.children.forEach((item, index) => {
            let pos = item.getWorldPosition();
            if (pos.x > this.RightX) {//当前节点已经在view视图范围外且是在右边
                if (this.checkRed(index + 1)) show = true;
            }
        })
        this.RightRed.active = show;
    }

    goTo(cfg: excel.ISevenDaysReward_TaskRow) {
        if (cfg.GuideType == 112) {
            GM.Network.SendMsg(11740, {
                function: 0,
                op: 0
            }, (proto, data: any) => {
                if (data.code == 0) {
                    GM.UIMgr.Close(this.node);
                    GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(4);
                    GM.UIMgr.Open(UIEnum.UIAbyssChallenge, {
                        chasmChallengeData: { times: data.abyss.times, rank: data.abyss.nowLv - 1, buyTimes: data.abyss.buyTimes },
                        refresh: () => {
                        }
                    } as UIAbyssChallengeUIArg);
                } else {
                    Utils.ShowTip("未开启")
                }
            }, this)
            return;
        }
        GM.UIMgr.Close(this.node);
        let id = cfg.GuideType
        switch (id) {
            case 101:
                break;
            case 102:
                GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(1);
                break;
            case 103:
                GM.UIMgr.Open(UIEnum.UISpearMain);
                break;
            case 104:
                GM.EventMgr.Emit("CoreChangePage", { Index: 0 });
                GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(3);
                break;
            case 105:
                GM.UIMgr.Open(UIEnum.UIEquipmentForge);
                break;
            case 106:
                GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(0);
                break;
            case 107:
                let level1: number = GM.player.checkPoint.nowLv;
                let level2: number = cfg.request;
                if (cfg.categories != 15) {
                    level2 = level1;
                } else {
                    if (level1 < level2) {
                        Utils.ShowTip('关卡暂未解锁');
                        break;
                    }
                }
                GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(2);
                GM.UIMgr.FindByClass(UIMain).getComponent(UIMain).ChangeLevelToElite(level2, true);
                break;
            case 108:
                GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(5);
                GM.UIMgr.Open(UIEnum.UIGuildDonate);
                break;
            case 109:
                GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(5);
                GM.UIMgr.Open(UIEnum.UIGuildShop);
                break;
            case 110:
                // let data: ShowTabData = {
                //     titleNames: ['招募', '跨服', '私聊', '军团', '组队'],
                //     tabNames: ['招募', '跨服', '私聊', '军团', '组队'],
                //     views: [UIEnum.UIChatParticulars],
                //     defaultSelectTabIndex: 3,
                //     otherData: null
                // };
                // GM.UIMgr.Open(UIEnum.UIShowTab, data as any);
                let strArr = ['招募', '配置求助', '跨服', '私聊', '仙盟', '赛季', '联盟']
                let guildLock = GM.player.guildSystem.guildBaseInfo.guildId ? true : false
                if (!guildLock) {
                    Utils.ShowTip('请先加入仙盟');
                    break
                }
                let lock = [false, false, true, true, guildLock, false, false]
                let newData: UIShowTabChatData = {
                    index: 4,//索引，从0开始
                    titleNames: strArr,
                    isLock: lock,//是否锁定ta
                    otherData: null,
                }
                // GM.UIMgr.Open(UIEnum.UIShowTab, data as any);
                GM.UIMgr.Open(UIEnum.UIShowTabChat, newData as any);
                break;
            case 111:
                GM.UIMgr.Open(UIEnum.UISavedEnergy);
                break;
            case 112:
                // GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(4);
                // GM.Network.SendMsg(11740, {
                //     function: 0,
                //     op: 0
                // }, (proto, data: any) => {
                //     if (data.code == 0) {
                //         GM.UIMgr.Open(UIEnum.UIAbyssChallenge, {
                //             chasmChallengeData: { times: data.abyss.times, rank: data.abyss.nowLv - 1, buyTimes: data.abyss.buyTimes },
                //             refresh: () => {
                //             }
                //         } as UIAbyssChallengeUIArg);
                //     }
                // }, this)
                break;
            case 113:
                // GM.UIMgr.Close(this.node);
                // GM.UIMgr.Open(UIEnum.UIWall);
                break;
            case 114:
                // GM.UIMgr.Close(this.node);
                // GM.UIMgr.Open(UIEnum.UIWall);
                let level: number = GM.player.checkPoint.nowLv;
                if (level != excel.Constant_constant[102].Value1) {
                    GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(2);
                    GM.UIMgr.FindByClass(UIMain).getComponent(UIMain).ChangeLevelToElite(GM.player.checkPoint.nowLv - 1 + 10000);
                } else {
                    Utils.ShowTip('请先解锁精英关卡');
                }
                break;
        }
    }

    checkRed(id: number) {
        if (GM.player.sevenDaysSystem.nowDay < id) return false;
        let task: excel.ISevenDaysReward_TaskRow[] = Object.values(excel.SevenDaysReward_Task).filter(item => item.days == id);
        let have = false;
        for (let i = 0; i < task.length; i++) {
            let config = task[i];
            let data = GM.player.sevenDaysSystem.content.Get(config.ID);
            let value = data?.taskSc || 0;

            if (value >= config.request && data.result == 0) {
                have = true;
                break;
            }
        }
        return have;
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