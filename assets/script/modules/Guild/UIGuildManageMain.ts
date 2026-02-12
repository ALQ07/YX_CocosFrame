import { _decorator, Button, Component, Label, Node, Sprite, Toggle } from 'cc';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIGuildMain } from './UIGuildMain';
import { UIHome } from '../Home/UIHome';
const { ccclass, property } = _decorator;
/**军团大厅管理界面 */
@ccclass('UIGuildManageMain')
export class UIGuildManageMain extends Component {
    private closeBtn: Node = null;
    private copyBtn: Node = null;
    private exitGuildBtn: Node = null;
    private nameChangeBtn: Node = null;
    private manifestoChangeBtn: Node = null;
    private noticeChangeBtn: Node = null;
    private applyNode: Node = null;
    private CanRandJoinToggle: Toggle = null;

    private guildNameLab: Label = null;
    private lvLab: Label = null;
    private idLab: Label = null;
    private manifestoLab: Label = null;
    private noticeLab: Label = null;

    private flagIcon: Sprite = null;

    protected onLoad(): void {
        this.initNode();
        this.initEvent();
    }

    start() {
        this.showUI();
    }

    update(deltaTime: number) { }

    initNode() {
        let utils = CocosUtils.getInstance();
        this.closeBtn = utils.getObj('bg/btn_close', this.node);
        this.copyBtn = utils.getObj('bg/Back_I05_CM/GuildInformation/GuildNumber/btn_copy', this.node);
        this.exitGuildBtn = utils.getObj('bg/exitBtn', this.node);
        this.flagIcon = utils.getObj('bg/Back_I05_CM/GuildInformation/flag', this.node, Sprite);
        this.nameChangeBtn = utils.getObj('bg/Back_I05_CM/GuildInformation/btn_ChangeName', this.node);
        this.manifestoChangeBtn = utils.getObj('bg/Back_I05_CM/GuildInformation/GuildManifesto/change', this.node);
        this.noticeChangeBtn = utils.getObj('bg/Back_I05_CM/GuildInformation/GuildNotice/change', this.node);
        this.applyNode = utils.getObj('bg/apply', this.node);
        this.CanRandJoinToggle = utils.getObj('bg/apply/Toggle', this.node).getComponent(Toggle);

        this.manifestoLab = utils.getObj('bg/Back_I05_CM/GuildInformation/GuildManifesto/ScrollView/view/content/item', this.node, Label);
        this.noticeLab = utils.getObj('bg/Back_I05_CM/GuildInformation/GuildNotice/ScrollView/view/content/item', this.node, Label);
        this.guildNameLab = utils.getObj('bg/Back_I05_CM/GuildInformation/name', this.node, Label);
        this.lvLab = utils.getObj('bg/Back_I05_CM/GuildInformation/level', this.node, Label);
        this.idLab = utils.getObj('bg/Back_I05_CM/GuildInformation/GuildNumber/num', this.node, Label);
    }

    initEvent() {
        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this);
        this.copyBtn.on(Button.EventType.CLICK, () => {
            Utils.ShowTip(Utils.getText(150012));
            GM.SDKMgr.System.Clipboard(this.idLab.string);
        }, this);
        this.exitGuildBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11213, {}, (proto, data: any) => {
                if (data.code == 0) {
                    Utils.ShowTip(Utils.getText(150021));
                    GM.UIMgr.CloseAllUI3();
                    GM.UIMgr.Close(GM.UIMgr.FindByClass(UIGuildMain));
                    GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(2);
                    GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).exitGuild();
                }
            }, this);
        }, this);

        this.nameChangeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIGuildChangeContent, 0 as any);
        }, this);

        this.manifestoChangeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIGuildChangeContent, 2 as any);
        }, this);

        this.noticeChangeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIGuildChangeContent, 1 as any);
        }, this);

        this.CanRandJoinToggle.node.on('toggle', this.sendConfig, this);

        GM.EventMgr.Listen([11204, 11219, 11208, 11207,], () => { this.showUI() }, this);
    }

    showUI() {
        Utils.setSpriteFrame(this.flagIcon, '');
        let guildSys = GM.player.guildSystem;
        this.guildNameLab.string = guildSys.guildBaseString.name;
        this.lvLab.string = guildSys.guildBaseInfo.lv.toString();
        this.idLab.string = guildSys.guildBaseInfo.guildId.toString();
        this.manifestoLab.string = guildSys.guildBaseString.declaration;
        this.noticeLab.string = guildSys.guildBaseString.notice;

        this.setLeaderUI((guildSys?.guildPlayerSelfInfo?.guildPlayerInfo?.myGuildBaseInfo?.pos || 0) == 1);
    }

    setLeaderUI(isLeader: boolean) {
        this.applyNode.active = isLeader;
        this.nameChangeBtn.active = isLeader;
        this.manifestoChangeBtn.active = isLeader;
        this.noticeChangeBtn.active = isLeader;
        this.CanRandJoinToggle.isChecked = GM.player.guildSystem.guildBaseInfo.canRandJoin == 1;
    }

    sendConfig() {
        let Config = {
            canRangJoin: this.CanRandJoinToggle.isChecked ? 1 : 0,
            minTitleId: 0,
            isPowerRank: 0
        }
        GM.Network.SendMsg(11203, Config, () => {
        }, this);
    }
}


