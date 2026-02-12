import { _decorator, Button, Component, instantiate, Label, Layout, Node, sp, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
const { ccclass, property } = _decorator;

@ccclass('UIGuildBossRank')
export class UIGuildBossRank extends Component {
    private CloseBtn: Node;
    private TopList: Node;
    private RankList: Node;
    private MyRank: Node;
    private Empty: Node;
    private rank_fromat: string;


    private rankData: pb.SCRankInfo = null;
    private rankLength: number;
    private memberList: Array<pb.It_RankPlayerInfo> = [];
    //  private open: boolean = false;
    // protected onEnable(): void {
    //     if (!this.open) {
    //         this.InitRank();
    //     }
    // }
    // protected onLoad(): void {

    // }

    start() {
        this.node.active = false;
        GM.Network.SendMsg(12100, { rankType: 5, beginRank: 1, endRank: GM.player.guildSystem.guildBaseInfo.memberNum }, (proto: number, data: any) => {
            if (data.code === 0 || data.code == 2348 || data.code == 1025) {
                this.CloseBtn = this.node.getChildByPath('btn_close');
                this.TopList = this.node.getChildByPath('Top_Rank');
                this.RankList = this.node.getChildByPath('bg/ScrollView/view/content');
                this.MyRank = this.node.getChildByPath('CurrentRank');
                this.Empty = this.node.getChildByPath('Empty');
                this.rank_fromat = this.MyRank.getChildByPath('rd_img_rank/num').getComponent(Label).string;
                this.rankData = data;
                this.RankList.parent.parent.active = false;
                this.rankLength = Object.values(this.rankData.rankList).length;

                this.CloseBtn.on(Button.EventType.CLICK, () => {
                    GM.UIMgr.Close(this.node);
                }, this);
                this.updateUI();
                this.node.active = true;
            }
        }, this)
    }

    updateUI() {
        this.RankList.parent.parent.active = false;
        const player = GM.DataMgr.PlayerMgr.player;
        let guildMemberMap = player.guildSystem.guildMemberMap.guildMemberMap;
        this.memberList = this.rankData.rankList;
        const updateItem = (itemnode: Node, item: pb.It_RankPlayerInfo, index: number) => {
            const icon = itemnode.getChildByPath('head/rd_head').getComponent(Sprite);

            const name = itemnode.getChildByPath('rd_txt_name').getComponent(Label);
            const core = itemnode.getChildByPath('rd_txt_core').getComponent(Label);
            const rankicon = itemnode.getChildByPath('rd_img_rank').getComponent(Sprite);
            const ranktxt = itemnode.getChildByPath('rd_txt_rank').getComponent(Label);
            itemnode.getChildByPath('Title').active = false
            const title = itemnode.getChildByPath('rd_txt_title').getComponent(Label);
            itemnode.getChildByPath('Head/levelBg/Label').getComponent(Label).string = item.lv.toString()
            name.string = item.name;
            let rankNum = item.rank;
            core.string = Utils.GetBigNumTxt(this.rankData.rankList[index].value as number || 0);
            rankicon.node.active = false;
            ranktxt.node.active = false;

            ranktxt.string = rankNum.toString();

            icon.node.off(Node.EventType.TOUCH_END);
            icon.node.on(Node.EventType.TOUCH_END, () => {
                // GM.Network.SendMsg(10001, { uid: item.uid }, (proto: number, data: pb.SCSearchPlayer) => {
                //     if (data.code === 0) {
                //         GM.UIMgr.Open(UIEnum.UIPVPEnemyInfo, data.otherPlayer);
                //     } else {
                //         Utils.ErrorTip(data.code);
                //     }
                // }, this);
            }, this);
        }
        // 更新排行列表信息
        this.updateMySelf();
        // 更新排行列表信息
        this.updateTopList();
        if (this.memberList.length > 3 && Object.values(this.rankData.rankList).length > 3) {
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
        let rank = this.MyRank.getChildByPath('rd_img_rank/num').getComponent(Label);
        let core = this.MyRank.getChildByPath('rd_txt_core').getComponent(Label);
        this.MyRank.getChildByPath('Title').active = false;
        this.MyRank.getChildByPath('rd_txt_name').getComponent(Label).string = GM.player.playerInfo.name;
        let uid = GM.player.playerInfo.uid as number;
        this.MyRank.getChildByPath('Head/levelBg/Label').getComponent(Label).string = GM.player.playerInfo.level.toString();
        let rankNum = this.rankData.myRank;
        if (rankNum <= 0) {
            rank.string = this.rank_fromat.replace('%d', '未上榜');
            core.string = '0';
        } else {
            rank.string = this.rank_fromat.replace('%d', rankNum.toString());
            core.string = Utils.GetBigNumTxt(this.rankData.myValue as number || 0)
        }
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
                const core = have.getChildByPath('Layer').getComponent(Label);
                const item = this.memberList[i];
                have.getChildByPath('Title').active = false
                name.string = item.name;

                core.string = Utils.GetBigNumTxt(this.rankData.rankList[i].value as number || 0);
                // have.off(Button.EventType.CLICK);
                // have.on(Button.EventType.CLICK, () => {
                //     GM.Network.SendMsg(10001, { uid: item.uid }, (proto: number, data: pb.SCSearchPlayer) => {
                //         if (data.code === 0) {
                //             GM.UIMgr.Open(UIEnum.UIPVPEnemyInfo, data.otherPlayer);
                //         } else {
                //             Utils.ErrorTip(data.code);
                //         }
                //     }, this);
                // }, this);
            } else {
                have.active = false;
                no.active = true;
            }
        }

    }
}