import { _decorator, BatchingUtility, Button, Component, instantiate, Label, Node } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { PB_t_FriendNormal } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_FriendNormal';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
import { UIInviteTip } from './UIInviteTip';
const { ccclass, property } = _decorator;
export interface UITeamInviteUIArg extends UIArg {
    deleteCallback: (stageId: number, uid: number) => void;//删除回调
    curPageNodeChange: (curpageNode: Node) => void;//保存当前页面的节点
    peopleShowList: Map<number, { invitee: PB_t_FriendNormal, stage: number }>;//展示的邀请，key:时间戳
    residue: number;//剩余次数
}
@ccclass('UITeamInvite')
export class UITeamInvite extends Component {
    private peopleShowList: Map<number, { invitee: PB_t_FriendNormal, stage: number }>;
    private peopleShowIndex: Map<number, number>;//下标索引
    private curPageNodeChange: (curpageNode: Node) => void;//给上一个页面识别该页面是否存在
    private deleteCallback: (stageId: number, uid: number) => void;//用来删除的回调
    private residue: number;
    private showPeopleSet: Node;
    private showPeople: Node;
    private showPeoplePool: Node[] = [];
    protected onLoad(): void {
        this.peopleShowList = this.node.getComponent(UIComponent).arg.peopleShowList;
        this.curPageNodeChange = this.node.getComponent(UIComponent).arg.curPageNodeChange;
        this.deleteCallback = this.node.getComponent(UIComponent).arg.deleteCallback;
        this.residue = this.node.getComponent(UIComponent).arg.residue;
        this.curPageNodeChange(this.node);
        this.peopleShowIndex = new Map<number, number>();

        this.showPeopleSet = this.node.getChildByPath("List/ScrollView/view/content");
        this.showPeople = this.showPeopleSet.children[0];
        this.showPeopleSet.removeAllChildren();
    }
    start() {
        let tipNode: Node = GM.UIMgr.FindByClass(UIInviteTip);
        if (tipNode) {
            tipNode.getChildByPath("bg").active = false;
        }
        this.SetCloseButton();
        this.SetAwardResidue();
        this.SetAllInvite();
    }
    SetCloseButton(): void {
        let closeBtn: Node = this.node.getChildByName("btn_close");
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    SetAwardResidue(): void {
        let award: Label = this.node.getChildByPath('List/textGroup/times').getComponent(Label);
        let residue: Label = this.node.getChildByPath('List/textGroup/residue').getComponent(Label);
        let limit: Label = this.node.getChildByPath('List/textGroup/Label-003').getComponent(Label);
        award.string = excel.Constant_constant[47].Value3[0][1].toString()
        limit.string = limit.string.replace("%d", excel.Constant_constant[46].Value1.toString());
        residue.string = this.residue.toString();
    }
    SetAllInvite(): void {
        let index = 0;
        for (const [key, peopleInfo] of this.peopleShowList) {
            let people: Node = instantiate(this.showPeople);
            this.showPeopleSet.addChild(people);
            //方便后面更新人物
            this.peopleShowIndex.set(key, index);
            this.InitPeopeoInfo(people, peopleInfo.invitee, peopleInfo.stage);
            ++index;
        }
    }
    //更新人物
    public UpdataPeople(timeStamp: number): void {
        if (timeStamp > 0) {
            //新增邀请
            let index: number = 0;
            let people: Node = null;
            if (this.showPeoplePool.length) {
                //节点池里有节点
                people = this.showPeoplePool[this.showPeoplePool.length - 1];
                people.active = true;
                index = this.showPeopleSet.children.indexOf(people);
                this.showPeoplePool.pop();
            } else {
                index = this.showPeopleSet.children.length;
                people = instantiate(this.showPeople);
                this.showPeopleSet.addChild(people);
            }
            let peopleInfo: { invitee: PB_t_FriendNormal, stage: number } = this.peopleShowList.get(timeStamp);
            this.peopleShowIndex.set(timeStamp, index);
            this.InitPeopeoInfo(people, peopleInfo.invitee, peopleInfo.stage);
            return;
        }
        //邀请时间到了或者拒绝
        let peopleIndex: number = this.peopleShowIndex.get(-timeStamp);
        let people: Node = this.showPeopleSet.children[peopleIndex];
        people.active = false;
        this.showPeoplePool.push(people);
        this.peopleShowIndex.delete(-timeStamp);
        if (this.peopleShowList.size == 0) {
            //没有邀请信息了
            GM.UIMgr.Close(this.node);
        }
    }
    DisposeInvitation(people: Node, stageId: number, uid: number, list: PB_t_FriendNormal): void {
        this.AcceptInvitation(people, stageId, uid, list);
        this.RefuseInviation(people, stageId, uid);
    }
    //设置接受按钮
    AcceptInvitation(people: Node, stageId: number, uid: number, list: PB_t_FriendNormal): void {
        let acceptBtn: Node = people.getChildByName('btn_accept');
        acceptBtn.off(Button.EventType.CLICK);
        acceptBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11721, {
                op: 4,
                lv: stageId,
                partner: [uid]
            }, (proto, data: any) => {
                switch (data.code) {
                    case 0:
                        GM.EventMgr.Emit('acceptInvite', { list: list, stageId: stageId });
                        GM.UIMgr.Close(this.node);
                        break;
                    case 1172101:
                        //已经在战斗中
                        Utils.ShowTip(excel.Message_mes[100017].message_zh_CN);
                        break;
                    case 1172102:
                        //队伍已经满了
                        Utils.ShowTip(excel.Message_mes[100014].message_zh_CN);
                        break;
                    case 1172103:
                        //房主离线了
                        Utils.ShowTip(excel.Message_mes[100016].message_zh_CN);
                        break;
                    case 1172105:
                        //已经在别人的房间里了,不删除请求
                        Utils.ShowTip(excel.Message_mes[200010].message_zh_CN);
                        return;
                    case 1172106:
                        // 对方关卡未解锁
                        Utils.ShowTip(excel.Message_mes[311006].message_zh_CN);
                        break;
                    case 1172107:
                        //对方已经有队伍了
                        Utils.ShowTip(excel.Message_mes[100015].message_zh_CN);
                        break;
                    default:
                        Utils.ShowTip("error");
                        break;

                }
                this.deleteCallback(stageId, list.fUid);

            }, this)
        });
    }
    //设置拒绝按钮
    RefuseInviation(people: Node, stageId: number, uid: number): void {
        let refuseBtn: Node = people.getChildByName("btn_refuse");
        refuseBtn.off(Button.EventType.CLICK);
        refuseBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11721, {
                op: 4,
                lv: -stageId,
                partner: [uid]
            }, (proto, data: any) => {
                if (data.code == 0) {
                    this.deleteCallback(stageId, uid);
                }
            }, this)
        });
    }
    /**设置好友的姓名和区服信息 */
    SetFriendName(friendNode: Node, name: string, area: number): void {
        let nameLabel: Label = friendNode.getChildByName("Name").getComponent(Label);
        nameLabel.string = name + '(' + area.toString() + "服)";
    }
    /**设置好友等级 */
    SetFriendLevel(friendNode: Node, level: number): void {
        let levelLabel: Label = friendNode.getChildByPath("Avatar/level/num").getComponent(Label);
        levelLabel.string = level.toString();
    }
    /**设置好友头像框 */
    SetFriendHead(friendNode: Node, HeadName: string) {

    }
    /**设置好友战力 */
    SetFriendPower(friendNode: Node, power: number): void {
        let powerLabel: Label = friendNode.getChildByPath("Power/num").getComponent(Label);
        powerLabel.string = power.toString();
    }
    /**设置关卡信息 */
    SetStageInfo(people: Node, stageId: number): void {
        let levelLabel: Label = people.getChildByPath('Lvlabel/Level').getComponent(Label);
        let levelInfo: excel.IScene_SceneRow = excel.Scene_Scene[stageId];
        levelLabel.string = levelInfo.Scene_name;
    }
    //初始化人物
    InitPeopeoInfo(people: Node, list: PB_t_FriendNormal, stageId: number): void {
        this.SetFriendName(people, list.fName, list.area);
        this.SetFriendLevel(people, list.lv);
        this.SetFriendPower(people, list.power);
        this.SetStageInfo(people, stageId);
        this.DisposeInvitation(people, stageId, list.fUid, list);
    }
    protected onDestroy(): void {
        this.curPageNodeChange(null);
        this.showPeoplePool.length = 0;
        let tipNode: Node = GM.UIMgr.FindByClass(UIInviteTip);
        if (tipNode) {
            tipNode.getChildByPath("bg").active = true;
        }
    }

}


