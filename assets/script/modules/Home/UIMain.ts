import { _decorator, Button, color, Component, Label, macro, math, Node, ProgressBar, Sprite, tween, Tween } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_CheckPointInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_CheckPointInfo';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import FightConfig from '../../../plugin/Fighting/FightConfig';
import { FightType } from '../../../plugin/FightUtils';
import { UIExGratiaUIArg } from '../Activity/ExGratia/UIExGratia';
import { ShowTabData } from '../Common/ShowTab/UIShowTab';
import { PlayerCultivateInfo } from '../Core/PlayerCultivateInfo';
import { UIBuyTimesUIArg } from '../Experience/UIBuyTimes';
import { UIRoleInvite } from './UIRoleInvite';
const { ccclass, property } = _decorator;
interface UIMianTaskUIarg extends UIArg {
    taskId: number,
    taskProgress: number
}
@ccclass('UIMain')
export class UIMain extends Component {
    @property(Label)
    private serverTime: Label;
    private newHandTaskBtn: Node;//新手任务临时
    private mainTaskFinger: Node;
    private startBtn: Node;//开始游戏按钮
    private dailyTask: Node;//每日任务临时
    private chatBtn: Node;
    private hangUpBtn: Node;
    private friendBtn: Node;
    private EmailBtn: Node;
    private Btn_Way: Node;

    private monthCardBtn: Node;
    //设置新手任务字符
    private newHandNameLabel: Label;
    //新手任务次数上限
    private newHandLimitLabel: Label;
    //新手任务完成次数
    private newHandCompleteLabel: Label;
    private taskRed: Node;

    private ActivityList: Node;
    private DirectionBtn: Node;
    private Btn_passReward: Node;
    private Btn_firstRecharge: Node;
    private Btn_limitPack: Node;
    private Btn_RedPacket: Node;
    private LimitPackTime: Label;
    private Btn_sevenDay: Node;
    private collectRewardBtn: Node;

    //---------------------倒计时变量
    private LimitPack_DisTime: number = 0; //礼包活动结束时间
    private HangUpOldTime: number = 0; //挂机巡逻上一个开始时间

    //----------------------关卡显示内容
    private TitleName: Label
    private Tips: Node;
    private BossTip: Node;
    private LevelTipBtn: Node;
    private Time: Label;
    private HPNum: Label;
    private AllHp: Node;
    private NormalBtn: Node;
    private EliteBtn: Node;
    private roleInvite: Node;
    private LevelListBtn: Node;
    private LevelImg: Sprite;
    private Lock: Node;
    private LeftBtn: Node;
    private RightBtn: Node;
    private Rewards: Node;
    private JumpBtn: Node;
    private ProgressBar: ProgressBar;
    private Items: Node;
    private StartLabel: Node;//开始游戏文字提示
    private InviteLabel: Node;
    private InviteTip: Node;//被开始提示
    private freeGuajiNum: Label;
    private haveRewardGuaji: Sprite;
    private NoneRewardGuaji: Sprite;
    private RewardsBg: Sprite;

    private NowLevelNum: number; //当前页面关卡ID可以是普通或者精英模式
    private Type = 1;    // 1:普通  2：精英
    private JumpLevelNum: number; //待领取奖励的关卡ID
    private time_format: string;
    private hp_format: string;
    private freeGuajiNum_format: string;
    //-----------------------

    protected onLoad(): void {
        this.initNode();
        this.initEvent();
        this.InitNewHandTask();
        //监听新手任务变化
        GM.EventMgr.Listen(['player.taskSystem.starterTask.value', 'player.taskSystem.starterTask.state'], (proto, data: any) => {      //监听过关
            this.InitNewHandTask();
        }, this);
        this.InitDailyTask();
        this.setMusic();
    }

    start() {
        //保存的关卡信息
        let level: number = Utils.getLocalData("curLevel");
        if (level) {
            this.NowLevelNum = level;
        }
        this.activityShow();
        this.updateMain();
    }

    update(deltaTime: number) {
        this.hangUpMaxTimeCheck();
        const now = Utils.getNow();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0'); // 月份从0开始，需要加1，并补零
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');

        this.serverTime.string = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    }

    private setMusic() {
        let progress = Utils.getLocalDataByUid('SoundEffectVolume', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('SoundEffectVolume', GM.player.playerInfo.uid.toString());
        let isOpen = Utils.getLocalDataByUid('SoundEffectToggle', GM.player.playerInfo.uid.toString()) == null ? true : Utils.getLocalDataByUid('SoundEffectToggle', GM.player.playerInfo.uid.toString());
        GM.AudioMgr.setEffectVolume(isOpen ? progress : 0);

        let bgmProgress = Utils.getLocalDataByUid('MusicVolume', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('MusicVolume', GM.player.playerInfo.uid.toString());
        let bgmIsOpen = Utils.getLocalDataByUid('MusicToggle', GM.player.playerInfo.uid.toString()) == null ? true : Utils.getLocalDataByUid('MusicToggle', GM.player.playerInfo.uid.toString());
        GM.AudioMgr.setBgmVolume(bgmIsOpen ? bgmProgress : 0);
    }

    initNode() {
        let utils = CocosUtils.getInstance();
        this.newHandTaskBtn = utils.getObj("bg/Btn_mainTask", this.node);
        this.mainTaskFinger = utils.getObj("reminder_animation", this.newHandTaskBtn);
        this.startBtn = utils.getObj("bg/Btn_star", this.node);
        //开始游戏的体力消耗
        this.startBtn.getChildByPath("CostLabel/num").getComponent(Label).string = excel.Constant_constant[29].Value1.toString();
        this.StartLabel = this.startBtn.getChildByName("Label");
        this.InviteLabel = this.startBtn.getChildByName("InviteLabel");;
        this.InviteTip = this.startBtn.getChildByPath("CostLabel/inviteTip");
        this.EmailBtn = utils.getObj("bg/normalList/view/content/Btn_mail", this.node);
        this.dailyTask = utils.getObj("bg/normalList/view/content/Btn_dailyTask", this.node);
        this.chatBtn = utils.getObj('chatBtn', this.node);
        this.hangUpBtn = utils.getObj('bg/Btn_guaji', this.node);
        this.friendBtn = utils.getObj("bg/normalList/view/content/Btn_friend", this.node);
        this.Btn_Way = utils.getObj("bg/normalList/view/content/Btn_Way", this.node);
        this.monthCardBtn = utils.getObj('bg/activityList/activityList/view/content/Btn_monthCard', this.node);
        //设置新手任务字符串
        this.newHandNameLabel = this.newHandTaskBtn.getChildByPath("textGroup/task").getComponent(Label);
        //次数上限
        this.newHandLimitLabel = this.newHandTaskBtn.getChildByPath("textGroup/jindu2").getComponent(Label);
        //完成次数
        this.newHandCompleteLabel = this.newHandTaskBtn.getChildByPath("textGroup/jindu1").getComponent(Label);
        //红点
        this.taskRed = this.newHandTaskBtn.getChildByPath("red");

        this.ActivityList = utils.getObj('bg/activityList/activityList', this.node);
        this.DirectionBtn = utils.getObj('bg/activityList/direction', this.node);
        this.Btn_passReward = utils.getObj('view/content/Btn_passReward', this.ActivityList);
        this.Btn_firstRecharge = utils.getObj('view/content/Btn_firstRecharge', this.ActivityList);
        this.Btn_limitPack = utils.getObj('view/content/Btn_limitPack', this.ActivityList);
        this.Btn_RedPacket = utils.getObj('view/content/Btn_RedPacket', this.ActivityList);
        this.LimitPackTime = utils.getObj('view/content/Btn_limitPack/time', this.ActivityList, Label);
        this.Btn_sevenDay = utils.getObj('view/content/Btn_sevenDay', this.ActivityList);
        //-----------
        this.TitleName = utils.getObj('bg/title/levelName/name', this.node, Label);
        this.Tips = utils.getObj('bg/title/levelName/normalHelp', this.node);
        this.BossTip = utils.getObj('bg/title/levelName/challengeHelp', this.node);
        this.LevelTipBtn = utils.getObj('bg/title/levelName', this.node);
        this.NormalBtn = utils.getObj('bg/title/levelName', this.node);
        this.Time = utils.getObj('bg/title/state1', this.node, Label);
        this.HPNum = utils.getObj('bg/title/state2', this.node, Label);
        this.AllHp = utils.getObj('bg/title/state3', this.node);
        this.NormalBtn = utils.getObj('bg/modelSelect/btn_normal', this.node);
        this.EliteBtn = utils.getObj('bg/modelSelect/btn_difficult', this.node);
        this.roleInvite = utils.getObj('bg/RoleShow', this.node);
        this.roleInvite.getComponent(UIRoleInvite).Init(this);
        this.LevelListBtn = utils.getObj('bg/sceneinfo', this.node);
        this.LevelImg = utils.getObj('bg/sceneinfo/on', this.node, Sprite);
        this.Lock = utils.getObj('bg/sceneinfo/lock', this.node);
        this.LeftBtn = utils.getObj('bg/switchBtn/leftBtn', this.node);
        this.RightBtn = utils.getObj('bg/switchBtn/rightBtn', this.node);
        this.Rewards = utils.getObj('bg/reward', this.node);
        this.JumpBtn = utils.getObj('bg/reward/bg/jumpReward', this.node);
        this.RewardsBg = utils.getObj('bg/reward/bg', this.node, Sprite);
        this.ProgressBar = utils.getObj('bg/reward/ProgressBar', this.node, ProgressBar);
        this.Items = utils.getObj('bg/reward/items', this.node);
        this.collectRewardBtn = utils.getObj('bg/Btn_guaji-001', this.node);
        this.freeGuajiNum = this.node.getChildByPath('bg/Btn_guaji/Label-001').getComponent(Label);
        this.haveRewardGuaji = this.node.getChildByPath('bg/Btn_guaji/haveReward').getComponent(Sprite);
        this.NoneRewardGuaji = this.node.getChildByPath('bg/Btn_guaji/noreward').getComponent(Sprite);

        this.NowLevelNum = GM.player.checkPoint.nowLv;
        this.time_format = this.Time.string;
        this.hp_format = this.HPNum.string;
        this.freeGuajiNum_format = this.freeGuajiNum.string;
        //-----------
    }

    initEvent() {
        this.chatBtn.on(Button.EventType.CLICK, () => {
            let data: ShowTabData = {
                titleNames: ['招募', '跨服', '私聊', '军团', '组队'],
                tabNames: ['招募', '跨服', '私聊', '军团', '组队'],
                views: [UIEnum.UIChatParticulars],
                defaultSelectTabIndex: 1,
                otherData: null
            };
            GM.UIMgr.Open(UIEnum.UIShowTab, data as any);
        }, this);

        this.EmailBtn.on(Button.EventType.CLICK, this.onEmail, this);
        this.Btn_Way.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIWay);
        });
        this.hangUpBtn.on(Button.EventType.CLICK, () => {
            const data = GM.player.playerInfo
            const cfg = excel.Fuction_function[23]
            if (data.level < cfg.condition_num[0]) {
                const mesCfg = excel.Message_mes[100010]
                Utils.ShowTip(mesCfg.message_zh_CN.replace('%d', cfg.condition_num[0].toString()))
                return
            }
            GM.UIMgr.Open(UIEnum.UIHangUp);
        }, this);
        this.InitFriend();
        if (excel.Activity_Activity[1002].needlevel > GM.player.playerInfo.level) {
            //不可开启
            this.monthCardBtn.active = false;
        } else {
            this.monthCardBtn.on(Button.EventType.CLICK, () => {
                GM.UIMgr.Open(UIEnum.UIMonthCard);
            }, this);
        }
        if (excel.Activity_Activity[1004].needlevel > GM.player.playerInfo.level) {
            //不可开启
            this.Btn_passReward.active = false;
        } else {
            this.Btn_passReward.on(Button.EventType.CLICK, () => {
                GM.UIMgr.Open(UIEnum.UIExGratia, { index: 0 } as UIExGratiaUIArg);
            }, this);
        }
        this.Btn_RedPacket.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIHongBaoMain);
        }, this);
        //开始游戏回调
        this.startBtn.on(Button.EventType.CLICK, () => {
            let haveEnergy: number = GM.player.playerInfo.energy ? GM.player.playerInfo.energy : 0;
            let costEnergy: number = excel.Constant_constant[29].Value1;
            if (haveEnergy < costEnergy) {
                //体力不够
                Utils.ShowTip('体力不足');
                GM.UIMgr.Open(UIEnum.UIEnergy);
                return;
            }
            const level = excel.Scene_Scene[this.NowLevelNum];
            let levelData = GM.player.checkPoint.ordinary.Get(level.Scene_id);
            if (level.Scene_type == 2) {
                levelData = GM.player.checkPoint.elite.Get(level.Scene_id);
            }
            const fightCount = levelData.count || 0;
            const waves = Utils.getWavesBayLevelId(level.Scene_id, fightCount);
            const allAttrs = GM.player.attrSet;
            const staticEffects = PlayerCultivateInfo.GetstaticGeInfo();
            const startEffects = PlayerCultivateInfo.GetStartGeInfo();
            FightConfig.isTest = false;
            if (levelData.progress > 0) {
                FightConfig.speed = Math.min(FightConfig.speed, FightConfig.maxSpeed);
            } else {
                FightConfig.speed = 1;
            }
            Utils.addGuideAttr(allAttrs);
            if (!UIRoleInvite._instance.teamFlag) {
                GM.UIMgr.Open(UIEnum.UIFight, {
                    level,
                    fightParams: { ownerId: null, playerId: GM.player.playerInfo.uid, fightType: FightType.Local, levelType: level.Scene_type, seed: 123456, expConfig: level.GameExp, staticEffects, startEffects, waves, allAttrs }
                } as any);
            } else {
                // const level = excel.Scene_Scene[this.LevelId.string];
                //  const waves = Utils.getWavesBayLevelId(level.Scene_id);
                // const useOutAttr = this.UseOutAttr.isChecked;
                //const allAttrs = useOutAttr ? GM.player.attrSet : { playerAttrs: {}, soldierAttrs: {} };
                //  const staticEffects = useOutAttr ? PlayerCultivateInfo.GetstaticGeInfo() : [];
                // const startEffects = useOutAttr ? PlayerCultivateInfo.GetStartGeInfo() : [];
                UIRoleInvite._instance.SendFriend();
                UIRoleInvite._instance.Reset();
                GM.Network.SendMsg(11723, { objuid: UIRoleInvite._instance.teamUid, stageId: level.Scene_id }, (proto: number, data: any) => {
                    if (data.code == 0) {
                        UIRoleInvite._instance.levelId = level.Scene_id;
                        GM.UIMgr.Open(UIEnum.UIFight, {
                            level,
                            fightParams: { ownerId: null, playerId: GM.player.playerInfo.uid, fightType: FightType.Online, levelType: level.Scene_type, seed: 123456, expConfig: level.GameExp, staticEffects, startEffects, waves, allAttrs, roomid: '', ip: data.ip }
                        } as any);
                    }
                }, this)
            }
        })

        //----------------
        this.LevelTipBtn.on(Button.EventType.CLICK, this.levelTipBtnClick, this);
        this.NormalBtn.on(Button.EventType.CLICK, this.normaleBtnClick, this);
        this.EliteBtn.on(Button.EventType.CLICK, this.eliteBtnClick, this);
        this.LeftBtn.on(Button.EventType.CLICK, this.leftBtnClick, this);
        this.RightBtn.on(Button.EventType.CLICK, this.rightClick, this);
        this.LevelListBtn.on(Button.EventType.CLICK, this.iconBtnClick, this);
        this.JumpBtn.on(Button.EventType.CLICK, this.jumpBtnClick, this);
        //----------------
        this.collectRewardBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Open(UIEnum.UICollectReward) }, this)
        this.Btn_firstRecharge.on(Button.EventType.CLICK, () => GM.UIMgr.Open(UIEnum.UIFirstRecharge), this);
        this.DirectionBtn.on(Button.EventType.CLICK, () => {
            this.ActivityList.active = !this.ActivityList.active;
            let arrow1 = this.DirectionBtn.getChildByPath('arrow1');
            let arrow2 = this.DirectionBtn.getChildByPath('arrow2');
            arrow1.active = !arrow1.active;
            arrow2.active = !arrow2.active;
        }, this);
        this.Btn_limitPack.on(Button.EventType.CLICK, () => GM.UIMgr.Open(UIEnum.UILimitPack), this);
        this.Btn_sevenDay.on(Button.EventType.CLICK, () => GM.UIMgr.Open(UIEnum.UISevenDaysReward), this);

        GM.EventMgr.Listen(['player.playerInfo.firstCharge',], () => {
            this.activityShow();
        }, this)

        GM.EventMgr.Listen(['player.checkPoint.ordinary.*', 'player.checkPoint.ordinary.*.progress', 'player.checkPoint.ordinary.*.reward', 'player.checkPoint.ordinary.*.deadSoldiers',
            'player.checkPoint.elite.*', 'player.checkPoint.elite.*.progress', 'player.checkPoint.elite.*.reward'], () => {
                this.updateMain();
            }, this)

        GM.EventMgr.Listen(['player.PopupSystem.*',], () => {
            this.limitPackCheck();
        }, this)
        GM.EventMgr.Listen(['player.sevenDaysSystem.nowDay',], () => {
            this.sevenDayCheck();
        }, this)
        GM.EventMgr.Listen(['player.offlineAwardSystem.offLineBaseInfo.rounds',], () => {
            this.updateGuajiNum();
        }, this)
        GM.EventMgr.Listen(['player.checkPoint.nowLv',], () => {
            this.NowLevelNum = GM.player.checkPoint.nowLv;
            this.updateMain();

        }, this)
        this.UpdateHangUpSprite();
        this.schedule(this.UpdateHangUpSprite, 1, macro.REPEAT_FOREVER, 0);
    }

    //初始化活动显示或者隐藏
    InitActivityShowORHide(): void {

    }
    //设置好友
    InitFriend(): void {
        this.friendBtn.on(Button.EventType.CLICK, this.onFriend, this);
    }
    onFriend() {
        GM.UIMgr.Open(UIEnum.UIFriend);
    }
    onEmail() {
        GM.UIMgr.Open(UIEnum.UIMailSystem);
    }
    //每日任务
    InitDailyTask(): void {
        this.dailyTask.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIDailyTask)
        })
    }
    //初始化新手任务
    InitNewHandTask(): void {

        //获取新手任务进度
        let taskId: number = GM.player.taskSystem.starterTask ? GM.player.taskSystem.starterTask.id : 0;
        let taskRow: excel.ITask_maintaskRow = excel.Task_maintask[taskId];

        //没有新手任务时
        if (!taskRow) {
            this.newHandTaskBtn.active = false;
            return;
        }
        let completeState: number = GM.player.taskSystem.starterTask.state;
        let value: number = GM.player.taskSystem.starterTask.value;

        //获取表信息
        let taskName: string = taskRow.TaskTitle;
        let taskLimit: number = taskRow.Value[0];
        if (taskRow.Type == 15) {
            taskLimit = excel.Scene_Scene[taskLimit].scene_order;
        }
        //设置新手任务字符串
        this.newHandNameLabel.string = taskName;

        //次数上限
        this.newHandLimitLabel.string = '/' + taskLimit.toString();

        //根据状态设置完成情况
        switch (completeState) {
            case 0://未完成
                this.taskRed.active = false;
                if (taskRow.Type == 15) {
                    if (value) {
                        value = excel.Scene_Scene[value].scene_order;
                    }
                }
                this.newHandCompleteLabel.string = value.toString();
                this.newHandCompleteLabel.color = color("f27e72");
                this.newHandTaskBtn.off(Button.EventType.CLICK);
                this.newHandTaskBtn.on(Button.EventType.CLICK, () => {
                    this.mainTaskFinger.active = false;
                    GM.UIMgr.Open(UIEnum.UIMainTask, {
                        taskId: taskId,
                        taskProgress: GM.player.taskSystem.starterTask.value
                    } as UIMianTaskUIarg)
                })
                break;
            case 1://可领取
                this.taskRed.active = true;
                this.newHandCompleteLabel.string = taskLimit.toString();
                this.newHandCompleteLabel.color = color("FFD97E");
                this.newHandTaskBtn.off(Button.EventType.CLICK);
                this.newHandTaskBtn.on(Button.EventType.CLICK, () => {
                    this.mainTaskFinger.active = false;
                    GM.Network.SendMsg(11700, {
                        function: 2,
                        id: taskId
                    }, (proto, data: any) => {
                        if (data.code == 0) {
                            GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
                            this.InitNewHandTask();
                        }
                    }, this)
                })
                break;
            case 2://已完成
                this.newHandTaskBtn.off(Button.EventType.CLICK);
                this.newHandTaskBtn.active = false;
                break;
        }
    }

    private activityShow() {
        this.firstRechargeCheck();
        this.limitPackCheck();
        this.sevenDayCheck();
        let content: Node = this.ActivityList.getChildByPath('view/content')
        for (let i = 0; i < content.children.length; i++) {
            if (content.children[i].active == true) {
                return;
            }
        }
        this.DirectionBtn.active = false;
        this.ActivityList.active = false;
        //所有活动关闭
    }
    private firstRechargeCheck() {
        let sys = GM.player.firstCharge;
        let getAll = true;;
        Object.values(excel.FirstRecharge_FirstRecharge).forEach(item => {
            if (!sys[item.Id] || sys[item.Id] != 2) {
                getAll = false;
            }
        })
        if (excel.Activity_Activity[1001].needlevel > GM.player.playerInfo.level) {
            //不可开启
            this.Btn_firstRecharge.active = false;
            return;
        }
        this.Btn_firstRecharge.active = !getAll;
    }

    private LimitCell: any;
    private limitPackCheck() {
        let endId = GM.player.getFirstEnd();
        if (endId == -1) {
            this.Btn_limitPack.active = false;
        } else {
            this.Btn_limitPack.active = true;
            let acConfig = excel.Activity_Activity[endId];
            if (GM.player.playerInfo.level < acConfig.needlevel) {
                this.Btn_limitPack.active = false;
            } else {
                let endTime = GM.player.PopupSystem.Get(endId).startTime + acConfig.act_hours * 3600;
                let nowTime = Math.ceil(Utils.getNowTime() / 1000);
                this.LimitPack_DisTime = endTime - nowTime;
                this.LimitPackTime.string = Utils.convertToHHMMSS(this.LimitPack_DisTime);
                this.LimitPackTime.schedule(this.LimitCell = () => {
                    if (this.LimitPack_DisTime > 0) {
                        this.LimitPackTime.string = Utils.convertToHHMMSS(this.LimitPack_DisTime);
                        this.LimitPack_DisTime--;
                    } else {
                        this.LimitPackTime.unschedule(this.LimitCell);
                        this.Btn_limitPack.active = false;
                    }
                }, 1);
            }
        }
    }

    sevenDayCheck() {
        this.Btn_sevenDay.active = GM.player.sevenDaysSystem.nowDay > 0 && GM.player.sevenDaysSystem.nowDay <= 8;
    }

    private hangUpMaxTimeCheck() {
        let startTime = GM.player.offlineAwardSystem?.offLineBaseInfo?.startTime as number || 0;
        if (startTime == 0) return;
        let nowTime = Math.ceil(Utils.getNowTime() / 1000);
        //这里判断是上次的巡逻玩家是否领取，没有领取的话就不用再发送红点监听，避免重复发送
        if (this.HangUpOldTime != startTime && nowTime - startTime >= 3600) {
            GM.EventMgr.Emit('HangUpMaxTime');
            this.HangUpOldTime = startTime;
        };
    }

    //---------------------------刷新关卡内容----------------
    updateMain() {
        this.updateTitle();
        this.updateTip();
        this.updateHp();
        this.updateIcon();
        this.updateBtns();
        this.updateReward();
        this.updateJumpRewards();
        this.updateGuajiNum();
        this.SaveLevelState();
    }
    //保存当前的房间
    SaveLevelState(): void {
        if (this.Type == 1) {
            //普通关卡
            Utils.setLocalData("curLevel", this.NowLevelNum)
        }
    }
    updateTitle() {
        let sceneConfig = excel.Scene_Scene[this.NowLevelNum];
        this.TitleName.string = `${sceneConfig.scene_order}.${sceneConfig.Scene_name}`;
    }

    updateTip() {
        let sceneConfig = excel.Scene_Scene[this.NowLevelNum];
        this.Tips.active = sceneConfig.is_boss == 0;
        this.BossTip.active = sceneConfig.is_boss == 1;
    }

    updateHp() {
        let sceneInfo: PB_t_CheckPointInfo;
        if (this.Type == 1) {
            sceneInfo = GM.player.checkPoint.ordinary.Get(this.NowLevelNum);
        } else {
            sceneInfo = GM.player.checkPoint.elite.Get(this.NowLevelNum);
        }

        this.Time.node.active = false;
        this.HPNum.node.active = false;
        this.AllHp.active = false;

        if (sceneInfo && sceneInfo.progress > 0) {

            this.HPNum.node.active = true;
            this.HPNum.string = this.hp_format.replace('%d', `${Math.floor(sceneInfo.progress / 100)}%`);

        } else if (sceneInfo && sceneInfo.time > 0) {
            this.Time.node.active = true;
            this.Time.string = this.time_format.replace('%d', Utils.formatSecondsToMinutesSeconds(sceneInfo.time));
        }
    }

    updateIcon() {
        let sceneConfig = excel.Scene_Scene[this.NowLevelNum];
        Utils.setSpriteFrame(this.LevelImg, sceneConfig.LevelBG, SpriteType.HomeLevel);
        this.LevelImg.color = math.color('#FFFFFF')
        this.Lock.active = false;

        if (this.Type == 1) {
            if (this.NowLevelNum > GM.player.checkPoint.nowLv) {
                this.LevelImg.color = math.color('#000000');
                this.Lock.active = true;
            }
        } else {
            //  let sceneInfo = GM.player.checkPoint.elite.Get(this.NowLevelNum);
            if (this.NowLevelNum >= GM.player.checkPoint.nowLv + 10000) {
                this.LevelImg.color = math.color('#000000');
                this.Lock.active = true;
                this.roleInvite.active = false;
                Utils.ShowTip('关卡尚未解锁');
            } else {
                this.roleInvite.active = true;
            }
        }
    }

    updateBtns() {
        let sceneConfig = excel.Scene_Scene[this.NowLevelNum];
        let nowConfig = excel.Scene_Scene[GM.player.checkPoint.nowLv];
        let nextConfig = excel.Scene_Scene[this.NowLevelNum + 1];

        this.LeftBtn.active = true;
        this.RightBtn.active = true;
        this.node.getChildByPath('bg/switchBtn/rightAni').active = true
        if (sceneConfig.scene_order <= 1) {
            this.LeftBtn.active = false;
        }

        if (sceneConfig.scene_order >= nowConfig.scene_order + 2 || !nextConfig) {
            this.RightBtn.active = false;
        }
        if (sceneConfig.scene_order >= nowConfig.scene_order || !nextConfig) {
            this.node.getChildByPath('bg/switchBtn/rightAni').active = false
        }
        if (this.Type == 1) {
            this.startBtn.active = sceneConfig.scene_order <= nowConfig.scene_order;
        } else {
            this.startBtn.active = sceneConfig.scene_order < nowConfig.scene_order;
        }
    }

    updateReward() {
        let sceneConfig = excel.Scene_Scene[this.NowLevelNum];
        let sceneInfo = GM.player.checkPoint.ordinary.Get(this.NowLevelNum);

        this.ProgressBar.progress = sceneInfo ? sceneInfo.progress / 10000 : 0;
        let maxCanClaimIndex = -1;

        this.Items.children.forEach((item, index) => {
            // item.getChildByPath('normalBox').active = false;
            // item.getChildByPath('challengeBox').active = false;
            let canOpenBox = item.getChildByPath('normalBox/canOpen'); // 达成目标后可以领取的宝箱但是未领取
            let openBox = item.getChildByPath('normalBox/open'); // 已经领取了的箱子
            let OpenTitle = item.getChildByPath('normalBox/yidacheng');  //宝箱达成目标跟已经领取显示的文字
            let canOpenTitle = item.getChildByPath('normalBox/weidacheng');  //宝箱未达成显示的文字
            let boxAni = item.getChildByPath('normalBox/canOpen/Box_Glow');  //宝箱达成目标的动画

            // 计算进度是否达标（第二个和第三个宝箱需要100%进度）
            const progressRequired = index === 0 ? 0.01 : index === 1 ? 1.0 : 1.0;
            const isProgressEnough = this.ProgressBar.progress >= progressRequired;

            const isCasualtyValid = index !== 2 || (sceneInfo?.deadSoldiers < 5);
            console.log(sceneInfo?.deadSoldiers);


            // 判断宝箱状态
            const isValidData = sceneInfo && sceneInfo.reward !== undefined;
            const isClaimed = isValidData && index < sceneInfo.reward;
            const canClaim = isValidData && isProgressEnough && isCasualtyValid && !isClaimed;


            // 控制宝箱状态
            openBox.active = isClaimed;
            canOpenBox.active = !isClaimed;
            boxAni.active = canClaim;
            if (canClaim) {
                tween(canOpenBox)
                    .to(0.1, { angle: 5 })
                    .to(0.1, { angle: 0 })
                    .to(0.1, { angle: -5 })
                    .to(0.1, { angle: 0 })
                    .union()
                    .repeatForever()
                    .start()
            } else {
                Tween.stopAllByTarget(canOpenBox)
            }

            // 文字状态
            OpenTitle.active = isClaimed || canClaim;     // 已领取/可领取显示"已达成"
            canOpenTitle.active = !isClaimed && !canClaim;// 不可领取显示"未达成"
            // let box = item.getChildByPath('normalBox');
            // box.active = true;

            let reward;
            switch (index) {
                case 0:
                    reward = sceneConfig.prize1;
                    break;
                case 1:
                    reward = sceneConfig.prize2;
                    break;
                case 2:
                    reward = sceneConfig.prize3;
                    break;
            }

            let pos = item.worldPosition;
            // item.off(Button.EventType.CLICK);
            // item.on(Button.EventType.CLICK, () => {
            //     GM.UIMgr.Open(UIEnum.UILevelRewardShow, { reward: reward, pos: pos } as any);
            // }, this);
            canOpenBox.off(Button.EventType.CLICK);
            canOpenBox.on(Button.EventType.CLICK, () => {
                if (canClaim) {
                    GM.Network.SendMsg(11700, { function: 7, id: this.NowLevelNum }, (proto, data) => {
                        if (data.code == 0) {
                            GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                            this.updateMain();
                        }
                    }, this);
                } else {
                    GM.UIMgr.Open(UIEnum.UILevelRewardShow, { reward: reward, pos: pos } as any);
                }
            })
            // let lock = box.getChildByPath('box')
            // let openBtn = box.getChildByPath('canOpen');
            // let open = box.getChildByPath('open');

            // lock.active = true;
            // openBtn.active = false;
            // open.active = false;
            if (this.ProgressBar.progress > 0 && this.ProgressBar.progress >= index * 0.5) {
                if (sceneInfo.reward < index + 1) {
                    // openBtn.active = true;
                    // openBtn.off(Button.EventType.CLICK);
                    // openBtn.on(Button.EventType.CLICK, () => {
                    //     GM.Network.SendMsg(11700, { function: 7, id: this.NowLevelNum }, (proto, data) => {
                    //         if (data.code == 0) {
                    //             GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                    //             this.updateMain();
                    //         }
                    //     }, this);
                    // }, this);
                } else {
                    // lock.active = false;
                    // open.active = true;
                }
            }
            if (canClaim && index > maxCanClaimIndex) {
                maxCanClaimIndex = index;
            }
        });
        // 设置进度条停在最近的解锁节点
        if (maxCanClaimIndex !== -1) {
            this.ProgressBar.progress = maxCanClaimIndex === 2 ? 1.0 : maxCanClaimIndex === 1 ? 0.5 : 0;
        } else {
            // 没有可领取时根据已领取状态显示
            const rewardCount = sceneInfo ? sceneInfo.reward : 0;
            this.ProgressBar.progress = rewardCount >= 3 ? 1.0 : rewardCount >= 1 ? 0.5 : 0;
        }

    }

    updateJumpRewards() {
        if (this.Type == 2) return;
        let normalId = this.NowLevelNum - 1;

        while (excel.Scene_Scene[normalId]) {
            let sceneInfo = GM.player.checkPoint.ordinary.Get(normalId);
            if (sceneInfo.reward == 2) {
                if (sceneInfo.deadSoldiers < 5) {
                    break
                }
            } else if (sceneInfo.progress > 0 && sceneInfo.reward < Math.floor((sceneInfo.progress / 10000 / 0.5)) + 1) {
                break;
            }
            normalId--;
        }

        if (normalId != this.NowLevelNum && excel.Scene_Scene[normalId]) {
            this.JumpBtn.active = true;
            tween(this.JumpBtn.getChildByPath('jumpReward'))
                .to(0.1, { angle: 5 })
                .to(0.1, { angle: 0 })
                .to(0.1, { angle: -5 })
                .to(0.1, { angle: 0 })
                .union()
                .repeatForever()
                .start()
            this.RewardsBg.node.active = true;
        } else {
            Tween.stopAllByTarget(this.JumpBtn.getChildByPath('jumpReward'))
            this.JumpBtn.active = false;
            this.RewardsBg.node.active = false;
        }
        this.JumpLevelNum = normalId;
    }

    levelTipBtnClick() {
        const type = 1
        GM.UIMgr.Open(UIEnum.UILevelDetail, { id: this.NowLevelNum, type: type/*this.Type*/ } as any);
    }

    normaleBtnClick() {
        this.SwitchLevel(this.normaleBtnClickCallback);
    }
    normaleBtnClickCallback(): void {
        let normalColor = this.NormalBtn.getChildByPath('Label').getComponent(Label);
        normalColor.node.active = false;
        let eliteColor = this.EliteBtn.getChildByPath('Label').getComponent(Label);
        eliteColor.node.active = true;
        this.NormalBtn.getChildByPath('chcek').active = true;
        this.EliteBtn.getChildByPath('chcek').active = false;
        if (this.Type == 2) this.NowLevelNum -= 10000;
        this.Type = 1;
        this.Rewards.active = true;
        this.roleInvite.active = false;
        this.updateMain();
    }
    eliteBtnClick() {
        let normalColor = this.NormalBtn.getChildByPath('Label').getComponent(Label);
        normalColor.node.active = true;
        let eliteColor = this.EliteBtn.getChildByPath('Label').getComponent(Label);
        eliteColor.node.active = false;
        this.NormalBtn.getChildByPath('chcek').active = false;
        this.EliteBtn.getChildByPath('chcek').active = true;
        this.ChangeLevelToElite();
    }
    public ChangeLevelToElite(levelId?: number, type?: boolean): void {
        if (type) {
            this.Rewards.active = true;
            this.NowLevelNum = levelId;
            let normalColor = this.NormalBtn.getChildByPath('Label').getComponent(Label);
            normalColor.node.active = false;
            let eliteColor = this.EliteBtn.getChildByPath('Label').getComponent(Label);
            eliteColor.node.active = true;
            this.NormalBtn.getChildByPath('chcek').active = true;
            this.EliteBtn.getChildByPath('chcek').active = false;
            this.roleInvite.active = false;
            this.updateMain();
            return
        }
        if (this.Type == 1) this.NowLevelNum += 10000;
        if (levelId) {
            // 需要传送到指定关卡
            this.NowLevelNum = levelId;
        }
        this.Type = 2;
        this.Rewards.active = false;
        let normalColor = this.NormalBtn.getChildByPath('Label').getComponent(Label);
        normalColor.node.active = true;
        let eliteColor = this.EliteBtn.getChildByPath('Label').getComponent(Label);
        eliteColor.node.active = false;
        this.NormalBtn.getChildByPath('chcek').active = false;
        this.EliteBtn.getChildByPath('chcek').active = true;
        this.roleInvite.active = true;
        this.updateMain();
    }
    //获取当前关卡
    public get NowLevel(): number {
        return this.NowLevelNum;
    }
    //被组队状态
    public setInviteState(flag: boolean): void {
        if (flag) {
            //正在被组队
            this.startBtn.getComponent(Button).interactable = false;
            this.startBtn.getComponent(Sprite).grayscale = true;
            this.StartLabel.active = false;
            this.InviteLabel.active = true;
            this.InviteTip.active = true;
            return;
        }
        //退出被组队状态
        this.startBtn.getComponent(Button).interactable = true;
        this.startBtn.getComponent(Sprite).grayscale = false;
        this.StartLabel.active = true;
        this.InviteLabel.active = false;
        this.InviteTip.active = false;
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
                messageId: messageId,
                decision: desicion,
                callBack: () => {
                    if (desicion[0]) {
                        //同意
                        if (op == 8) {
                            //主动退出
                            this.roleInvite.getComponent(UIRoleInvite).QuitCallback();
                            callBack.bind(this)()
                        }
                        if (op == 6) {
                            //踢出
                            this.roleInvite.getComponent(UIRoleInvite).KickCallback();
                            callBack.bind(this)()
                        }
                    }

                }
            } as UIBuyTimesUIArg)
            return;
        }
        callBack.bind(this)();
    }
    leftBtnClick() {
        this.SwitchLevel(this.leftBtnClickCallback);
    }
    leftBtnClickCallback(): void {
        this.NowLevelNum--;
        this.updateMain();
    }

    rightClick() {
        this.SwitchLevel(this.rightClickCallback)
    }
    rightClickCallback(): void {
        this.NowLevelNum++;
        this.updateMain();
    }
    iconBtnClick() {
        GM.UIMgr.Open(UIEnum.UILevelList, this.Type == 1 ? this.NowLevelNum : this.NowLevelNum - 10000 as any);
    }

    jumpBtnClick() {
        if (this.JumpLevelNum == 0) {
            Utils.ShowTip('跳转关卡ID为0');
            return;
        }

        this.NowLevelNum = this.JumpLevelNum;
        this.updateMain();
    }

    public selectLv(lvId: number) {
        if (this.Type == 2) {
            let tempLevel: number = lvId + 10000;
            if (tempLevel == this.NowLevel) {
                //不处理
                return;
            }
        }
        this.SwitchLevel(() => {
            if (this.Type == 2) this.NowLevelNum = lvId + 10000;
            else this.NowLevelNum = lvId;
            this.updateMain();
        })
    }

    // 更新挂机次数
    updateGuajiNum() {
        const freeNum = excel.Constant_constant[10].Value1 - GM.player.offlineAwardSystem.offLineBaseInfo.rounds;
        this.freeGuajiNum.string = this.freeGuajiNum_format.replace('%d', `${freeNum}`);
    }
    //更新巡逻图片
    UpdateHangUpSprite() {
        const state = GM.player.checkPoint.ordinary.Get(11001).progress > 0;
        this.hangUpBtn.active = state;
        let gap: number = GM.Network.GetServerTime() - GM.player.offlineAwardSystem.offLineBaseInfo.startTime;
        const freeNum = excel.Constant_constant[10].Value1 - GM.player.offlineAwardSystem.offLineBaseInfo.rounds;
        if (gap >= 3600 || freeNum > 0) {
            //8小时才显示
            this.NoneRewardGuaji.node.active = false;
            this.haveRewardGuaji.node.active = true;
        } else {
            this.NoneRewardGuaji.node.active = true;
            this.haveRewardGuaji.node.active = false;
        }
    }
}