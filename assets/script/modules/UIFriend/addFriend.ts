import { _decorator, Button, Component, EditBox, instantiate, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_FriendNormal } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_FriendNormal';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('addFriend')
export class addFriend extends Component {
    private friendSet: Node;
    private friendChildNode: Node;
    private editLable: Label;
    private friendAddRedNode: Node;

    private uid: number;
    protected onLoad(): void {
        GM.EventMgr.Listen([105], () => {
            this.InitFriend(Object.values(GM.player.friendSystem.recommended ? GM.player.friendSystem.recommended : []))
        }, this)
        this.uid = GM.player.playerInfo.uid;
    }
    Init() {
        //初始化节点
        this.friendSet = this.node.getChildByPath("ScrollView/view/content");
        this.friendChildNode = instantiate(this.friendSet.children[0]);
        this.friendAddRedNode = this.node.getChildByPath("btn_group/btn_get/red");
        this.friendSet.removeAllChildren();
        this.editLable = this.node.getChildByPath("search/EditBox").getComponent(EditBox).textLabel;
        this.InitFriend(Object.values(GM.player.friendSystem.recommended ? GM.player.friendSystem.recommended : []))
        this.InitAllButton();
    }
    InitAllButton(): void {
        this.SetSearchFriendButton();
        this.SetRefreshButton();
        this.SetRequestFriendButton();
    }
    /**搜索好友按钮 */
    SetSearchFriendButton(): void {
        let searchBtn: Node = this.node.getChildByPath("search/icon");
        searchBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11507, {
                text: this.editLable.string
            }, (proto, data: any) => {
                if (data.code == 0) {
                    if (!data.roleInfo) {
                        //搜不到
                        Utils.ShowTip(excel.Message_mes[110010].message_zh_CN);
                        return;
                    }
                    this.InitFriend([data.roleInfo])
                }
            }, this)
        })
    }

    /**换一批按钮 */
    SetRefreshButton(): void {
        let cutBtn: Node = this.node.getChildByPath("btn_group/btn_yijian");
        cutBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11503, {}, (proto, data: any) => {
                this.InitFriend(Object.values(GM.player.friendSystem.recommended ? GM.player.friendSystem.recommended : []))
            }, this)
        })
    }
    /**好友申请按钮 */
    SetRequestFriendButton(): void {
        let requestBtn: Node = this.node.getChildByPath("btn_group/btn_get");
        requestBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIFriendAdd);
        })
    }
    /**初始化添加的好友 */
    InitFriend(friendLists: PB_t_FriendNormal[]): void {
        this.friendSet.children.forEach(one => one.active = false);
        friendLists.forEach((one, index) => {
            let temp = this.friendSet.children[index];
            if (!temp) {
                temp = instantiate(this.friendChildNode);
                this.friendSet.addChild(temp);
            }
            temp.active = true;
            this.InitFriendShow(temp, one);
        });
    }
    //初始化好友所有显示
    InitFriendShow(friendNode: Node, friendData: PB_t_FriendNormal) {
        this.SetFriendName(friendNode, friendData.fName, friendData.area);
        this.SetFriendLevel(friendNode, friendData.lv);
        this.SetFriendPower(friendNode, friendData.power);
        this.updateBtn(friendNode, friendData.fUid);
        let otherInfo = { uid: friendData.fUid, playerName: friendData.fName, level: friendData.lv, power: friendData.power, icon: friendData.head };
        this.SetFriendHead(friendNode, otherInfo);
    }

    updateBtn(friendNode: Node, uid: number) {
        const status = GM.player.friendSystem.getFriendStatus(uid);
        const btnNode = friendNode.getChildByPath('btn_zengsong');
        btnNode.off(Button.EventType.CLICK);
        btnNode.children.forEach((item, index) => {
            if (index == status) {
                item.active = true;
            } else {
                item.active = false;
            }
        })
        btnNode.getComponent(Sprite).grayscale = true;
        if (status == 2) {
            btnNode.getComponent(Sprite).grayscale = false;
            btnNode.on(Button.EventType.CLICK, () => {
                Utils.ShowTip(excel.Message_mes[110011].message_zh_CN);
            });
        }
        if (status == 0) {
            btnNode.getComponent(Sprite).grayscale = false;
            btnNode.on(Button.EventType.CLICK, () => {
                if (uid == this.uid) {
                    //自己申请自己
                    Utils.ShowTip(excel.Message_mes[110012].message_zh_CN);
                    return;
                }
                GM.Network.SendMsg(11500, {
                    fUid: [uid]
                }, (proto, data: any) => {
                    if (data.code == 0) {
                        this.updateBtn(friendNode, uid);
                    }
                }, this)
            });
        }
    }
    /**设置好友的姓名和区服信息 */
    SetFriendName(friendNode: Node, name: string, area: number): void {
        let nameLabel: Label = friendNode.getChildByName("Name").getComponent(Label);
        nameLabel.string = name + '(' + area.toString() + "服)";
    }
    /**设置好友等级 */
    SetFriendLevel(friendNode: Node, level: number): void {
        let levelLabel: Label = friendNode.getChildByPath("level/num").getComponent(Label);
        levelLabel.string = level.toString();
    }
    /**设置好友弹窗 */
    SetFriendHead(friendNode: Node, data: any) {
        let operateBtn: Node = friendNode.getChildByPath("Head/Node");
        operateBtn.off(Button.EventType.CLICK);
        operateBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIPlayerInfoTip, data as any);
        }, this);
    }
    /**设置好友战力 */
    SetFriendPower(friendNode: Node, power: number): void {
        let powerLabel: Label = friendNode.getChildByPath("Power/num").getComponent(Label);
        powerLabel.string = power.toString();
    }
}