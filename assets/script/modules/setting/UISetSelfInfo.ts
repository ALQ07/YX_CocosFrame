import { _decorator, Button, Component, EditBox, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { ShowTabData, ShowTabView } from '../Common/ShowTab/UIShowTab';
const { ccclass, property } = _decorator;

@ccclass('UISetSelfInfo')
export class UISetSelfInfo extends Component implements ShowTabView {
    //Base
    private HeadIcon: Sprite;
    private TitleIcon: Sprite;
    private Lv: Label;
    private IconChangeBtn: Node;
    private SxyIcon: Sprite;
    private Name: Label;
    private NameChangeBtn: Node;
    private UID: Label;
    private UIDCopyBtn: Node;
    //Attack
    private Attack: Label;
    private Customs: Label;
    //Guild
    private GuildHave: Node;
    private GuildFlag: Sprite;
    private GuildName: Label;
    private GuildLv: Label;
    private GuildUID: Label;
    private GuildUIDCopyBtn: Node;
    private GuildNo: Node;
    private GuildLine: Node;
    //cdk
    private CdkEditBox: EditBox;
    private CdkBtn: Node;
    //serve
    private ServeNode: Node;
    private ServeserviceBtn: Node;
    private ServeQQBtn: Node;
    private ServeLoginBtn: Node;
    private ShareBtn: Node;
    private ServeExit: Node;
    private ServeSelectionBtn: Node;

    protected onLoad(): void {
        this.HeadIcon = this.node.getChildByPath('Base/Head/Mask/icon').getComponent(Sprite);
        // this.TitleIcon = this.node.getChildByPath('Base/Head/titleIcon').getComponent(Sprite);
        this.Lv = this.node.getChildByPath('Base/Head/lvBg/lv').getComponent(Label);
        this.IconChangeBtn = this.node.getChildByPath('Base/Head/changeBtn');
        this.SxyIcon = this.node.getChildByPath('Base/Name/sex').getComponent(Sprite);
        this.Name = this.node.getChildByPath('Base/Name/name').getComponent(Label);
        this.NameChangeBtn = this.node.getChildByPath('Base/Name/changeBtn');
        this.UID = this.node.getChildByPath('Base/Uid/uid').getComponent(Label);
        this.UIDCopyBtn = this.node.getChildByPath('Base/Uid/copyBtn');

        this.Attack = this.node.getChildByPath('bg/Attack/attack').getComponent(Label);
        this.Customs = this.node.getChildByPath('bg/Attack/customs').getComponent(Label);

        this.GuildHave = this.node.getChildByPath('bg2/guild/have');
        this.GuildFlag = this.node.getChildByPath('bg2/guild/have/flag').getComponent(Sprite);
        this.GuildName = this.node.getChildByPath('bg2/guild/have/Name/name').getComponent(Label);
        this.GuildLv = this.node.getChildByPath('bg2/guild/have/Name/lv').getComponent(Label);
        this.GuildUID = this.node.getChildByPath('bg2/guild/have/Uid/uid').getComponent(Label);
        this.GuildUIDCopyBtn = this.node.getChildByPath('bg2/guild/have/Uid/copyBtn');
        this.GuildNo = this.node.getChildByPath('bg2/guild/no');
        this.GuildLine = this.node.getChildByPath('bg2/line');

        this.CdkEditBox = this.node.getChildByPath('bg-001/cdk/EditBox').getComponent(EditBox);
        this.CdkBtn = this.node.getChildByPath('bg-001/cdk/btn');

        this.ServeNode = this.node.getChildByPath('bg3/serve/serve');
        this.ServeserviceBtn = this.node.getChildByPath('bg3/serve/serve/service');
        this.ServeQQBtn = this.node.getChildByPath('bg3/serve/serve/qq');
        this.ServeExit = this.node.getChildByPath('bg3/serve/login/exit');
        this.ServeSelectionBtn = this.node.getChildByPath('bg3/serve/login/selection');
        this.ShareBtn = this.node.getChildByPath('bg3/serve/login/share');

        this.IconChangeBtn.on(Button.EventType.CLICK, this.headChangeBtnClick, this);
        this.NameChangeBtn.on(Button.EventType.CLICK, this.nameChangeBtnClick, this);
        this.UIDCopyBtn.on(Button.EventType.CLICK, this.uidCopyBtnClick, this);
        this.GuildUIDCopyBtn.on(Button.EventType.CLICK, this.guildUIDCopyBtnClick, this);
        this.ServeserviceBtn.on(Button.EventType.CLICK, this.severServceBtnClick, this);
        this.ServeQQBtn.on(Button.EventType.CLICK, this.serveQQBtnClikc, this);
        this.ServeExit.on(Button.EventType.CLICK, this.serveExitBtnClikc, this);
        this.ServeSelectionBtn.on(Button.EventType.CLICK, this.serveSelectionBtnClikc, this);
        this.ShareBtn.on(Button.EventType.CLICK, this.shareBtnClick, this);
        GM.EventMgr.Listen([11901], (_, data: any) => {
            if (data.code == 0) {
                this.updateUI();
            }
        }, this);
    }

    headChangeBtnClick() {
        //TODO:打开头像页面
        let data: ShowTabData = {
            titleNames: '个人信息',
            tabNames: ['头像', '头像框', '聊天框', '称号'],
            views: [null, null, null, UIEnum.UISettingTitle],
            defaultSelectTabIndex: 3,
            otherData: null
        };
        GM.UIMgr.Open(UIEnum.UIShowTab, data as any);
    }

    nameChangeBtnClick() {
        //TODO:打开名字设置页面
        GM.UIMgr.Open(UIEnum.UIChangeSelfInfo);
    }

    uidCopyBtnClick() {
        GM.SDKMgr.System.Clipboard(this.UID.string);
        Utils.ShowTip('复制成功');
    }

    guildUIDCopyBtnClick() {
        GM.SDKMgr.System.Clipboard(this.GuildUID.string);
        Utils.ShowTip('复制成功');
    }

    cdkBtnClick() {
        //TODO:发送兑换协议，成功后清除输入框
    }

    severServceBtnClick() {
        //TODO:打开客服
    }

    serveQQBtnClikc() {
        //TODO:打开QQ
    }

    serveExitBtnClikc() {
        //TODO:发送退出登录
    }

    serveSelectionBtnClikc() {
        //TODO:退出登录进入选服
    }

    changeView(tabName: string) {
        this.updateUI();
    }

    shareBtnClick() {
        GM.Network.SendMsg(13000, { uid: GM.player.playerInfo.uid }, (proto: number, data2: any) => {
            if (data2.code == 0) {
                GM.UIMgr.Open(UIEnum.UIShare, { PlayerInfo: data2.shareInfo, ShowBtn: true } as any);
            }
        }, this)
    }

    updateUI() {
        this.updateBase();
        this.updateAttack();
        this.updateGuild();
    }

    updateBase() {
        let player = GM.player.playerInfo;
        Utils.setSpriteFrame(this.HeadIcon, player.icon);
        this.Lv.string = player.level.toString();
        this.UID.string = player.uid.toString();
        this.Name.string = player.name;
        let power = GM.player.attrMap[102].value ? GM.player.attrMap[102].value : 0;
        this.Attack.string = Utils.GetBigNumTxt(power);
    }

    updateAttack() {
        let player = GM.player.playerInfo;
        let checkPoint = GM.player.checkPoint;
        // this.Attack.string = player.power.toString();
        let sceneID = Object.values(excel.Scene_Scene)[0].Scene_id;

        if (!checkPoint.ordinary || checkPoint.ordinary.IsEmpty()) {
            sceneID = Object.values(excel.Scene_Scene)[0].Scene_id;
        } else {
            Object.values(excel.Scene_Scene).some(item => {
                if (checkPoint.ordinary.Get(item.Scene_id).progress == 0) {
                    sceneID = item.Scene_id;
                    return true;
                }
                return false;
            });
            if (sceneID == 0) {//在关卡map中没有找到意思已经全部打完了
                sceneID = Object.values(excel.Scene_Scene)[Object.values(excel.Scene_Scene).length - 1].Scene_id;
            }
        }
        let sceneConfig = excel.Scene_Scene[sceneID];
        this.Customs.string = `${sceneConfig.scene_order}.${sceneConfig.Scene_name}`;
    }

    updateGuild() {
        let guildSystem = GM.player.guildSystem;
        let guildId = guildSystem?.guildBaseInfo?.guildId as number || 0;
        if (guildId) {
            this.GuildHave.active = true;
            this.GuildNo.active = false;
            this.GuildLine.active = true;

            let flagConfig = excel.Alliance_Flag[guildSystem.guildBaseInfo.flag];
            Utils.setSpriteFrame(this.GuildFlag, flagConfig.GuildRes);
            this.GuildName.string = guildSystem.guildBaseString.name;
            this.GuildUID.string = guildSystem.guildBaseInfo.guildId.toString();
            this.GuildLv.string = guildSystem.guildBaseInfo.lv.toString() + '级';
        } else {
            this.GuildNo.active = true;
            this.GuildHave.active = false
            this.GuildLine.active = false;
        }
    }
}