import { _decorator, Button, Component, Label, Node, ProgressBar, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIGuildList } from './UIGuildList';
import { UIHome } from '../Home/UIHome';
const { ccclass, property } = _decorator;

@ccclass('UIGuildApply')
export class UIGuildApply extends Component {
    private CloseBtn: Node;
    private copyNode: Node;
    private FlagIcon: Node;
    private Name: Label;
    private LeadName: Label;
    private Number: Label;
    private Level: Label;
    private UID: Label;
    private Notice: Label;
    private ApplyBtn: Node;
    private Data: {
        Result: pb.ISCGetGuildMemberListAndNotice,
        Info: pb.It_GuildRankInfo
    };

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.copyNode = this.node.getChildByPath('bg/Back_I05_CM/GuildInformation/GuildNumber/btn_copy');
        let mainNode = this.node.getChildByPath('bg/Back_I05_CM/GuildInformation');
        this.FlagIcon = mainNode.getChildByPath('flag');
        this.Name = mainNode.getChildByPath('GuildName/name').getComponent(Label);
        this.LeadName = mainNode.getChildByPath('GuildLeaderName/name').getComponent(Label);
        this.Number = mainNode.getChildByPath('GuildPeoples/Layout/number').getComponent(Label);
        this.Level = mainNode.getChildByPath('GuildName/level').getComponent(Label);
        this.UID = mainNode.getChildByPath('GuildNumber/num').getComponent(Label);
        this.Notice = mainNode.getChildByPath('GuildManifesto/ScrollView/view/content/item').getComponent(Label);
        this.ApplyBtn = this.node.getChildByPath('bg/Apply');

        this.Data = this.node.getComponent(UIComponent).arg;
        this.copyNode.on(Button.EventType.CLICK, () => {
            Utils.ShowTip(Utils.getText(150012));
            GM.SDKMgr.System.Clipboard(this.UID.string);
        }, this)

        // this.CloseBtn.on(Button.EventType.CLICK, () => {
        //     GM.UIMgr.Close(this.node);
        // }, this);

        this.ApplyBtn.on(Button.EventType.CLICK, this.Apply, this);
    }

    protected start(): void {
        this.ApplyBtn.active = !GM.player.guildSystem.JoinInGuild();
        this.updateUI();
    }

    private updateUI() {
        this.updateBaseInfo();
    }

    private updateBaseInfo() {
        const { name, lv, flag, guildId, memberNum } = this.Data.Info;
        let flagConfig = excel.Alliance_Flag[flag];
        if (flagConfig.GuildRes) {
            Utils.setSpriteFrame(this.FlagIcon.getComponent(Sprite), flagConfig.GuildRes);
        }
        this.Name.string = name;
        this.LeadName.string = this.Data.Info.leaderName;
        this.Level.string = `${lv}`;
        this.UID.string = guildId.toString();
        this.Notice.string = this.Data.Result.notice;
        this.Number.string = `${memberNum}/${excel.Alliance_AllianceHall[lv].MemberNums}`;
        let totalpower = 0;
        this.Data.Result.guildPlayerInfoList.forEach(one => {
            totalpower += (one.playerBaseInfo.power as number);
        });

        if (this.Data.Info.isApply) {
            this.ApplyBtn.getChildByPath('no').active = true;
            this.ApplyBtn.getComponent(Button).interactable = false;
        }
    }

    Apply() {
        console.log(this.Data.Info.guildId);
        if (GM.player.guildSystem && GM.player.guildSystem.guildPlayerSelfInfo) {
            let guildBaseInfo = GM.player.guildSystem.guildPlayerSelfInfo.guildPlayerInfo.myGuildBaseInfo;
            if (guildBaseInfo.frontExitGuildTime as number > 0) {
                if (this.residueTime(guildBaseInfo.frontExitGuildTime as number) >= 0) {
                    Utils.ShowTip(Utils.getText(150001).replace('%d', `${this.residueTime(guildBaseInfo.frontExitGuildTime as number)}`));
                    return;
                }
            }
        }
        if (this.Data.Info.memberNum == excel.Alliance_AllianceHall[this.Data.Info.lv].MemberNums) {
            Utils.ShowTip(Utils.getText(150002));
            return
        }
        GM.Network.SendMsg(11201, { guildId: this.Data.Info.guildId }, (proto: number, data: pb.SCResult) => {
            if (data.code === 0) {
                GM.UIMgr.Close(this.node);
                GM.UIMgr.Close(GM.UIMgr.FindByClass(UIGuildList));
                GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).joinGuild();
                Utils.ShowTip(Utils.getText(150003));
            } else {
                GM.UIMgr.Close(this.node);
            }
            // else if (data.code == 2314) {
            //     Utils.ShowTip(Utils.getText(633028));
            // } else if (data.code == 2326) {
            //     Utils.ShowTip(Utils.getText(633029));
            // } else if (data.code == 2316) {
            //     Utils.ShowTip(Utils.getText(633030));
            // } {
            //     Utils.ShowTip(Utils.getText(633031));
            // }
        }, this);
    }

    private residueTime(time: number) {
        let now = Utils.getNowTime() / 1000;
          if ((now - time) >= excel.Alliance_constant[37].Value1 * 60) {
            return -1;
        } else {
            return Math.ceil(excel.Alliance_constant[37].Value1 - (now - time));;
        }
    }
}


