import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_FriendNormal } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_FriendNormal';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

@ccclass('blackList')
export class blackList extends Component {
    private friendSet: Node;
    private friendChildNode: Node;
    private haveFriendLabel: Label;

    private refreshMap: Map<number, Node>;//方便后面更新节点状态
    private FriendCount: number;
    start() {

    }
    public Init() {
        this.friendSet = this.node.getChildByPath("ScrollView/view/content");
        this.friendChildNode = instantiate(this.friendSet.children[0]);
        this.friendSet.removeAllChildren();
        this.haveFriendLabel = this.node.getChildByPath("firendCount/num2").getComponent(Label);
        this.node.getChildByPath("firendCount/num4").getComponent(Label).string = excel.Constant_constant[33].Value1.toString();

        this.refreshMap = new Map<number, Node>();
        this.InitFriend(Object.values(GM.player.friendSystem.block))
        this.UpdateFriendList();

    }
    InitFriend(friendLists: PB_t_FriendNormal[]): void {
        let length = friendLists.length;
        let allLength: number = 0;
        let i: number = 0;
        for (; i < length; ++i) {
            if (!friendLists[i].lv) {
                continue;
            }
            let friendList = friendLists[i];
            let tempBlacklistNode: Node = instantiate(this.friendChildNode);
            this.friendSet.addChild(tempBlacklistNode);
            this.InitFriendShow(tempBlacklistNode, friendList);
            ++allLength;
        }
        //初始化好友数
        this.FriendCount = allLength;
        this.haveFriendLabel.string = this.FriendCount.toString();
        this.friendSet.active = this.FriendCount > 0;
        this.node.getChildByPath('ScrollView/none').active = this.FriendCount == 0;
    }
    //初始化好友所有显示
    InitFriendShow(tempBlacklistNode: Node, friendList: PB_t_FriendNormal) {
        this.refreshMap.set(friendList.fUid, tempBlacklistNode);
        this.SetFriendName(tempBlacklistNode, friendList.fName, friendList.area);
        this.SetFriendLevel(tempBlacklistNode, friendList.lv);
        this.SetFriendPower(tempBlacklistNode, friendList.power);
        this.SetButton(tempBlacklistNode, friendList.fUid);
    }

    /**设置好友的姓名和区服信息 */
    SetFriendName(tempBlacklistNode: Node, name: string, area: number): void {
        let nameLabel: Label = tempBlacklistNode.getChildByPath("Layout/mea/Name").getComponent(Label);
        nameLabel.string = name + '(' + area.toString() + "服)";
    }
    /**设置好友等级 */
    SetFriendLevel(tempBlacklistNode: Node, level: number): void {
        let levelLabel: Label = tempBlacklistNode.getChildByPath("Layout/mea/level/num").getComponent(Label);
        levelLabel.string = level.toString();
    }
    /**设置好友头像框 */
    SetFriendHead(tempBlacklistNode: Node, HeadName: string) {

    }
    /**设置好友战力 */
    SetFriendPower(tempBlacklistNode: Node, power: number): void {
        let powerLabel: Label = tempBlacklistNode.getChildByPath("Layout/mea/Power/num").getComponent(Label);
        powerLabel.string = power.toString();
    }
    SetButton(tempBlacklistNode: Node, uid: number): void {
        let removeBtn: Node = tempBlacklistNode.getChildByName("btn_zengsong");
        removeBtn.off(Button.EventType.CLICK);
        removeBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11902, {
                uid: uid,
                operator: 2
            }, (proto, data: any) => {

            }, this)
        })
    }
    /**更新和名单显示 */
    UpdateFriendList() {
        GM.EventMgr.Listen(["player.friendSystem.block.*"], (proto, data: any) => {
            let uid: number = Number(data.key);
            let friendList: PB_t_FriendNormal = GM.player.friendSystem.block[data.key];
            if (!friendList) {
                //被拉黑或者删除
                this.UpdateFriendShow(uid);
                return;
            }
            //更新
            this.UpdataFriendState(friendList, uid);
        }, this)
    }
    /**控制好友显示 */
    UpdateFriendShow(uid: number): void {
        this.refreshMap.get(uid).active = false;
        --this.FriendCount;
        this.haveFriendLabel.string = this.FriendCount.toString();
        this.node.getChildByPath('ScrollView/none').active = this.FriendCount == 0;
    }
    /**更新好友状态 */
    UpdataFriendState(friendList: PB_t_FriendNormal, uid: number): void {
        let tempBlacklistNode: Node = this.refreshMap.get(uid);
        if (!tempBlacklistNode) {
            //节点不存在
            // tempBlacklistNode = instantiate(this.friendChildNode);
            // this.friendSet.addChild(tempBlacklistNode);
            // this.InitFriendShow(tempBlacklistNode, friendList);
            ++this.FriendCount
            // this.haveFriendLabel.string = this.FriendCount.toString();
            this.InitFriend(Object.values(GM.player.friendSystem.block));
            this.node.getChildByPath('ScrollView/none').active = this.FriendCount == 0;
            return;
        }
        if (!tempBlacklistNode.active) {
            tempBlacklistNode.active = true;
            ++this.FriendCount
        }
        this.haveFriendLabel.string = this.FriendCount.toString();
        this.node.getChildByPath('ScrollView/none').active = this.FriendCount == 0;
    }
}


