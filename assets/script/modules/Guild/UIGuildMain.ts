import { _decorator, Button, Component, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils from '../../../GM/Utils/Utils';
import { ShowTabData } from '../Common/ShowTab/UIShowTab';
import { UIHome } from '../Home/UIHome';
import { UIRuleUIArg } from '../agreement/UIRule';
import { UIShowTabChatData } from '../Chat/UIShowTabChat';
const { ccclass, property } = _decorator;

/**军团主界面 */
@ccclass('UIGuildMain')
export class UIGuildMain extends Component {
    /**军团大厅 */
    private guildHallBtn: Node = null;
    /**荣耀战场 */
    private honorBattlegroundBtn: Node = null;
    /**异域挑战 */
    private otherLandChangeBtn: Node = null;
    /**军团商店 */
    private guildShopBtn: Node = null;
    /**任务大厅 */
    private taskLobbyBtn: Node = null;
    /**每日一刀 */
    private oneDayKnifeBtn: Node = null;
    /**军团捐献 */
    private guildDonateBtn: Node = null;
    /**军团申请(团长可看) */
    private guildApplyBtn: Node = null;
    /**军团排行(团长可看) */
    private guildRankBtn: Node = null;

    private guildChatBtn: Node = null;
    private tipBtn: Node = null;
    private guildIconBtn: Node = null;
    private guildNameLab: Label = null;
    private lvLab: Label = null;
    private peopleNumLab: Label = null;
    private flag: Sprite = null;
    private rankNum: Label;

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
        this.guildHallBtn = utils.getObj('fuc_Hall', this.node);
        this.honorBattlegroundBtn = utils.getObj('fuc_honorBattleground', this.node);
        this.otherLandChangeBtn = utils.getObj('fuc_boss', this.node);
        this.guildShopBtn = utils.getObj('fuc_shop', this.node);
        this.taskLobbyBtn = utils.getObj('fuc_task', this.node);
        this.oneDayKnifeBtn = utils.getObj('fuc_limitshop', this.node);
        this.guildDonateBtn = utils.getObj('fuc_donate', this.node);
        this.guildChatBtn = utils.getObj('guildChat', this.node);
        this.tipBtn = utils.getObj('Layer/btn_guild/tipBtn', this.node);
        this.guildIconBtn = utils.getObj('Layer/btn_guild/flag', this.node);
        this.guildNameLab = utils.getObj('Layer/btn_guild/GuildName', this.node, Label);
        this.lvLab = utils.getObj('Layer/btn_guild/flag/icon/guildLevel', this.node, Label);
        this.peopleNumLab = utils.getObj('Layer/btn_guild/GuildNum/Label', this.node, Label);
        this.guildApplyBtn = utils.getObj('Layer/btn_ApplicationList', this.node);
        this.guildRankBtn = utils.getObj('Layer/btn_Rank', this.node);
        this.flag = utils.getObj('Layer/btn_guild/flag', this.node, Sprite);
        this.rankNum = utils.getObj('Layer/btn_Rank/Label', this.node, Label);
    }

    initEvent() {
        this.onComonUIClick(this.guildHallBtn, UIEnum.UIGuildHall);
        this.onComonUIClick(this.guildShopBtn, UIEnum.UIGuildShop);
        this.onComonUIClick(this.taskLobbyBtn, UIEnum.UIGuildTask);
        this.onComonUIClick(this.guildApplyBtn, UIEnum.UIGuildApplicationList);
        this.onComonUIClick(this.guildIconBtn, UIEnum.UIGuildHall);
        this.onComonUIClick(this.guildDonateBtn, UIEnum.UIGuildDonate);

        this.otherLandChangeBtn.on(Button.EventType.CLICK, this.otherLandChangeBtnClick, this);
        this.oneDayKnifeBtn.on(Button.EventType.CLICK, this.oneDayKnifeBtnBtnClick, this);
        this.guildRankBtn.on(Button.EventType.CLICK, this.guildRankBtnBtnClick, this);
        this.guildChatBtn.on(Button.EventType.CLICK, this.chatBtnClick, this);
        this.tipBtn.on(Button.EventType.CLICK, this.showTips, this);

        GM.EventMgr.Listen([11204, 11219, 11208, 11207,], () => { this.showUI() }, this);
        GM.EventMgr.Listen(["player.guildSystem.guildBaseInfo.lv"], () => { this.showUI() }, this);
        GM.EventMgr.Listen([11211], () => {
            if (!GM.player.guildSystem.JoinInGuild()) {
                GM.UIMgr.Close(this.node);
                // Utils.ShowTip(Utils.getText(150003));
                GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).outGuild();
            }
        }, this);
    }

    showTips() {
        GM.UIMgr.Open(UIEnum.UIRule, {
            text: excel.Message_mes[130002].message_zh_CN,
            title: excel.Message_mes[120002].message_zh_CN
        } as UIRuleUIArg)
    }

    onComonUIClick(node: Node, uienum: { name: string, prefab: string }, data?: any) {
        node.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(uienum, data);
        }, this);
    }

    chatBtnClick() {
        // let data: ShowTabData = {
        //     titleNames: ['招募', '跨服', '私聊', '军团', '组队'],
        //     tabNames: ['招募', '跨服', '私聊', '军团', '组队'],
        //     views: [UIEnum.UIChatParticulars],
        //     defaultSelectTabIndex: 1,
        //     otherData: null
        // };
        // GM.UIMgr.Open(UIEnum.UIShowTab, data as any);
        let strArr = ['招募', '配置求助', '跨服', '私聊', '仙盟', '赛季', '联盟']
        let guildLock = GM.player.guildSystem.guildBaseInfo.guildId ? true : false
        let lock = [false, false, true, true, guildLock, false, false]
        let newData: UIShowTabChatData = {
            index: 2,//索引，从0开始
            titleNames: strArr,
            isLock: lock,//是否锁定ta
            otherData: null,
        }
        // GM.UIMgr.Open(UIEnum.UIShowTab, data as any);
        GM.UIMgr.Open(UIEnum.UIShowTabChat, newData as any);
    }

    otherLandChangeBtnClick() {
        // if (GM.player.guildSystem.JoinInGuildToday()) {
        //     Utils.ShowTip(Utils.getText(150020));
        //     return;
        // }
        if (GM.player.guildSystem.guildBaseInfo.lv < excel.Alliance_constant[44].Value1) {
            Utils.ShowTip(Utils.getText(150024).replace('%d', excel.Alliance_constant[44].Value1.toString()))
            return;
        }
        GM.UIMgr.Open(UIEnum.UIGuildBoss);
    }

    oneDayKnifeBtnBtnClick() {
        if (GM.player.guildSystem.JoinInGuildToday()) {
            Utils.ShowTip(Utils.getText(150020));
            return;
        }
        if (GM.player.guildSystem.guildBaseInfo.lv < excel.Alliance_constant[43].Value1) {
            Utils.ShowTip(Utils.getText(150024).replace('%d', excel.Alliance_constant[43].Value1.toString()))
            return;
        }
        GM.UIMgr.Open(UIEnum.UIGuildGem);
    }

    guildRankBtnBtnClick() {
        GM.Network.SendMsg(11206, { uid: GM.player.playerInfo.uid }, (proto: number, data: pb.ISCGuildRank) => {
            if (data.code == 0) {
                GM.UIMgr.Open(UIEnum.UIGuildRank, data as any);
            }
        }, this);
    }


    showUI() {
        let guildSys = GM.player.guildSystem;
        let lvConfig = excel.Alliance_AllianceHall[guildSys.guildBaseInfo.lv];
        let flagConfig = excel.Alliance_Flag[guildSys.guildBaseInfo.flag];
        Utils.setSpriteFrame(this.flag, flagConfig?.GuildRes);
        this.guildNameLab.string = guildSys.guildBaseString.name;
        this.lvLab.string = guildSys.guildBaseInfo.lv.toString();
        this.peopleNumLab.string = `${guildSys.guildBaseInfo.memberNum}/${lvConfig?.MemberNums}`;

        let isLeader = (guildSys?.guildPlayerSelfInfo?.guildPlayerInfo?.myGuildBaseInfo?.pos || 0) == 1;
        this.setLeaderUI(isLeader);
        // this.rankNum.string = guildSys.guildBaseInfo.rank.toString();

        this.otherLandChangeBtn.getChildByPath('no').active = GM.player.guildSystem.guildBaseInfo.lv < excel.Alliance_constant[44].Value1;
        this.oneDayKnifeBtn.getChildByPath('no').active = GM.player.guildSystem.guildBaseInfo.lv < excel.Alliance_constant[43].Value1;
    }

    setLeaderUI(isLeader: boolean) {
        this.guildApplyBtn.active = isLeader;
    }
}


