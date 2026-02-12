import { _decorator, Button, color, Color, Component, EditBox, instantiate, Label, Node, ProgressBar, RichText, Sprite, Toggle } from 'cc';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils from '../../../GM/Utils/Utils';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { HeadHandler } from '../Friend/HeadHandler';
import { pb } from '../../../GM/Protobuf/pb';
import { playerData } from '../PlayerInfo/UIPlayerInfoTip';
const { ccclass, property } = _decorator;
/**军团大厅界面 */
@ccclass('UIGuildHall')
export class UIGuildHall extends Component {
    private backBtn: Node = null;
    /**说明按钮 */
    private tipBtn: Node = null;
    private manageBtn: Node = null;
    private toggleGroup: Node = null;
    private detailsView: Node = null;
    private detailsContent: Node = null;

    private historyView: Node = null;
    private historyContent: Node = null;
    private saveHistoryNumLab: Label = null;
    private allServerGuildView: Node = null;
    private editBox: EditBox = null;
    private searchBtn: Node = null;
    private allServerContent: Node = null;
    private copyID: Node = null;

    private noticeLab: Label = null;
    private guildNameLab: Label = null;
    private lvLab: Label = null;
    private idLab: Label = null;
    private progressLab: Label = null;

    private flagIcon: Sprite = null;
    private progressBar: ProgressBar = null;

    private peopleNumLab: Label = null;
    private allServerData: pb.It_GuildRankInfo[] = [];

    protected onLoad(): void {
        this.initNode();
        this.initEvent();

        this._views = [this.detailsView, this.historyView, this.allServerGuildView];
    }

    start() {
        this.updateUI();
        GM.Network.SendMsg(11220, { uid: 1 }, (proto: number, data: pb.ISCGetGuildMemberListAndNotice) => {
            if (data.code === 0) {
                this.updateUI();
            }
        }, this);

    }

    update(deltaTime: number) { }

    initNode() {
        let utils = CocosUtils.getInstance();
        this.backBtn = utils.getObj('bg/btn_exit', this.node);
        let guildInformation = utils.getObj('bg/Back_I05_CM/GuildInformation', this.node);
        this.tipBtn = utils.getObj('tipBtn', guildInformation);
        this.manageBtn = utils.getObj('btn_manage', guildInformation);
        this.toggleGroup = utils.getObj('bg/ToggleGroup', this.node);
        this.detailsView = utils.getObj('bg/detailsView', this.node);
        this.historyView = utils.getObj('bg/historyView', this.node);
        this.allServerGuildView = utils.getObj('bg/allServerGuildView', this.node);
        this.noticeLab = utils.getObj('GuildManifesto/Label', guildInformation, Label);
        this.guildNameLab = utils.getObj('name', guildInformation, Label);
        this.lvLab = utils.getObj('level', guildInformation, Label);
        this.idLab = utils.getObj('GuildNumber/num', guildInformation, Label);
        this.progressLab = utils.getObj('ProgressBar/desc', guildInformation, Label);
        this.flagIcon = utils.getObj('flag', guildInformation, Sprite);
        this.progressBar = utils.getObj('ProgressBar', guildInformation, ProgressBar);
        this.peopleNumLab = utils.getObj('bg/detailsView/MemberInformation/titlebg/peopleNum', this.node, Label);
        this.detailsContent = utils.getObj('bg/detailsView/ScrollView/view/content', this.node);
        this.saveHistoryNumLab = utils.getObj('bg/historyView/saveNum/Label-001', this.node, Label);

        this.copyID = utils.getObj('GuildNumber/btn_copy', guildInformation);
        this.allServerContent = utils.getObj('bg/allServerGuildView/ScrollView/view/content', this.node);
        this.searchBtn = utils.getObj('bg/allServerGuildView/search', this.node);
        this.editBox = utils.getObj('bg/allServerGuildView/EditBox', this.node, EditBox);
        this.historyContent = utils.getObj('bg/historyView/ScrollView/view/content', this.node);
    }

    initEvent() {
        this.backBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this);
        this.tipBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Open(UIEnum.UIGuildLevelPreviewTip); }, this);
        this.manageBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Open(UIEnum.UIGuildManageMain); }, this);
        this.copyID.on(Button.EventType.CLICK, () => {
            Utils.ShowTip(Utils.getText(150012));
            GM.SDKMgr.System.Clipboard(this.idLab.string);
        }, this);

        this.searchBtn.on(Button.EventType.CLICK, () => {
            if (this.editBox.string) {
                GM.Network.SendMsg(11209, { guildId: +this.editBox.string }, (proto, data: any) => {
                    if (data.code == 0) {
                        Utils.ShowTip(Utils.getText(150013));
                        this.showAllServerGuildView(+this.editBox.string);
                    } else {
                        Utils.ShowTip(Utils.getText(150014));
                    }
                }, this);
            } else {
                if (this.allServerData.length < 2) {
                    this.showAllServerGuildView();
                    return
                }
                Utils.ShowTip(Utils.getText(150015));
            }
        }, this)

        this.toggleGroup.children.forEach(item => item.on(Button.EventType.CLICK, this.changeView, this));

        GM.EventMgr.Listen([11219, 11208, 11207, 11210, 11211, 11204, 11901], () => { this.updateUI() }, this);
        GM.EventMgr.Listen(['GM.player.guildSystem.guildMemberMap.guildMemberMap'], (proto, data: any) => {
            this.updateUI();
        }, this);
    }
    updateUI() {
        this.showTopUI();
        this.showDetailsView();
        this.showHistoryView();
        this.showAllServerGuildView();
    }

    showTopUI() {
        let baseInfo = GM.player.guildSystem.guildBaseInfo;
        let stringInfo = GM.player.guildSystem.guildBaseString;
        let flagCfg = excel.Alliance_Flag[baseInfo.flag];
        Utils.setSpriteFrame(this.flagIcon, flagCfg.GuildRes);

        let lvConfig = excel.Alliance_AllianceHall[baseInfo.lv];
        let progressNum = baseInfo.nowExp / lvConfig.UpGradeEx;
        this.progressBar.progress = progressNum >= 1 ? 1 : progressNum;
        this.progressLab.string = progressNum >= 1 ? 'MAX' : `${baseInfo.nowExp}/${lvConfig.UpGradeEx}`;
        this.noticeLab.string = stringInfo.notice;
        this.guildNameLab.string = stringInfo.name;
        this.lvLab.string = `${baseInfo.lv}`;
        this.idLab.string = baseInfo.guildId.toString();
    }

    changeView(e: Toggle) {
        let selectIndex = this.toggleGroup.children.indexOf(e.target);
        if (selectIndex > -1) {
            this._views.forEach((item, index) => item.active = selectIndex === index);
        }
    }

    showDetailsView() {
        let baseInfo = GM.player.guildSystem.guildBaseInfo;
        let lvConfig = excel.Alliance_AllianceHall[baseInfo.lv];
        this.peopleNumLab.string = `(${baseInfo.memberNum}/${lvConfig.MemberNums})`;

        let memberArray: Array<pb.t_GuildPlayerInfo> = [];
        Object.values(GM.player.guildSystem.guildMemberMap.guildMemberMap).forEach((config, i) => { memberArray.push(config) });
        memberArray.sort((a, b) => {
            if (a.myGuildBaseInfo.pos != b.myGuildBaseInfo.pos) {
                return (a.myGuildBaseInfo.pos - b.myGuildBaseInfo.pos);
            } else {
                return ((b.playerBaseInfo.power as number) - (a.playerBaseInfo.power as number));
            }
        })

        this.detailsContent.children.forEach(item => item.active = false);
        let title = ''
        memberArray.forEach((value, index) => {
            let item = this.detailsContent.children[index];
            if (!item) {
                item = instantiate(this.detailsContent.children[0]);
                item.parent = this.detailsContent;
            }
            item.active = true;

            item.getChildByPath('Head').getComponent(HeadHandler).showUI(GM.player.guildSystem.parseData(value.playerBaseInfo));
            item.getChildByPath('Label').getComponent(Label).string = this.getRelativeTime(value.myGuildBaseInfo.loginTime as number, value.myGuildBaseInfo.onLine as number);
            item.getChildByPath('nowNum').getComponent(Label).string = value.myGuildBaseInfo.nowContribution.toString();          //暂无公会捐献  今日贡献
            item.getChildByPath('allNum').getComponent(Label).string = `/${value.myGuildBaseInfo.maxContribution}`;      //暂无公会捐献  历史贡献
            item.getChildByPath('nameLab').getComponent(Label).string = value.playerBaseInfo.name;
            item.getChildByPath('Power/Label').getComponent(Label).string = value.playerBaseInfo.power.toString();
            item.getChildByPath('huoyuedu/num').getComponent(Label).string = value.myGuildBaseInfo.activeRV + '';
            if (value.myGuildBaseInfo.pos == 1) {
                title = '盟主';
            } else if (value.myGuildBaseInfo.pos == 2) {
                title = '副盟主';
            } else if (value.myGuildBaseInfo.pos == 3) {
                title = '精英玩家';
            } else {
                title = '普通玩家';
            }
            item.getChildByPath('chengyuan/Label').getComponent(Label).string = title
            item.getChildByPath('Head').off(Button.EventType.CLICK);
            item.getChildByPath('Head').on(Button.EventType.CLICK, () => {
                // if (value.playerBaseInfo.uid == GM.player.playerInfo.uid) {
                //     Utils.ShowTip(Utils.getText(150011));
                //     return;
                // }
                // GM.UIMgr.Open(UIEnum.UIGuildPost, value as any);
                if (value.playerBaseInfo.uid == GM.player.playerInfo.uid) {
                    Utils.ShowTip(Utils.getText(150011));
                    return;
                }
                // 新增权限判断：只有盟主(pos=1)或副盟主(pos=2)可以操作
                const myPos = GM.player.guildSystem.guildPlayerSelfInfo.guildPlayerInfo.myGuildBaseInfo.pos;
                if (myPos === 1 || myPos === 2) {
                    GM.UIMgr.Open(UIEnum.UIGuildPost, value as any);
                }

            }, this);
            item.off(Button.EventType.CLICK);
            item.on(Button.EventType.CLICK, () => {
                const initData: playerData = {
                    level: value.playerBaseInfo.lv,
                    power: value.playerBaseInfo.power,
                    uid: value.playerBaseInfo.uid,
                    playerName: value.playerBaseInfo.name,
                    icon: value.playerBaseInfo.icon,
                }
                GM.UIMgr.Open(UIEnum.UIGuildPlayerInfo, initData as any);
            })
        })
    }

    showHistoryView() {
        this.saveHistoryNumLab.string = excel.Alliance_constant[33].Value1.toString();
        this.historyContent.children.forEach(item => item.active = false);
        GM.Network.SendMsg(11215, { uid: GM.player.playerInfo.uid }, (proto: number, data: pb.ISCTrendsInfo) => {
            if (data.code === 0 || data.code === 2325) {
                data.trendsInfoList.sort((a, b) => {
                    return (a.eventTime as number) - (b.eventTime as number);
                })
                data.trendsInfoList.forEach((item, index) => {
                    let temp = this.historyContent.children[index];
                    if (!temp) {
                        temp = instantiate(this.historyContent.children[0]);
                        temp.parent = this.historyContent;
                    }
                    temp.active = true;

                    let text = excel.Alliance_EventType[item.guildEventId].desc;
                    for (let j = 0; j < item.names.length; j++) {
                        text = text.replace('%s', item.names[j]);
                    }
                    temp.getChildByPath('txt').getComponent(RichText).string = text;
                    temp.getChildByPath('time').getComponent(Label).string = this.formatTime(item.eventTime as number);
                })
            }
        }, this);
    }

    showAllServerGuildView(initGuildId: number = 0) {
        this.allServerData = []
        this.allServerContent.children.forEach(item => item.active = false);
        GM.Network.SendMsg(11218, { uid: GM.player.playerInfo.uid }, (proto: number, data: pb.ISCGetGuildList) => {
            if (data.code === 0 || data.code === 2325) {
                if (initGuildId) {
                    let newItem = data.guildRankInfoList.find(item => item.guildId == initGuildId)
                    this.allServerData.push(newItem)
                    this.showAllServerItemInfo(newItem, 0)
                    return
                }
                data.guildRankInfoList.forEach((item, index) => {
                    this.showAllServerItemInfo(item, index)
                    this.allServerData.push(item)
                    // let temp = this.allServerContent.children[index];
                    // if (!temp) {
                    //     temp = instantiate(this.allServerContent.children[0]);
                    //     temp.parent = this.allServerContent;
                    // }
                    // temp.active = true;

                    // let flag = temp.getChildByPath('flag').getComponent(Sprite);
                    // let name = temp.getChildByPath('name').getComponent(Label);
                    // let lv = temp.getChildByPath('level').getComponent(Label);
                    // let leaderName = temp.getChildByPath('leader').getComponent(Label);
                    // let peopleNum = temp.getChildByPath('num').getComponent(Label);
                    // let flagConfig = excel.Alliance_Flag[item.flag];
                    // Utils.setSpriteFrame(flag, flagConfig.GuildRes);
                    // name.string = item.name;
                    // lv.string = `${item.lv}`;
                    // leaderName.string = `团长:${item.leaderName}`;
                    // let lvConfig = excel.Alliance_AllianceHall[item.lv];
                    // peopleNum.color = item.memberNum >= lvConfig.MemberNums ? color("#B7566A") : color("#309E22")
                    // peopleNum.string = `${item.memberNum}/${lvConfig.MemberNums}`;

                    // flag.node.off(Button.EventType.CLICK);
                    // flag.node.on(Button.EventType.CLICK, () => {
                    //     GM.Network.SendMsg(11214, { guildId: item.guildId }, (proto: number, data: pb.ISCGetGuildMemberListAndNotice) => {
                    //         if (data.code != 0) {
                    //             return;
                    //         }
                    //         GM.UIMgr.Open(UIEnum.UIGuildApply, { Result: data, item } as any);
                    //     }, this);
                    // }, this);
                })
            }
        }, this);

    }

    private showAllServerItemInfo(info: pb.It_GuildRankInfo, index: number) {
        let temp = this.allServerContent.children[index];
        if (!temp) {
            temp = instantiate(this.allServerContent.children[0]);
            temp.parent = this.allServerContent;
        }
        temp.active = true;
        // temp.getChildByPath('Head').getComponent(HeadHandler).showUI(GM.player.guildSystem.parseData(value.playerBaseInfo));
        let flag = temp.getChildByPath('flag').getComponent(Sprite);
        let name = temp.getChildByPath('name').getComponent(Label);
        let lv = temp.getChildByPath('level').getComponent(Label);
        let leaderName = temp.getChildByPath('leader').getComponent(Label);
        temp.getChildByPath('Head/levelBg/Label').getComponent(Label).string = info.mainLv.toString();
        let peopleNum = temp.getChildByPath('num').getComponent(Label);
        let flagConfig = excel.Alliance_Flag[info.flag];
        Utils.setSpriteFrame(flag, flagConfig.GuildRes);
        name.string = info.name;
        lv.string = `${info.lv}`;
        leaderName.string = `团长:${info.leaderName}`;
        let lvConfig = excel.Alliance_AllianceHall[info.lv];
        peopleNum.color = info.memberNum >= lvConfig.MemberNums ? color("#B7566A") : color("#309E22")
        temp.getChildByPath('Sprite-001').getComponent(Sprite).color = info.memberNum >= lvConfig.MemberNums ? color("#B7566A") : color("#309E22")
        peopleNum.string = `${info.memberNum}/${lvConfig.MemberNums}`;

        flag.node.off(Button.EventType.CLICK);
        flag.node.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11214, { guildId: info.guildId }, (proto: number, data: pb.ISCGetGuildMemberListAndNotice) => {
                if (data.code != 0) {
                    return;
                }
                GM.UIMgr.Open(UIEnum.UIGuildApply, { Result: data, info } as any);
            }, this);
        }, this);
    }

    private getRelativeTime(timestamp: number, onLine: number) {
        if (onLine) {
            return '在线';
        }
        const zero = Utils.getNow().setHours(0, 0, 0, 0) / 1000;

        if (timestamp >= zero) {
            const diffHours = Math.floor((Utils.getNowTime() / 1000 - timestamp) / (60 * 60));
            if (diffHours >= 1) {
                return diffHours + '小时前';
            }
            const diffMinutes = Math.floor((Utils.getNowTime() / 1000 - timestamp) / (60));
            return diffMinutes + '分钟前';
        } else {
            const diffDays = Math.ceil((zero - timestamp) / (60 * 60 * 24));
            if (diffDays == 1) {
                return '昨天';
            } else if (diffDays == 2) {
                return '前天';
            } else {
                return '3天前';
            }
        }
    }

    private formatTime(timestamp: number): string {
        const date = new Date(timestamp * 1000); // 时间戳需要乘以1000，因为JavaScript的Date对象以毫秒为单位
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0'); // 月份从0开始，所以需要加1
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    }

    private _views: Node[];
}


