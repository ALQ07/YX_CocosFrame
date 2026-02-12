import { _decorator, Button, Component, Label, Node, Sprite } from 'cc';
import GM from 'db://assets/GM/GM';
import { pb } from 'db://assets/GM/Protobuf/pb';
import Utils from 'db://assets/GM/Utils/Utils';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { OtherEquipWear } from '../Equipment/OtherEquipWear';
const { ccclass, property } = _decorator;

@ccclass('UIPlayerInfoTip')
export class UIPlayerInfoTip extends Component {
    private CloseBtn: Node = null;
    private BlockBtn: Node = null;
    private CopyBtn: Node = null;
    private AddFriend: Node = null;
    private AttackTxt: Label = null;
    private CustomsTxt: Label = null;
    private HeadIcon: Sprite = null;
    private PlayerLv: Label = null;
    private PlayerName: Label = null;
    private PlayerUid: Label = null;
    private GuildIcon: Sprite = null;
    private GuildLv: Label = null;
    private GuildName: Label = null;
    private GuildUid: Label = null;
    private CopyGuildUidBtn: Node = null;
    private Guild: Node = null;
    private DeleteFriend: Node = null;

    private Data: any;
    protected onLoad(): void {
        this.Data = this.node.getComponent(UIComponent).arg;
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.BlockBtn = this.node.getChildByPath('bg/btngroup/btn_lahei');
        this.AddFriend = this.node.getChildByPath('bg/btngroup/btn_haoyou');
        this.CopyBtn = this.node.getChildByPath('bg/Number/btn_copy');
        this.AttackTxt = this.node.getChildByPath('bg/ScrollView/view/content/bg/Attack/attack').getComponent(Label);
        this.CustomsTxt = this.node.getChildByPath('bg/ScrollView/view/content/bg/Attack/customs').getComponent(Label);

        this.HeadIcon = this.node.getChildByPath('bg/Head/HeadBG/headIcon').getComponent(Sprite);
        this.PlayerLv = this.node.getChildByPath('bg/Head/levelBg/Label').getComponent(Label);
        this.PlayerName = this.node.getChildByPath('bg/Head/nameLab').getComponent(Label);
        this.PlayerUid = this.node.getChildByPath('bg/Number/num').getComponent(Label);

        this.Guild = this.node.getChildByPath('bg/ScrollView/view/content/bg2');
        this.GuildIcon = this.node.getChildByPath('bg/ScrollView/view/content/bg2/guild/have/flag').getComponent(Sprite);
        this.GuildLv = this.node.getChildByPath('bg/ScrollView/view/content/bg2/guild/have/Name/lv').getComponent(Label);
        this.GuildName = this.node.getChildByPath('bg/ScrollView/view/content/bg2/guild/have/Name/name').getComponent(Label);
        this.GuildUid = this.node.getChildByPath('bg/ScrollView/view/content/bg2/guild/have/Uid/uid').getComponent(Label);
        this.CopyGuildUidBtn = this.node.getChildByPath('bg/ScrollView/view/content/bg2/guild/have/Uid/copyBtn')
        this.DeleteFriend = this.node.getChildByPath('bg/btngroup/btn_shanchu');

        this.CloseBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
        this.CopyBtn.on(Button.EventType.CLICK, this.uidCopyBtnClick, this);
    }
    start() {
        this.updatePlayer();
    }

    // 更新人物信息
    updatePlayer() {
        const player = this.Data;
        Utils.setSpriteFrame(this.HeadIcon, player.icon);
        this.PlayerLv.string = player.level.toString();
        this.PlayerName.string = player.playerName;
        this.PlayerUid.string = player.uid.toString();
        this.AttackTxt.string = player.power.toString();
        this.AddFriend.active = false;
        GM.Network.SendMsg(11900, { uid: player.uid }, (proto: number, data: any) => {
            let sceneConfig = excel.Scene_Scene[data.otherPlayer.playerInfo.battleIndex];
            this.CustomsTxt.string = `${sceneConfig.scene_order}.${sceneConfig.Scene_name}`;
            if (data.otherPlayer.guildInfo) {
                this.Guild.active = true;
                Utils.setSpriteFrame(this.GuildIcon, data.otherPlayer.guildInfo.guildIcon);
                this.GuildLv.string = `${data.otherPlayer.guildInfo.guildLv}级`;
                this.GuildName.string = data.otherPlayer.guildInfo.guildName;
                this.GuildUid.string = data.otherPlayer.guildInfo.guildId.toString()
            } else {
                this.Guild.active = false;
            }
            this.node.getChildByPath('bg/EquipList').getComponent(OtherEquipWear).initdata(data.otherPlayer);
            const isFriend = data.otherPlayer.playerInfo.IsFriend;
            const IsLaBlack = data.otherPlayer.playerInfo.IsLaBlack;
            this.AddFriend.active = isFriend === 0;  // 仅非好友时显示按钮
            this.DeleteFriend.active = isFriend !== 0;  // 好友时显示删除按钮
            this.BlockBtn.on(Button.EventType.CLICK, () => {
                if (IsLaBlack === 1) {
                    Utils.ShowTip(Utils.getText(110005));
                    GM.UIMgr.Close(this.node);
                    return;
                }
                GM.Network.SendMsg(11902, { uid: [this.Data.uid], operator: 1 }, (proto, data: any) => {
                    if (data.code === 0) {
                        Utils.ShowTip(Utils.getText(110005));
                        GM.UIMgr.Close(this.node);
                    } else {
                        Utils.ShowTip(Utils.getText(110005));
                        GM.UIMgr.Close(this.node);
                    }
                }, null);
            })
            if (isFriend === 0) {
                this.AddFriend.on(Button.EventType.CLICK, () => {
                    if (IsLaBlack === 1) {
                        Utils.ShowTip(Utils.getText(110005));
                        return;
                    }
                    GM.Network.SendMsg(11500, {
                        fUid: this.Data.uid
                    }, (proto: number, data: any) => {
                        Utils.ShowTip(Utils.getText(110003));
                    }, null);
                }, this);
            }
            this.DeleteFriend.on(Button.EventType.CLICK, () => {
                GM.Network.SendMsg(11506, {
                    fUid: [this.Data.uid]
                }, (proto: number, data: any) => {
                    Utils.ShowTip('删除成功');
                    GM.UIMgr.Close(this.node);
                }, null);
            }, this);
            this.CopyGuildUidBtn.on(Button.EventType.CLICK, () => {
                GM.SDKMgr.System.Clipboard(this.GuildUid.string);
                Utils.ShowTip('复制成功');
            })
        }, null);

    }


    uidCopyBtnClick() {
        GM.SDKMgr.System.Clipboard(this.Data.uid.toString());
        Utils.ShowTip('复制成功');
    }

}


