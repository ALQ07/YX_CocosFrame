import { _decorator, Button, Component, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_partnerPush } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_partnerPush';
import GM from '../../../GM/GM';
import Network from '../../../GM/Network/Network';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { FightEventList } from '../../../plugin/FightMgr/FightEventMgr/FightEventList';
import FightEventMgr from '../../../plugin/FightMgr/FightEventMgr/FightEventMgr';
import { FightType } from '../../../plugin/FightUtils';
import { PlayerCultivateInfo } from '../Core/PlayerCultivateInfo';
import { UIMain } from './UIMain';
import { TeamUpUIArg } from './UITeamUp';
const { ccclass, property } = _decorator;

@ccclass('UIRoleInvite')
export class UIRoleInvite extends Component {
    private urgeTimeStamp: number = 0;
    private stageObj: UIMain;
    private playerName: Label;
    private playerServer: Label;
    private inviteeNode: Node;
    private inviteeName: Label;
    private inviteeServer: Label;
    private KickBtn: Node;
    private urgeBtn: Node;
    private quitBtn: Node;
    private invite: Node;
    private ip: string;
    public teamFlag: boolean = false;
    public teamUid: number = 0;//是否是组队状态
    public levelId: number = 0;
    public roomId: string = null;
    public static _instance: UIRoleInvite = null;

    public Init(stageObj: UIMain): void {
        UIRoleInvite._instance = this;
        this.stageObj = stageObj;
        this.playerName = this.node.getChildByPath("Playerinfo/info/name").getComponent(Label);
        this.playerServer = this.node.getChildByPath("Playerinfo/info/server").getComponent(Label);
        this.inviteeNode = this.node.getChildByPath("Playerinfo-001");
        this.inviteeName = this.node.getChildByPath("Playerinfo-001/info/name").getComponent(Label);
        this.inviteeServer = this.node.getChildByPath("Playerinfo-001/info/server").getComponent(Label);
        this.KickBtn = this.inviteeNode.getChildByName("btn_kick");
        this.urgeBtn = this.inviteeNode.getChildByName("btn_cuicu");
        this.quitBtn = this.inviteeNode.getChildByName("btn_tuidui");
        this.invite = this.node.getChildByPath("btn_yaoqing");

        this.SetPlayerInfo(GM.player.playerInfo.name, '0');
        this.SetInviteButton();
        this.SetNewFireButton();
        this.SetAssistantInfo();
        this.SetReconnectInfo();
        this.SetHourseOwnerInfo();
        this.BeginGame();
        this.KiteFriend();
    }

    //显示邀请
    ShowInvite(): void {
        this.invite.active = true;
        this.inviteeNode.active = false;
        this.quitBtn.active = false;
        this.KickBtn.active = false;
        this.urgeBtn.active = false;
        this.teamFlag = false;
    }
    //显示队友
    ShowTeammate(acceptInvite: boolean): void {
        this.invite.active = false;
        this.inviteeNode.active = true;
        if (acceptInvite) {
            //接受邀请
            this.quitBtn.active = true;
            this.urgeBtn.active = true;
            return;
        }
        this.KickBtn.active = true;
    }
    //设置战友信息
    SetAssistantInfo(): void {
        GM.EventMgr.Listen([110], (proto, data: any) => {
            if (!data.partnerInfo) {
                //没有邀请
                return;
            }
            if (data.op == 0) {
                //关卡邀请
                let partnerPush: PB_t_partnerPush = data.partnerInfo;
                if (partnerPush.isOk == -2) {
                    //被踢出或房主退出游戏
                    //房主设置为自己，队友隐藏
                    this.SetPlayerInfo(GM.player.playerInfo.name, '0');
                    this.ShowInvite();
                    this.stageObj.setInviteState(false);
                    return
                }
                if (partnerPush.isOk == -4) {
                    //队友主动退出
                    this.ShowInvite();
                    return;
                }
                if (partnerPush.isOk > 0) {
                    //对方同意请求

                    //关闭上方ui
                    GM.UIMgr.CloseAllUI3();
                    this.stageObj.ChangeLevelToElite(partnerPush.stageId);
                    GM.EventMgr.Emit("Home_ChangeView", 2);
                    this.ShowTeammate(false);
                    this.SetTeammateInfo(partnerPush.partner.fName, partnerPush.partner.area.toString())
                    //正在组队
                    this.teamFlag = true;
                    UIRoleInvite._instance.teamUid = partnerPush.partner.fUid;
                    return
                }
            }
        }, this)
        this.SetKickButton();
    }
    //设置重连信息
    SetReconnectInfo(): void {
        GM.EventMgr.Listen(['101', 'player.fightGroup.fightState'], (proto, data: any) => {
            if (GM.player.fightGroup.fightState == 0 || GM.player.fightGroup.fightState == null) {
                //房间失效，清除房间状态
                //房主设置为自己，队友隐藏
                this.SetPlayerInfo(GM.player.playerInfo.name, '0');
                this.ShowInvite();
                //解锁开始游戏
                this.stageObj.setInviteState(false);
            }
        }, this)
    }
    //设置接受信息
    SetHourseOwnerInfo(): void {
        //同意别人请求
        GM.EventMgr.Listen(['acceptInvite'], (proto, data: any) => {
            //关闭上方ui
            GM.UIMgr.CloseAllUI3();
            this.stageObj.ChangeLevelToElite(data.stageId);
            GM.EventMgr.Emit("Home_ChangeView", 2);
            this.ShowTeammate(true);
            //房主设置为他人
            this.SetPlayerInfo(data.list.fName, data.list.area.toString());
            //队友设置为自己 
            this.SetTeammateInfo(GM.player.playerInfo.name, '0');
            this.stageObj.setInviteState(true);
            this.teamFlag = true;
            //需要别人开始游戏
            UIRoleInvite._instance.teamUid = 0;//data.list.fUid;

        }, this)
        this.SeturgeButton();
        this.SetQuitButton();
    }
    //主动退出按钮
    SetQuitButton(): void {
        this.quitBtn.on(Button.EventType.CLICK, () => {
            this.QuitCallback();
        });
    }
    QuitCallback(): void {
        GM.Network.SendMsg(11721, {
            op: 8,
            lv: 0,
            partner: [0],
        }, (proto, data: any) => {
            if (data.code == 0) {
                this.ResumeState();
            }
        }, this)
    }
    //恢复状态
    ResumeState(): void {
        //房主设置为自己，队友隐藏
        this.SetPlayerInfo(GM.player.playerInfo.name, '0');
        this.ShowInvite();
        //解锁开始游戏
        this.stageObj.setInviteState(false);
        this.teamFlag = false;
        UIRoleInvite._instance.teamUid = 0;
    }
    //踢出按钮
    SetKickButton(): void {
        let kickBtn: Node = this.node.getChildByPath("Playerinfo-001/btn_kick");
        kickBtn.on(Button.EventType.CLICK, () => {
            this.KickCallback();
        })
    }
    QuitRoom(): void {
        GM.Network.SendMsg(11725, {
            lv: 0,
        }, (proto, data: any) => {
            if (data.code == 0) {
                this.ResumeState();
            }
        }, this)
    }
    KickCallback(op: number = 6): void {
        GM.Network.SendMsg(11721, {
            op: op,
            lv: 0,
            partner: [0],
        }, (proto, data: any) => {
            if (data.code == 0) {
                //队友隐藏
                this.ShowInvite();
                this.teamFlag = false;
                UIRoleInvite._instance.teamUid = 0;
            }
        }, this)
    }
    //催促按钮
    SeturgeButton(): void {
        let urgeBtn: Node = this.node.getChildByPath("Playerinfo-001/btn_cuicu");
        urgeBtn.on(Button.EventType.CLICK, () => {
            if (this.urgeTimeStamp == 0) {
                //进行催促
                GM.Network.SendMsg(11721, {
                    op: 7,
                    lv: 0,
                    partner: [0]
                }, (proto, data: any) => {
                    if (data.code == 0) {
                        Utils.ShowTip("催促成功");
                        this.urgeTimeStamp = Network.getInstance().GetServerTime() + 10;
                    }
                }, this)

                return;
            }
            let nowData: number = Network.getInstance().GetServerTime();// Math.floor(Date.now() / 1000);
            if (nowData >= this.urgeTimeStamp) {
                //进行催促
                GM.Network.SendMsg(11721, {
                    op: 7,
                    lv: 0,
                    partner: [0]
                }, (proto, data: any) => {
                    if (data.code == 0) {
                        Utils.ShowTip("催促成功");
                        this.urgeTimeStamp = Network.getInstance().GetServerTime() + 10;
                    }
                }, this)
                return;
            }
            Utils.ShowTip(excel.Message_mes[200007].message_zh_CN);
        })
    }

    //设置房主人物信息
    SetPlayerInfo(name: string, area: string): void {
        this.playerName.string = name;
        this.playerServer.string = '(' + area + '服)'; //GM.player.playerInfo.
    }
    //设置队友信息
    SetTeammateInfo(name: string, area: string) {
        this.inviteeName.string = name;
        this.inviteeServer.string = '(' + area + '服)';
    }

    //设置邀请按钮
    SetInviteButton(): void {
        this.invite.on(Button.EventType.CLICK, () => {
            if (this.stageObj.NowLevel >= GM.player.checkPoint.nowLv + 10000) {
                //关卡未解锁
                return;
            }
            GM.UIMgr.Open(UIEnum.UITeamUp, {
                curLevelId: this.stageObj.NowLevel
            } as TeamUpUIArg);
        })
    }
    //设置薪火按钮
    SetNewFireButton(): void {
        let newFireBtn: Node = this.node.getChildByName("btn_xinhuo");
        newFireBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UITeamNewFire);
        })
    }
    public BeginGame(): void {
        GM.EventMgr.Listen([110], (proto, data: any) => {
            if (data.op == 1) {
                //房间推送
                const level = excel.Scene_Scene[data.levelId];
                if (this.roomId) {
                    //已经接受到房间了，退出
                    return;
                }
                this.roomId = data.roomId;
                let levelData = GM.player.checkPoint.ordinary.Get(level.Scene_id);
                if (level.Scene_type == 2) {
                    levelData = GM.player.checkPoint.elite.Get(level.Scene_id);
                }
                const fightCount = levelData.count || 0;
                const waves = Utils.getWavesBayLevelId(level.Scene_id, fightCount);
                const allAttrs = GM.player.attrSet;
                const staticEffects = PlayerCultivateInfo.GetstaticGeInfo();
                const startEffects = PlayerCultivateInfo.GetStartGeInfo();
                UIRoleInvite._instance.Reset();
                //  FightConfig.Ip = data.ip;
                GM.UIMgr.Open(UIEnum.UIFight, {
                    level,
                    fightParams: { ownerId: null, playerId: GM.player.playerInfo.uid, fightType: FightType.Online, levelType: level.Scene_type, seed: 123456, expConfig: level.GameExp, staticEffects, startEffects, waves, allAttrs, roomId: data.roomId, ip: data.ip }
                } as any);
            }
        }, this)
    }
    private KiteFriend(): void {
        //踢出队友
        GM.EventMgr.Listen([110], (proto, data: any) => {
            if (data.op == 2) {
                UIRoleInvite._instance.QuitRoom();
            }
        }, this)
    }
    public SendFriend(): void {
        //是否向队友发送联机请求
        FightEventMgr.Instance.UnListen([FightEventList.SEND_FRIEND], this.SendToFriend);
        FightEventMgr.Instance.Listen([FightEventList.SEND_FRIEND], this.SendToFriend, this);
    }
    public SendToFriend(key, msgdata: any): void {
        if (UIRoleInvite._instance.teamUid) {
            //需要向队友发送开启
            GM.Network.SendMsg(11724, { objuid: UIRoleInvite._instance.teamUid, roomId: msgdata.roomId, ip: msgdata.ip, levelId: UIRoleInvite._instance.levelId }, () => { }, UIRoleInvite._instance);
        }
    }
    public Reset() {
        //重置设置
        FightEventMgr.Instance.UnListen([FightEventList.SOCK_RET], this.Resume);
        FightEventMgr.Instance.Listen([FightEventList.SOCK_RET], this.Resume, this);
    }
    public Resume(key, msgdata: any): void {
        //    UIRoleInvite._instance.ResumeState();
        UIRoleInvite._instance.roomId = null;
        UIRoleInvite._instance.teamUid = null;
        UIRoleInvite._instance.teamFlag = false;
    }
}


