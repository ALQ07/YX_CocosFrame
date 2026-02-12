import { _decorator, Button, Component, Label, Node } from 'cc';
import { PB_t_partnerPush } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_partnerPush';
import { PB_t_FriendNormal } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_FriendNormal';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UITeamInvite, UITeamInviteUIArg } from './UITeamInvite';
import Network from '../../../GM/Network/Network';
const { ccclass, property } = _decorator;

@ccclass('UIInviteTip')
export class UIInviteTip extends Component {
    private peopleList: Map<number, Map<number, { invitee: PB_t_FriendNormal, timeStamp: number }>>;//每个关卡的邀请人
    private peopleShowList: Map<number, { invitee: PB_t_FriendNormal, stage: number }>;
    private residue: number;
    private count: number = 0;
    private showPageNode: Node;

    private countLabel: Label;
    protected onLoad(): void {
        this.node.active = false;
        this.peopleList = new Map<number, Map<number, { invitee: PB_t_FriendNormal, timeStamp }>>();
        this.peopleShowList = new Map<number, { invitee: PB_t_FriendNormal, stage: number }>();
        this.countLabel = this.node.getChildByPath("bg/teamBtn/count").getComponent(Label);
        this.SetInviteInfoBtn();
        GM.EventMgr.Listen([110], (proto, data: any) => {
            if (!data.partnerInfo) {
                //没有邀请
                return;
            }
            if (data.op == 0) {
                //关卡邀请
                //别人邀请
                let partnerPush: PB_t_partnerPush = data.partnerInfo;
                if (partnerPush.isOk == -1) {
                    this.residue = data.partnerInfo.additionalGoldTimes;
                    //传递邀请信息
                    this.AddCurIdInvite(partnerPush);
                    return;
                }
                // if (partnerPush.isOk == 0) {
                //     //拒绝
                //     this.DeleteCurIdInvite(data.stage, partnerPush.partner.fUid);
                // }
            }
        }, this)
    }
    //详情按钮
    SetInviteInfoBtn(): void {
        let infoBtn: Node = this.node.getChildByPath('bg/teamBtn');
        infoBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UITeamInvite, {
                peopleShowList: this.peopleShowList,
                curPageNodeChange: (curpageNode: Node) => {
                    this.showPageNode = curpageNode;
                },
                deleteCallback: (stageId: number, uid: number) => {
                    this.DeleteCurIdInvite(stageId, uid)
                },
                residue: this.residue
            } as UITeamInviteUIArg);
        })
    }
    //增加当前的邀请
    AddCurIdInvite(partnerPush: PB_t_partnerPush): void {
        let futureData: number = Network.getInstance().GetServerTime() + 60;
        if (!this.peopleList.get(partnerPush.stageId)) {
            //曾经不存在该关卡的邀请
            this.peopleList.set(partnerPush.stageId, new Map<number, { invitee: PB_t_FriendNormal, timeStamp }>())
        }
        let friendMap: Map<number, { invitee: PB_t_FriendNormal, timeStamp }> = this.peopleList.get(partnerPush.stageId);
        let friend = friendMap.get(partnerPush.partner.fUid);
        //存在该邀请
        if (friend) {
            //重复邀请,不重复添加
            //  friend.timeStamp = futureData;
            return;
        }

        this.peopleList.get(partnerPush.stageId).set(partnerPush.partner.fUid, { invitee: partnerPush.partner, timeStamp: futureData })
        this.peopleShowList.set(futureData, { invitee: partnerPush.partner, stage: partnerPush.stageId });
        this.SetCount(1);
        //增加邀请
        if (this.showPageNode) {
            this.showPageNode.getComponent(UITeamInvite).UpdataPeople(futureData);
        }
    }
    //删除当前uid的邀请
    DeleteCurIdInvite(stage: number, uid: number): void {
        let invitee: Map<number, { invitee: PB_t_FriendNormal, timeStamp: number }> = this.peopleList.get(stage);
        if (invitee.get(uid)) {
            //对方有延迟时可能消掉后才同意
            let timeStamp = invitee.get(uid).timeStamp;
            invitee.delete(uid)
            this.peopleShowList.delete(timeStamp);
            // if (invitee.size == 0) {
            //     //释放不用的空间
            //     this.peopleList.delete(stage);
            // }
            this.SetCount(-1);
            //减少邀请
            if (this.showPageNode) {
                this.showPageNode.getComponent(UITeamInvite).UpdataPeople(-timeStamp);
            }
        }
    }
    protected update(dt: number): void {
        let nowData: number = Network.getInstance().GetServerTime();//Math.floor(Date.now() / 1000);
        for (const [stageId, peoples] of this.peopleList) {
            for (const [peopleId, peopleInfo] of peoples) {
                if (nowData >= peopleInfo.timeStamp) {
                    //自动拒绝
                    GM.Network.SendMsg(11721, {
                        op: 4,
                        lv: -stageId,
                        partner: [peopleInfo.invitee.fUid]
                    }, (proto, data: any) => {

                    }, this)
                    this.DeleteCurIdInvite(stageId, peopleInfo.invitee.fUid);
                }
            }

        }
    }
    SetCount(changeNumber: number): void {
        this.count += changeNumber;
        this.countLabel.string = this.count.toString();
        if (this.count == 0) {
            //没有邀请
            this.node.active = false;
            return;
        }
        this.node.active = true;
    }
}


