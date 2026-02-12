import { _decorator, Button, color, Component, EditBox, instantiate, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIHome } from '../Home/UIHome';
const { ccclass, property } = _decorator;

@ccclass('UIGuildList')
export class UIGuildList extends Component {
    // private CloseBtn: Node;
    // private BackBtn: Node;
    private Content: Node;
    private SearchEdit: EditBox;
    private SearchBtn: Node;
    private CreatBtn: Node;
    private RandomBtn: Node;
    private Data: pb.ISCGetGuildList;

    protected onLoad(): void {
        // this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        // this.BackBtn = this.node.getChildByPath('bg/btn_exit');
        this.Content = this.node.getChildByPath('bg/ScrollView/view/content');
        this.SearchEdit = this.node.getChildByPath('bg/EditBox').getComponent(EditBox);
        this.SearchBtn = this.node.getChildByPath('bg/btn_search');
        this.CreatBtn = this.node.getChildByPath('bg/btn_Create');
        this.RandomBtn = this.node.getChildByPath('bg/btn_RandomlyJoin');
        // this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        // this.BackBtn.on(Button.EventType.CLICK, this.backBtnClick, this);
        this.SearchBtn.on(Button.EventType.CLICK, this.serchBtnClick, this);
        this.CreatBtn.on(Button.EventType.CLICK, this.creatBtnClick, this);
        this.RandomBtn.on(Button.EventType.CLICK, this.randomBtnClick, this);
        this.Data = this.node.getComponent(UIComponent).arg.data;

        this.Data.guildRankInfoList.splice(excel.Alliance_constant[32].Value1);
        this.Data.guildRankInfoList.sort((a, b) => b.exp - a.exp);
        this.updateUI();
        GM.EventMgr.Listen([11201], () => {
            GM.Network.SendMsg(11218, { uid: GM.player.playerInfo.uid }, (proto: number, data: any) => {
                if (data.code === 0 || data.code === 1025) {
                    this.Data = data;
                    this.updateUI();
                }
            }, this);

        }, this);

        GM.EventMgr.Listen([105], () => {
            if (GM.player.guildSystem.JoinInGuild()) {
                GM.UIMgr.Close(this.node);
                Utils.ShowTip(Utils.getText(150003));
                GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).joinGuild();
            }
        }, this);
        GM.EventMgr.Listen([103], (_, data: any) => {
            if (data.state === 11218) {
                GM.Network.SendMsg(11218, { uid: GM.player.playerInfo.uid }, (proto: number, data: any) => {
                    if (data.code === 0 || data.code === 1025) {
                        this.Data = data;
                        this.updateUI();
                    }
                }, this);
            }
        }, this);
    }

    private closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    private backBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    private serchBtnClick() {
        const guildId = this.SearchEdit.string.trim();
        const regex = /^[0-9]+$/;
        if (!regex.test(guildId)) {
            Utils.ShowTip(Utils.getText(150018));
            return;
        }
        GM.Network.SendMsg(11209, { guildId }, (proto: number, data: pb.ISCSearchGuildByGuildId) => {
            if (data.code == 0) {
                this.openInfo(data.guildRankInfo);
            } else {
                Utils.ShowTip(Utils.getText(150017));
            }
        }, this);

    }

    private randomBtnClick() {
        let guildBaseInfo = GM.player.guildSystem.guildPlayerSelfInfo.guildPlayerInfo.myGuildBaseInfo;
        if (guildBaseInfo.frontExitGuildTime as number > 0) {
            if (this.residueTime(guildBaseInfo.frontExitGuildTime as number) >= 0) {
                Utils.ShowTip(Utils.getText(150001).replace('%d', `${this.residueTime(guildBaseInfo.frontExitGuildTime as number)}`));
                return;
            }
        }
        GM.Network.SendMsg(11202, { uid: GM.player.playerInfo.uid }, (proto: number, data: pb.ISCResult) => {
            if (data.code == 0) {
                GM.UIMgr.Close(this.node);
                Utils.ShowTip(Utils.getText(150003));
                GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).joinGuild();
                // Utils.showConfirm({
                //     txt: Utils.getText(633032).replace('%s', GM.player.guildSystem.guildBaseString.name),
                //     onConfirm: () => {
                //         GM.UIMgr.Open(UIEnum.UIGuildMain);
                //     },
                //     showCancel: true,
                // });
            } else {
                Utils.ShowTip(Utils.getText(150016));
            }
        }, this);
    }

    private creatBtnClick() {
        GM.UIMgr.Open(UIEnum.UIGuildCreate);
    }

    private updateUI() {
        this.Content.children.forEach(item => item.active = false);
        for (let i = 0; i < this.Data.guildRankInfoList.length; i++) {
            let config = this.Data.guildRankInfoList[i];
            let temp = this.Content.children[i];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }
            temp.active = true;

            temp.getChildByPath('GuildName').getComponent(Label).string = config.name;
            temp.getChildByPath('GuildLevel/GuildLv').getComponent(Label).string = `${config.lv}`;
            temp.getChildByPath('Head/GuildLeader').getComponent(Label).string = config.leaderName;
            temp.getChildByPath('Head/levelBg/Label').getComponent(Label).string = config.mainLv.toString();
            let hallConfig = excel.Alliance_AllianceHall[config.lv];
            temp.getChildByPath('GuildPeoples/Layout/number').getComponent(Label).string = `${config.memberNum}/${hallConfig.MemberNums}`;
            temp.getChildByPath('GuildPeoples/Layout/number').getComponent(Label).color = config.memberNum >= hallConfig.MemberNums ? color('#B7566A') : color('#309E22');
            temp.getChildByPath('GuildPeoples/Layout/peopleIcon').getComponent(Sprite).color = config.memberNum >= hallConfig.MemberNums ? color('#B7566A') : color('#309E22');
            // let rankIcon = temp.getChildByPath('RankingNum');
            let rankLabel = temp.getChildByPath('RankNumber');
            // rankIcon.active = false;
            rankLabel.active = false;
            rankLabel.active = true;
            rankLabel.getComponent(Label).string = (i + 1).toString();
            // if (i + 1 <= 3) {
            //     rankIcon.active = true;
            //     Utils.setSpriteFrame(rankIcon.getComponent(Sprite), `Common_img/Icon_Trophy0${i + 1}`);
            // } else {
            //     rankLabel.active = true;
            //     rankLabel.getComponent(Label).string = (i + 1).toString();
            // }

            let flagConfig = excel.Alliance_Flag[config.flag];
            if (flagConfig.GuildRes) {
                Utils.setSpriteFrame(temp.getChildByPath('Guildflag').getComponent(Sprite), flagConfig.GuildRes);
            }
            if (config.isApply) {
                temp.getChildByPath('Button').getChildByPath('no').active = true;
                temp.getChildByPath('Button').getComponent(Button).interactable = false;
            } else {
                temp.getChildByPath('Button').getChildByPath('no').active = false;
                temp.getChildByPath('Button').getComponent(Button).interactable = true;
            }
            temp.getChildByPath('Button').off(Button.EventType.CLICK);
            temp.getChildByPath('Button').on(Button.EventType.CLICK, () => {
                if (GM.player.guildSystem && GM.player.guildSystem.guildPlayerSelfInfo) {
                    let guildBaseInfo = GM.player.guildSystem.guildPlayerSelfInfo.guildPlayerInfo.myGuildBaseInfo;
                    if (guildBaseInfo.frontExitGuildTime as number > 0) {
                        if (this.residueTime(guildBaseInfo.frontExitGuildTime as number) >= 0) {
                            Utils.ShowTip(Utils.getText(150001).replace('%d', `${this.residueTime(guildBaseInfo.frontExitGuildTime as number)}`));
                            return;
                        }
                    }
                }

                if (config.memberNum == excel.Alliance_AllianceHall[config.lv].MemberNums) {
                    Utils.ShowTip(Utils.getText(150002));
                    return
                }
                GM.Network.SendMsg(11201, { guildId: config.guildId }, (proto: number, data: pb.SCResult) => {
                    if (data.code === 0) {
                        GM.UIMgr.Close(this.node);
                        GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).joinGuild();
                        Utils.ShowTip(Utils.getText(150003));
                    }
                }, this);
            }, this);
            temp.off(Button.EventType.CLICK);
            temp.on(Button.EventType.CLICK, () => this.openInfo(config), this);
        }
    }

    openInfo(Info: pb.It_GuildRankInfo) {

        GM.Network.SendMsg(11214, { guildId: Info.guildId }, (proto: number, data: pb.ISCGetGuildMemberListAndNotice) => {
            if (data.code != 0) {
                //Utils.ErrorTip(data.code);
                return;
            }
            GM.UIMgr.Open(UIEnum.UIGuildApply, { Result: data, Info } as any);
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


