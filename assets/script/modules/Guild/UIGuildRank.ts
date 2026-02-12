import { _decorator, Button, Component, instantiate, Label, Layout, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIGuildRank')
export class UIGuildRank extends Component {
    private CloseBtn: Node;
    private TopList: Node;
    private RankList: Node;
    private MyRank: Node;
    private Empty: Node;
    private rank_fromat: string;


    private rankData: pb.ISCGuildRank = null;
    private rankLength: number;
    private memberList: Array<pb.It_GuildRankInfo> = [];

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('esc');
        this.TopList = this.node.getChildByPath('Top_Rank');
        this.RankList = this.node.getChildByPath('ScrollView/view/content');
        this.MyRank = this.node.getChildByPath('CurrentRank/obj');
        this.Empty = this.node.getChildByPath('Empty');
        this.rank_fromat = this.MyRank.getChildByPath('rd_txt_rank').getComponent(Label).string;
        this.rankData = this.node.getComponent(UIComponent).arg;
        this.RankList.parent.parent.active = false;
        this.rankLength = Object.values(this.rankData.guildRankInfoList).length;

        this.CloseBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        }, this);
    }

    start() {
        this.updateUI();
    }

    updateUI() {
        this.RankList.parent.parent.active = false;
        const player = GM.DataMgr.PlayerMgr.player;
        let guildMemberMap = player.guildSystem.guildMemberMap.guildMemberMap;
        this.memberList = this.rankData.guildRankInfoList;
        const updateItem = (itemnode: Node, item: pb.It_GuildRankInfo, index: number) => {
            const icon = itemnode.getChildByPath('flag').getComponent(Sprite);
            const name = itemnode.getChildByPath('rd_txt_name').getComponent(Label);
            const core = itemnode.getChildByPath('rd_txt_core').getComponent(Label);
            const ranktxt = itemnode.getChildByPath('rd_txt_rank').getComponent(Label);
            name.string = item.name;
            core.string = (this.rankData.guildRankInfoList[index].totalPower as number || 0).toString();
            ranktxt.string = item.rank.toString();

            let flagConfig = excel.Alliance_Flag[item.flag];
            Utils.setSpriteFrame(icon, flagConfig.GuildRes);

            icon.node.off(Node.EventType.TOUCH_END);
            icon.node.on(Node.EventType.TOUCH_END, () => {
                GM.Network.SendMsg(11214, { guildId: item.guildId }, (proto: number, data: pb.ISCGetGuildMemberListAndNotice) => {
                    if (data.code != 0) {
                        //Utils.ErrorTip(data.code);
                        return;
                    }
                    GM.UIMgr.Open(UIEnum.UIGuildApply, { Result: data, Info: item } as any);
                }, this);
            }, this);
        }
        // 更新排行列表信息
        this.updateMySelf();
        // 更新排行列表信息
        this.updateTopList();
        if (this.memberList.length > 3 && Object.values(this.rankData.guildRankInfoList).length > 3) {
            this.Empty.active = false;
        } else {
            this.memberList.length = 0;
            this.Empty.active = true;
        }
        this.RankList.children.forEach(child => {
            child.active = false;
        })
        this.memberList.splice(0, 3);
        for (let i = 0; i < this.memberList.length; i++) {
            let temp = this.RankList.children[i];
            if (temp === undefined) {
                temp = instantiate(this.RankList.children[0]);
                this.RankList.addChild(temp);
            }
            temp.active = true;
            updateItem(temp, this.memberList[i], i);
        }
        this.RankList.getComponent(Layout).updateLayout();
        this.RankList.parent.parent.active = true;
    }

    updateMySelf() {
        let rank = this.MyRank.getChildByPath('rd_txt_rank').getComponent(Label);
        let flag = this.MyRank.getChildByPath('flag').getComponent(Sprite);
        let name = this.MyRank.getChildByPath('rd_txt_name').getComponent(Label);
        let core = this.MyRank.getChildByPath('rd_txt_core').getComponent(Label);

        let flagConfig = excel.Alliance_Flag[this.rankData.myGuildRankInfo.flag];
        Utils.setSpriteFrame(flag, flagConfig.GuildRes);
        rank.string = this.rankData.myGuildRankInfo.rank.toString();
        name.string = this.rankData.myGuildRankInfo.name;
        core.string = this.rankData.myGuildRankInfo.totalPower.toString();
    }

    updateTopList() {
        for (let i = 0; i < 3; i++) {
            let rankTemp = this.TopList.getChildByPath(`Rank${i + 1}`);
            let have = rankTemp.getChildByPath('have');
            let no = rankTemp.getChildByPath('no');
            if (this.memberList[i]) {
                have.active = true;
                no.active = false;
                const name = have.getChildByPath('Name/Txt_Name').getComponent(Label);
                const core = have.getChildByPath('Txt_Core').getComponent(Label);

                const item = this.memberList[i];
                name.string = item.name;
                core.string = (this.rankData.guildRankInfoList[i].totalPower as number || 0).toString();
                have.off(Button.EventType.CLICK);
                have.on(Button.EventType.CLICK, () => {
                    GM.Network.SendMsg(11214, { guildId: item.guildId }, (proto: number, data: pb.ISCGetGuildMemberListAndNotice) => {
                        if (data.code != 0) {
                            //Utils.ErrorTip(data.code);
                            return;
                        }
                        GM.UIMgr.Open(UIEnum.UIGuildApply, { Result: data, Info: item } as any);
                    }, this);
                }, this);
            } else {
                have.active = false;
                no.active = true;
            }
        }

    }
}


