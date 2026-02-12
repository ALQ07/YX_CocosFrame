import { _decorator, Button, Component, instantiate, Label, Node, ProgressBar } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { UIShowTabChatData } from '../Chat/UIShowTabChat';
import { Goods } from '../Common/Item/Goods';
import { UIHome } from '../Home/UIHome';
import { UIMain } from '../Home/UIMain';
const { ccclass, property } = _decorator;

@ccclass('UIGuildTask')
export class UIGuildTask extends Component {
    private CloseBtn: Node;
    private StageLv: Label;
    private List: Node;
    private Content: Node;
    private selfGetNum: number = 0;

    onLoad() {
        this.CloseBtn = this.node.getChildByPath('bg/Pannel/Close');
        this.StageLv = this.node.getChildByPath('title/Stage/lv').getComponent(Label);
        this.List = this.node.getChildByPath('title/Layout');
        this.Content = this.node.getChildByPath('ScrollView/view/content');

        this.CloseBtn.on(Button.EventType.CLICK, this.close, this);

        GM.EventMgr.Listen([11216, 11229], () => {
            this.updateUI();
        }, this);
    }


    private close() {
        GM.UIMgr.Close(this.node);
    }

    start() {
        this.updateUI();
    }

    private updateUI() {
        this.updateTask();
        this.updateTop();
    }

    private updateTop() {
        let lastNum = 0;
        let guildSys = GM.player.guildSystem;
        let todayInfo = guildSys.guildPlayerSelfInfo.guildPlayerInfo.myGuildBaseInfo;
        const activeItems = Object.values(excel.Alliance_AllianceActive);

        this.StageLv.string = this.selfGetNum.toString();

        // 获取全局进度条（移到循环外部）
        const progressBar = this.node.getChildByPath('title/ProgressBar').getComponent(ProgressBar);
        // 计算总进度
        const maxLevel = activeItems[activeItems.length - 1]?.lv || 1;
        progressBar.progress = Math.min(this.selfGetNum / maxLevel, 1);

        activeItems.forEach((item, index) => {
            let temp = this.List.getChildByPath(`num${item.ID}`);
            let img = temp.getChildByPath('box');
            // let num = temp.getChildByPath('num').getComponent(Label);
            //let check = temp.getChildByPath('check');
            let get = temp.getChildByPath('box/canbox');
            let open = temp.getChildByPath('open');
            let reward = temp.getChildByPath('reward');
            let layout = temp.getChildByPath('reward/Layout');
            let boxAni = temp.getChildByPath('box/canbox/Box_Glow');  //宝箱达成目标的动画

            // num.string = item.lv.toString()

            lastNum = item.lv;
            img.active = true;

            img.off(Button.EventType.CLICK);
            img.on(Button.EventType.CLICK, () => {
                reward.active = true;
            }, this);
            reward.off(Button.EventType.CLICK);
            reward.on(Button.EventType.CLICK, () => {
                reward.active = false;
                reward.setSiblingIndex(0);
            }, this);
            layout.children.forEach(item => item.active = false);
            for (let i = 0; i < item.ActiveRward.length; i++) {
                let goods = layout.children[i];
                if (!goods) {
                    goods = instantiate(layout.children[0]);
                    goods.parent = layout;
                }
                goods.active = true;

                goods.getComponent(Goods).init(item.ActiveRward[i], { num: item.ActiveRwardNum[i] });
            }

            get.active = false;
            //check.active = false;
            open.active = false;
            //img.active = false;

            if (this.selfGetNum >= item.lv) {//可领取或已领取
                if (todayInfo.activeRV >= item.ID) {//已领取
                    img.active = false;
                    open.active = true;
                    boxAni.active = false
                } else {//可领取
                    //check.active = true;
                    get.active = true;
                    boxAni.active = true;
                    get.off(Button.EventType.CLICK);
                    get.on(Button.EventType.CLICK, () => {
                        GM.Network.SendMsg(11216, { RewardType: 1, value: item.ID }, (proto: number, data: any) => {
                            if (data.code == 0) {
                                this.openRewards(data);
                                this.updateUI();
                            }
                        }, this)
                    }, this);
                }
            } else {//不可领取状态
                img.active = true;
                boxAni.active = false
            }
        })
    }

    private updateTask() {
        this.selfGetNum = 0;
        let guildSys = GM.player.guildSystem;
        let taskInfo = guildSys.guildPlayerSelfInfo.guildTask;
        let taskArray = Object.values(excel.Alliance_AllianceTask).filter(item => item.is_regular == 1);
        taskArray.sort((a, b) => {
            let aState = (taskInfo.guileReceiveMap[a.ID]?.value || 0)
            let bState = (taskInfo.guileReceiveMap[b.ID]?.value || 0)
            aState = aState == 0 ? 1 : (aState == 1 ? 2 : 0);
            bState = bState == 0 ? 1 : (bState == 1 ? 2 : 0);
            if (aState == bState) {
                return a.TaskType - b.TaskType;
            } else {
                return bState - aState;
            }
        });
        for (let i = 0; i < taskArray.length; i++) {
            let config = taskArray[i];
            let task_rewards = config.TaskRward;
            let temp = this.Content.children[i];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }

            let progress = 0;
            let state = 0;
            progress = taskInfo.guildTaskMap[config.TaskType]?.value || 0;
            state = taskInfo.guileReceiveMap[config.ID]?.value || 0;

            let title = temp.getChildByPath('title/txt').getComponent(Label);
            let rewards = temp.getChildByPath('rewards');
            let have = temp.getChildByPath('have');
            let no = temp.getChildByPath('no');
            let AD = temp.getChildByPath('AD')
            let progressBar = have.getChildByPath('ProgressBar').getComponent(ProgressBar);
            let ProgressValue = have.getChildByPath('ProgressBar/ProgressValue').getComponent(Label);
            let go = have.getChildByPath('btn_Jump');
            let get = have.getChildByPath('btn_get');

            title.string = config.desc.replace('%d', `${config.lv}`);
            rewards.children.forEach(item => item.active = false);
            for (let k = 0; k < task_rewards.length; k++) {
                let good = rewards.children[k];
                if (!good) {
                    good = instantiate(rewards.children[0]);
                    good.parent = rewards;
                }
                good.active = true;

                good.getComponent(Goods).init(task_rewards[k][0], { num: task_rewards[k][1] });
            }

            if (state == 2) {//已领取
                have.active = false;
                no.active = true;
                AD.active = false;
                this.selfGetNum++;
            } else if (state == 1) {//完成未领取
                have.active = true;
                no.active = false;
                this.selfGetNum;
                ProgressValue.node.active = false;
                progressBar.node.active = false;

                go.active = false;
                get.active = true;
                AD.active = false;

                get.off(Button.EventType.CLICK);
                get.on(Button.EventType.CLICK, () => {
                    GM.Network.SendMsg(11216, { RewardType: 2, value: config.ID }, (proto: number, data: any) => {
                        if (data.code == 0) {
                            this.openRewards(data);
                            this.updateUI();
                        }
                    }, this);
                }, this);
            } else {
                have.active = true;
                no.active = false;

                ProgressValue.node.active = true;
                progressBar.node.active = true;
                ProgressValue.string = `${progress}/${config.lv}`;
                progressBar.progress = progress / config.lv;

                go.active = true;
                get.active = false;
                AD.active = taskInfo.adSkipTimes > 0;

                go.off(Button.EventType.CLICK);
                go.on(Button.EventType.CLICK, () => {
                    this.goTo(config.GuideType);
                }, this);

                AD.off(Button.EventType.CLICK);
                AD.on(Button.EventType.CLICK, () => {
                    GM.Network.SendMsg(11229, { taskId: config.ID }, (proto: number, data: pb.SCResult) => {
                        if (data.code == 0) {
                            this.updateUI();
                        }
                    }, this)
                }, this);
            }
        }
    }

    private openRewards(data: any) {
        // const rewards: { [key: number]: number } = {};
        // for (let i = 0; i < data.lootInfoList.length; i++) {
        //     if (rewards[data.lootInfoList[i].itemId]) {
        //         rewards[data.lootInfoList[i].itemId] += data.lootInfoList[i].itemNum as number;
        //     } else {
        //         rewards[data.lootInfoList[i].itemId] = data.lootInfoList[i].itemNum as number;
        //     }
        // }
        GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
    }

    goTo(id: number) {
        this.close();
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
                // let cfg = Object.values(excel.SevenDaysReward_Task).find(cfg => cfg.GuideType == id);
                // if (GM.player.checkPoint.nowLv < cfg.request) {
                //     Utils.ShowTip('关卡暂未解锁');
                //     break;
                // }
                GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(2);
                GM.UIMgr.FindByClass(UIMain).getComponent(UIMain).ChangeLevelToElite(GM.player.checkPoint.nowLv, true);
                break;
            case 108:
                GM.UIMgr.Open(UIEnum.UIGuildDonate);
                break;
            case 109:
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
                let lock = [false, false, true, true, guildLock, false, false]
                if (!guildLock) {
                    Utils.ShowTip('请先加入仙盟');
                    break
                }
                let newData: UIShowTabChatData = {
                    index: 4,//索引，从0开始
                    titleNames: strArr,
                    isLock: lock,//是否锁定ta
                    otherData: null,
                }
                // GM.UIMgr.Open(UIEnum.UIShowTab, data as any);
                GM.UIMgr.Open(UIEnum.UIShowTabChat, newData as any);
                break;
            case 114:
                let level1: number = GM.player.checkPoint.nowLv;
                if (level1 != excel.Constant_constant[102].Value1) {
                    GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(2);
                    GM.UIMgr.FindByClass(UIMain).getComponent(UIMain).ChangeLevelToElite(GM.player.checkPoint.nowLv - 1 + 10000);
                } else {
                    Utils.ShowTip('请先解锁精英关卡');
                }
                break;
        }
    }
}