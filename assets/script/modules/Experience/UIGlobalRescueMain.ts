import { _decorator, Button, Component, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Countdown from '../../../GM/Utils/Countdown';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { SoldierSetting } from '../../../plugin/Fighting/FightConfig';
import { LevelType } from '../../../plugin/FightUtils';
import FightHelper from '../Fight/FightHelper';
import { UIRankUIArg } from '../Rank/UIRank';
import { UIBuyTimesUIArg } from './UIBuyTimes';
import { UIRoleInviteGlobal } from './UIRoleInviteGlobal';
const { ccclass, property } = _decorator;

@ccclass('UIGlobalRescueMain')
export class UIGlobalRescueMain extends Component {
    private closeBtn: Node;
    private leftBtn: Node;
    private rightBtn: Node;
    private titleLable: Label;
    private efectTip1: Label;
    private efectTip2: Label;
    private efectIcon1: Node;
    private efectIcon2: Node;
    private effectTitle: Label;
    private userName: Label;
    private userServer: Label;
    private fanganBtn: Node;
    private chengjiuBtn: Node;
    private paihangBtn: Node;
    private menpiaoBtn: Node;
    private startBtn: Node;
    private time: Node;
    private roleInvite: Node;

    private lockNode: Node;
    private lockLabel: Label;

    private costTicketIcon: Sprite;
    private costTicketNum: Label;
    private costPowerIcon: Sprite;
    private costPowerNum: Label;

    private costTicket: Node;


    public static guidePage: Map<string, boolean> = new Map();
    private StartLabel: Node;//开始游戏文字提示
    private InviteLabel: Node;
    private InviteTip: Node;//被开始提示


    private curId: number;
    private sceneList: excel.IScene_SceneRow[] = [];

    initNode(): void {
        this.initSceneData();
        this.closeBtn = this.node.getChildByPath("BtnGroup/btn_tuichu");
        this.leftBtn = this.node.getChildByPath("Content/switchBtn/leftBtn");
        this.rightBtn = this.node.getChildByPath("Content/switchBtn/rightBtn");
        this.titleLable = this.node.getChildByPath("image/Titlebg/Label").getComponent(Label);
        this.efectTip1 = this.node.getChildByPath("Content/EffectLIST/EfectTip/bg/Label").getComponent(Label);
        this.efectTip2 = this.node.getChildByPath("Content/EffectLIST/EfectTip-001/bg/Label").getComponent(Label);
        this.efectIcon1 = this.node.getChildByPath("Content/EffectLIST/EfectTip/iconbg/icon");
        this.efectIcon2 = this.node.getChildByPath("Content/EffectLIST/EfectTip-001/iconbg/icon");
        this.effectTitle = this.node.getChildByPath("Content/TitleBG/name").getComponent(Label);
        this.userName = this.node.getChildByPath("Content/RoleShow/Playerinfo/info/name").getComponent(Label);
        this.userServer = this.node.getChildByPath("Content/RoleShow/Playerinfo/info/server").getComponent(Label);
        this.fanganBtn = this.node.getChildByPath('fuclist/Btn_fangan');
        this.chengjiuBtn = this.node.getChildByPath('fuclist/Btn_chengjiu');
        this.paihangBtn = this.node.getChildByPath('fuclist/Btn_paihang');
        this.menpiaoBtn = this.node.getChildByPath('fuclist/Btn_menpiao');
        this.startBtn = this.node.getChildByPath('Content/Btn_star');
        this.time = this.node.getChildByPath('fuclist/Btn_menpiao/time');
        this.roleInvite = this.node.getChildByPath('Content/RoleShow');
        this.lockNode = this.node.getChildByPath('Content/lockcondition');
        this.lockLabel = this.node.getChildByPath('Content/lockcondition/Label').getComponent(Label);
        this.StartLabel = this.startBtn.getChildByName("Label");
        this.InviteLabel = this.startBtn.getChildByName("InviteLabel");;
        this.InviteTip = this.startBtn.getChildByPath("CostLabel1/inviteTip");
        this.roleInvite.getComponent(UIRoleInviteGlobal).Init(this, this.node.getComponent(UIComponent).arg);
        this.roleInvite.active = true;
        // this.roleInvite.getComponent(UIRoleInvite).Init(this.);

        this.costTicketIcon = this.node.getChildByPath("Content/Btn_star/CostLabel1/Cost").getComponent(Sprite);
        this.costTicketNum = this.node.getChildByPath("Content/Btn_star/CostLabel1/num").getComponent(Label);
        this.costPowerIcon = this.node.getChildByPath("Content/Btn_star/CostLabel2/Cost").getComponent(Sprite);
        this.costPowerNum = this.node.getChildByPath("Content/Btn_star/CostLabel2/num").getComponent(Label);
    }

    initSceneData() {
        Object.values(excel.Scene_Scene).forEach(row => {
            if (row.Scene_type == LevelType.Global) {
                this.sceneList.push(row);
            }
        })
        this.curId = this.node.getComponent(UIComponent).arg?.stageId || this.sceneList[0].Scene_id;
    }
    protected onLoad(): void {
        this.initNode();
    }

    // 获取当前已解锁的最大关卡id
    private getMaxUnlockedSceneId(): number {
        let maxUnlocked = 0;
        for (const scene of this.sceneList) {
            const sceneData = excel.Scene_Scene[scene.Scene_id];
            const onlockScene = excel.Scene_Scene[sceneData.onlock];
            if (!onlockScene) continue;

            const ordinaryProgress = GM.player.checkPoint.ordinary[onlockScene.Scene_id]?.progress || 0;
            const eliteProgress = GM.player.checkPoint.elite[onlockScene.Scene_id]?.progress || 0;

            if (ordinaryProgress > 0 || eliteProgress > 0) {
                maxUnlocked = Math.max(maxUnlocked, scene.Scene_id);
            }
        }
        return maxUnlocked;
    }



    start() {
        this.initScenePageInfo(this.curId);
        this.initClick();
        // this.userName.string = GM.player.playerInfo.name;
        // this.userServer.string = "";
        this.initTicket();
    }
    initClick() {
        this.closeBtn.on(Button.EventType.CLICK, () => {
            this.SwitchLevel(() => {
                GM.UIMgr.Close(this.node);
            });
        });

        this.leftBtn.on(Button.EventType.CLICK, () => {
            if (this.curId > this.sceneList[0].Scene_id) {
                this.SwitchLevel(() => {
                    this.curId--;
                    this.initScenePageInfo(this.curId);
                });
            }
        });

        this.rightBtn.on(Button.EventType.CLICK, () => {
            const maxUnlockedId = this.getMaxUnlockedSceneId();
            // 允许切换到已解锁关卡的后两关（但不能超过总关卡数）
            const allowedMaxId = Math.min(maxUnlockedId + 2, this.sceneList[this.sceneList.length - 1].Scene_id);

            if (this.curId < allowedMaxId) {
                this.SwitchLevel(() => {
                    this.curId++;
                    this.initScenePageInfo(this.curId);
                });

            }
        });


        this.chengjiuBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIGlobalAch);
        });

        this.paihangBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIRank, { index: 3, name: "位面探索" } as UIRankUIArg);
        });



        this.startBtn.on(Button.EventType.CLICK, () => {
            let sceneData = excel.Scene_Scene[this.curId];
            if (!GM.player.bagMap[1007]) {
                Utils.ShowTip('入场卷不足');
                return;
            }
            if (GM.player.bagMap[1007].itemNum < sceneData.cost[0][1]) {
                Utils.ShowTip('入场卷不足');
                return;
            }
            GM.Network.SendMsg(13704, {
                stageId: this.curId,
                teamId: UIRoleInviteGlobal._instance.teamUid ? UIRoleInviteGlobal._instance.teamUid : 0
            }, (proto, data: any) => {
                if (data.code == 0) {
                    const level = excel.Scene_Scene[this.curId];
                    let levelData = GM.player.checkPoint.ordinary.Get(level.Scene_id);
                    const fightCount = levelData.count || 0;
                    if (!UIRoleInviteGlobal._instance.teamFlag) {
                        const isElite = level.Scene_type == 2;
                        FightHelper.Instance.buildFight({
                            levelId: this.curId,
                            fightCount,
                            seed: Math.floor(Math.random() * 100000),
                            isTest: false,
                            soliderSetting: isElite ? SoldierSetting.HasStartSoldier : SoldierSetting.Normal,
                        });
                    } else {
                        UIRoleInviteGlobal._instance.SendFriend();
                        UIRoleInviteGlobal._instance.Reset();
                        GM.Network.SendMsg(11723, { objuid: UIRoleInviteGlobal._instance.teamUid, stageId: this.curId }, (proto: number, data: any) => {
                            if (data.code == 0) {
                                UIRoleInviteGlobal._instance.levelId = this.curId;
                                FightHelper.Instance.buildFight({
                                    levelId: this.curId,
                                    fightCount,
                                    seed: Math.floor(Math.random() * 100000),
                                    isTest: false,
                                    soliderSetting: SoldierSetting.HasStartSoldier,
                                    onlineParams: {
                                        ownerId: GM.player.playerInfo.uid,
                                        fightServer: GM.DataMgr.ServerListMgr.getFightHost(),
                                        ip: data.ip,
                                        roomId: data.roomid
                                    },
                                });
                            }
                        }, this)
                    }

                } else if (data.code == 3) {
                    Utils.ShowTip('体力不足');
                }
            }, this)

            // let player1: PlayerInfo = {
            //     info: GM.player.playerInfo,
            //     skill: null
            // }
            // const randomBit: 0 | 1 = Math.random() < 0.5 ? 0 : 1;
            // GM.Network.SendMsg(13700, {
            //     stageId: 2000001,         // 关卡id
            //     lv: 10,              // 局内等级
            //     killMonsterNum: 10,   // 击杀怪物数量
            //     bossId: 1003000,         // bossId
            //     isVictory: randomBit,        // 是否胜利
            // }, (proto, data: any) => {
            //     if (data.code == 0) {
            //         GM.UIMgr.Open(UIEnum.UIFightResult, { deadSoldiers: SolidierMgr.Instance.deadSoliers, progress: randomBit, result: randomBit, reward: data.player.reward, players: [player1], stageId: 2000001, totalDamage: Fighting.Instance.getTotalDamage() } as any);
            //     }
            // }, this)
        });

    }

    initTicket() {
        let menpiaoAni = this.node.getChildByPath('fuclist/Btn_menpiao/Effect_Glow')
        this.menpiaoBtn.off(Button.EventType.CLICK);
        let ticketInfo = GM.player.rescueSystem.ticket;
        if (ticketInfo.todayNum >= 3) {
            this.menpiaoBtn.active = false;
            return;
        }

        let nowTime = GM.Network.GetServerTime();
        let towHour = 2 * 60 * 60 * ticketInfo.todayNum;

        let gap = nowTime - ticketInfo.ticketTime;
        if (gap >= towHour) {
            this.time.getComponent(Label).string = "免费";
            menpiaoAni.active = true;
            this.menpiaoBtn.on(Button.EventType.CLICK, () => {
                GM.Network.SendMsg(13701, {
                    uid: 1
                }, (proto, data: any) => {
                    if (data.code == 0) {
                        GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                        this.initTicket();
                    }
                }, this)
            });
        } else {
            menpiaoAni.active = false;
            gap = towHour - gap;
            this.startCountdown(gap);
            this.time.getComponent(Countdown).SetData(gap, null, (s) => {
                return this.convertToHHMMSS(s);
            });
            this.time.getComponent(Countdown).Begin();
            this.menpiaoBtn.on(Button.EventType.CLICK, () => {
                Utils.ShowTip("正在冷却时间中");
            });
        }
    }


    startCountdown(duration: number) {
        let timer = duration; // 剩余时间（秒）
        const intervalId = setInterval(() => {
            if (--timer < 0) {
                clearInterval(intervalId); // 清除定时器
                this.initTicket();
            }
        }, 1000); // 每秒更新一次
    }

    initScenePageInfo(stageId: number) {
        let sceneData = excel.Scene_Scene[stageId ?? this.curId];
        if (!sceneData) {
            return;
        }

        if (
            (!GM.player.checkPoint.elite[sceneData.onlock] || GM.player.checkPoint.elite[sceneData.onlock].progress <= 0) &&
            (!GM.player.checkPoint.ordinary[sceneData.onlock] || GM.player.checkPoint.ordinary[sceneData.onlock].progress <= 0)
        ) {
            this.startBtn.active = false;
            this.lockNode.active = true;
        } else {
            this.startBtn.active = true;
            this.lockNode.active = false;
        }
        let lockData = excel.Scene_Scene[sceneData.onlock];
        this.lockLabel.string = "通关精英" + lockData.scene_order + "." + lockData.Scene_name + "解锁";


        const maxUnlockedId = this.getMaxUnlockedSceneId();
        const allowedMaxId = Math.min(maxUnlockedId + 2, this.sceneList[this.sceneList.length - 1].Scene_id);

        this.leftBtn.active = sceneData.Scene_id != this.sceneList[0].Scene_id;
        this.rightBtn.active = this.curId < allowedMaxId;
        this.node.getChildByPath('Content/switchBtn/rightAni').active = this.curId < allowedMaxId;
        this.titleLable.string = sceneData.Scene_name;
        let effectInfo = excel.GlobalRescue_GlobalRescueEffect[GM.player.rescueSystem.environment[sceneData.scene_order]];
        this.efectTip1.string = effectInfo.desc1;
        this.efectTip2.string = effectInfo.desc2;
        this.effectTitle.string = effectInfo.name;

        Utils.setSpriteFrame(this.efectIcon1.getComponent(Sprite), "UI/GlobalIcon/" + effectInfo.res);
        Utils.setSpriteFrame(this.efectIcon2.getComponent(Sprite), "UI/GlobalIcon/" + effectInfo.res);

        // 按钮消耗读表
        this.costTicketNum.string = sceneData.cost[0][1].toString();
        this.costPowerNum.string = sceneData.cost[1][1].toString();
        Utils.setSpriteFrame(this.costTicketIcon, excel.Item_item[sceneData.cost[0][0]].Icon, SpriteType.icon);
        Utils.setSpriteFrame(this.costPowerIcon, excel.Item_item[sceneData.cost[1][0]].Icon, SpriteType.icon);

    }

    //获取时分秒剩余时间  传入剩余时间 秒-s
    convertToHHMMSS(seconds: number, type: number = 0) {
        const days = Math.floor(seconds / 3600 / 24);
        const hours = Math.floor(seconds / 3600) - days * 24;
        const hoursTwo = Math.floor(seconds / 3600);
        const remainingSeconds = seconds - hoursTwo * 3600;
        const minutes = Math.floor(remainingSeconds / 60);
        const remainingSeconds2 = Math.floor(remainingSeconds - minutes * 60) //remainingSeconds % 60;
        if (type > 0) return `${minutes.toString().padStart(2, '0')}:${remainingSeconds2.toString().padStart(2, '0')}`;
        if (days <= 0) return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds2.toString().padStart(2, '0')}`;//0天不显示天
        return `${days.toString()}天${hours.toString()}时`;
    }


    //获取当前关卡
    public get NowLevel(): number {
        return this.curId;
    }





    //被组队状态
    public setInviteState(flag: boolean): void {
        if (flag) {
            //正在被组队
            this.startBtn.getComponent(Button).interactable = false;
            this.startBtn.getComponent(Sprite).grayscale = true;
            this.StartLabel.active = false;
            this.InviteLabel.active = true;
            this.startBtn.getChildByPath('inviteTip').active = true;
            this.startBtn.getChildByPath('CostLabel1').active = false;
            return;
        }
        //退出被组队状态
        this.startBtn.getComponent(Button).interactable = true;
        this.startBtn.getComponent(Sprite).grayscale = false;
        this.StartLabel.active = true;
        this.InviteLabel.active = false;
        this.startBtn.getChildByPath('inviteTip').active = false;
        this.startBtn.getChildByPath('CostLabel1').active = true;
    }


    update(deltaTime: number) {

    }


    //组队切换关卡
    SwitchLevel(callBack: () => void): void {
        let inviteFlag: number = GM.player.fightGroup.fightState;
        let desicion: boolean[] = [false];
        if (inviteFlag) {
            //在战斗状态
            let messageId: number = 0;
            let op: number = 0;
            if (this.startBtn.getComponent(Sprite).grayscale == true) {
                //被组队
                messageId = 210004;
                op = 8;

            } else {
                messageId = 210003;
                op = 6;

            }
            GM.UIMgr.Open(UIEnum.UIBuyTimes, {
                title: "退出组队",
                messageId: messageId,
                decision: desicion,
                callBack: () => {
                    if (desicion[0]) {
                        //同意
                        if (op == 8) {
                            //主动退出
                            this.roleInvite.getComponent(UIRoleInviteGlobal).QuitCallback();
                            callBack.bind(this)()
                        }
                        if (op == 6) {
                            //踢出
                            this.roleInvite.getComponent(UIRoleInviteGlobal).KickCallback();
                            callBack.bind(this)()
                        }
                    }

                }
            } as UIBuyTimesUIArg)
            return;
        }
        callBack.bind(this)();
    }
}


