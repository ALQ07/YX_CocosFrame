import { _decorator, Button, Component, Node } from 'cc';
import GM from '../../../GM/GM';
import { blackList } from './blackList';
import { friends } from './friends';
import { addFriend } from './addFriend';
const { ccclass, property } = _decorator;
enum friend {
    friends = 0,
    addFriend = 1,
    blackList = 2,
    allIndex = 3,
}
@ccclass('UIFriends')
export class UIFriends extends Component {
    private viewNode: { node: Node, warnNode: Node }[] = [];//页面节点
    private selectNode: Node[] = [];//选择节点
    private alreadyInit: boolean[] = [false, false, false];//是否已经初始化
    private curIndex: number = 0;
    protected onLoad(): void {
        this.selectNode[friend.friends] = this.node.getChildByPath("Tab/tab0");
        this.selectNode[friend.addFriend] = this.node.getChildByPath("Tab/tab1");
        this.selectNode[friend.blackList] = this.node.getChildByPath("Tab/tab2");
        //红点和页面节点
        this.viewNode[friend.friends] = {
            node: this.node.getChildByName("friends"),
            warnNode: this.selectNode[friend.friends].getChildByName("select")
        };
        this.viewNode[friend.addFriend] = {
            node: this.node.getChildByName("Addfriend"),
            warnNode: this.selectNode[friend.addFriend].getChildByName("select")
        };
        this.viewNode[friend.blackList] = {
            node: this.node.getChildByName("blackList"),
            warnNode: this.selectNode[friend.blackList].getChildByName("select")
        };

    }
    start() {
        this.alreadyInit[friend.friends] = true;
        this.InitAllButton();
    }
    InitAllButton(): void {
        this.SetSelectButton();
        this.SetClostButton();
    }
    /**初始化选择按钮 */
    SetSelectButton(): void {
        //好友列表
        this.selectNode[friend.friends].on(Button.EventType.CLICK, () => {
            if (this.curIndex == friend.friends) {
                return
            }
            this.viewNode[friend.friends].node.getComponent(friends).RefreshFriend();
            this.curIndex = friend.friends;
            this.SetViewState(friend.friends);
        })
        //添加好友
        this.selectNode[friend.addFriend].on(Button.EventType.CLICK, () => {
            if (this.curIndex == friend.addFriend) {
                return
            }
            if (!this.alreadyInit[friend.addFriend]) {
                this.viewNode[friend.addFriend].node.getComponent(addFriend).Init();
                this.alreadyInit[friend.addFriend] = true;
            }
            this.SetViewState(friend.addFriend);
        })
        //黑名单
        this.selectNode[friend.blackList].on(Button.EventType.CLICK, () => {
            if (this.curIndex == friend.blackList) {
                return
            }
            if (!this.alreadyInit[friend.blackList]) {
                this.viewNode[friend.blackList].node.getComponent(blackList).Init();
                this.alreadyInit[friend.blackList] = true;
            }
            this.SetViewState(friend.blackList);
        })
    }
    SetViewState(index: friend): void {
        this.curIndex = index;
        for (let i = 0; i < friend.allIndex; ++i) {
            if (i == index) {
                this.viewNode[i].node.active = true;
                this.viewNode[i].warnNode.active = true;
                continue;
            }
            this.viewNode[i].node.active = false;
            this.viewNode[i].warnNode.active = false;
        }

    }
    SetClostButton(): void {
        let closeBtn: Node = this.node.getChildByName("btn_close");
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
}