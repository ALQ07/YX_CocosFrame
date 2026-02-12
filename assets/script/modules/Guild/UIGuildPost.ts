import { _decorator, Button, Component, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import Utils from '../../../GM/Utils/Utils';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
const { ccclass, property } = _decorator;

@ccclass('UIGuildPost')
export class UIGuildPost extends Component {
    private CloseBtn: Node;
    private Icon: Sprite;
    private Name: Label;
    private ExitBtn: Node;
    private LeaderChangeBtn: Node;
    private AssistantLeaderBtn: Node;
    private EliteBtn: Node;
    private AssistantLeaderLabel: Label;
    private ElisteLabel: Label;
    private MemberBtn: Node;
    private Power: Label;
    private PlayerLv: Label;

    private Data: pb.t_GuildPlayerInfo;
    private assistant_format: string;
    private elite_fomat: string;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.Icon = this.node.getChildByPath('bg/PlayerAvatar/Head/HeadBG/headIcon').getComponent(Sprite);
        this.Name = this.node.getChildByPath('bg/PlayerAvatar/name').getComponent(Label);
        this.Power = this.node.getChildByPath('bg/PlayerAvatar/powerBg/powerNum').getComponent(Label);
        this.PlayerLv = this.node.getChildByPath('bg/PlayerAvatar/Head/levelBg/Label').getComponent(Label);
        this.ExitBtn = this.node.getChildByPath('bg/exitBtn');
        this.LeaderChangeBtn = this.node.getChildByPath('bg/btn_group/btn_leaderChange');
        this.AssistantLeaderBtn = this.node.getChildByPath('bg/btn_group/btn_assistantLeader');
        this.EliteBtn = this.node.getChildByPath('bg/btn_group/btn_elite');
        this.MemberBtn = this.node.getChildByPath('bg/btn_group/btn_member');
        this.AssistantLeaderLabel = this.AssistantLeaderBtn.getChildByPath('Label').getComponent(Label);
        this.ElisteLabel = this.EliteBtn.getChildByPath('Label').getComponent(Label);
        this.Data = this.node.getComponent(UIComponent).arg;
        this.assistant_format = this.AssistantLeaderLabel.string;
        this.elite_fomat = this.ElisteLabel.string;

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.ExitBtn.on(Button.EventType.CLICK, this.exitBtnClick, this);
        this.LeaderChangeBtn.on(Button.EventType.CLICK, this.leaderChangeBtnClick, this);
        this.AssistantLeaderBtn.on(Button.EventType.CLICK, this.assistantLeaderBtnClick, this);
        this.EliteBtn.on(Button.EventType.CLICK, this.eliteBtnClick, this);
        this.MemberBtn.on(Button.EventType.CLICK, this.memberBtnClick, this);

        GM.EventMgr.Listen([11210], () => this.updateUI(), this);
    }
    protected start(): void {
        this.updateUI();
    }
    private closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }
    // 踢出妖盟
    private exitBtnClick() {
        Utils.showConfirm({
            txt: '是否确认逐出军团',
            onConfirm: () => {
                GM.Network.SendMsg(11211, { otherUid: this.Data.playerBaseInfo.uid }, (proto, data: pb.SCResult) => {
                    if (data.code === 0) {
                        Utils.ShowTip(Utils.getText(150022));
                        GM.UIMgr.Close(this.node);
                    }
                }, this);
            },
            showCancel: true,
        })

    }
    // 转让妖盟
    private leaderChangeBtnClick() {
        // if (this.Data.myGuildBaseInfo.maxContribution < excel.Alliance_constant[28].Value1) {
        //   GM.PopTips(Utils.getText(631010).replace('%d', excel.Alliance_constant[28].Value1.toString()));
        //   return;
        // }
        Utils.showConfirm({
            txt: '是否确认转让团长',
            onConfirm: () => {
                GM.Network.SendMsg(11210, { otherUid: this.Data.playerBaseInfo.uid, positionId: 1 }, (proto, data: pb.SCResult) => {
                    if (data.code === 0) {
                        GM.UIMgr.Close(this.node);
                    }
                }, this);
            },
            showCancel: true,
        })
    }
    // 任命副盟主
    private assistantLeaderBtnClick() {
        // if (this.Data.myGuildBaseInfo.maxContribution < excel.Alliance_constant[29].Value1) {
        //   GM.PopTips(Utils.getText(631010).replace('%d', excel.Alliance_constant[29].Value1.toString()));
        //   return;
        // }
        GM.Network.SendMsg(11210, { otherUid: this.Data.playerBaseInfo.uid, positionId: 2 }, (proto, data: pb.ISCResult) => {
        }, this);
    }
    // 任命精英
    private eliteBtnClick() {
        // if (this.Data.myGuildBaseInfo.maxContribution < excel.Alliance_constant[30].Value1) {
        //   GM.PopTips(Utils.getText(631010).replace('%d', excel.Alliance_constant[30].Value1.toString()));
        //   return;
        // }
        GM.Network.SendMsg(11210, { otherUid: this.Data.playerBaseInfo.uid, positionId: 3 }, (proto, data: pb.ISCResult) => {
        }, this);
    }
    // 任命普通成员
    private memberBtnClick() {
        GM.Network.SendMsg(11210, { otherUid: this.Data.playerBaseInfo.uid, positionId: 4 }, (proto, data: pb.ISCResult) => {
        }, this);
    }

    private updateUI() {
        // const path = this.Data.playerBaseInfo.icon ? this.Data.playerBaseInfo.icon : excel.constant_constant[47].Value5;
        // Utils.setProfile(this.Icon, path);
        Utils.setSpriteFrame(this.Icon, this.Data.playerBaseInfo.icon);
        this.Name.string = this.Data.playerBaseInfo.name;
        this.Power.string = this.Data.playerBaseInfo.power.toString();
        this.PlayerLv.string = this.Data.playerBaseInfo.lv.toString();
        const { lv } = GM.player.guildSystem.guildBaseInfo;
        const { AssistantrNums, EliteNums } = excel.Alliance_AllianceHall[lv];
        // 该玩家职位
        const PlayerLeaderState = this.Data.myGuildBaseInfo.pos;

        const { assistantNum, eliteNum } = GM.player.guildSystem.guildBaseInfo;
        // 副盟主按钮文字修改
        this.AssistantLeaderLabel.string = this.assistant_format.replace('%d', assistantNum.toString()).replace('%d', AssistantrNums.toString());
        // 精英按钮文字修改
        this.ElisteLabel.string = this.elite_fomat.replace('%d', eliteNum.toString()).replace('%d', EliteNums.toString());
        // 有转让盟主权限时显示
        this.LeaderChangeBtn.getComponent(Button).interactable = GM.player.guildSystem.HavePermission(7);
        // 有任命副盟主权限 且 有剩余副盟主名额 且 该玩家当前不是副盟主 时显示
        if (GM.player.guildSystem.HavePermission(4) && AssistantrNums > assistantNum && PlayerLeaderState != 2) {
            this.AssistantLeaderBtn.getComponent(Button).interactable = true;
        } else {
            this.AssistantLeaderBtn.getComponent(Button).interactable = false;
        }
        // 有任命精英权限 且 有剩余精英名额 且 该玩家当前不是精英 时显示
        if (GM.player.guildSystem.HavePermission(5) && EliteNums > eliteNum && PlayerLeaderState != 3) {
            this.EliteBtn.getComponent(Button).interactable = true;
        } else {
            this.EliteBtn.getComponent(Button).interactable = false;
        }
        // 有任命成员权限 且 该玩家当前不是成员 时显示
        if (GM.player.guildSystem.HavePermission(12) && PlayerLeaderState != 4) {
            this.MemberBtn.getComponent(Button).interactable = true;
        } else {
            this.MemberBtn.getComponent(Button).interactable = false;
        }
    }
}


