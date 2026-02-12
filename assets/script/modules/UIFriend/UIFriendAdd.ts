import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import GM from '../../../GM/GM';
import { PB_t_FriendNormal } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_FriendNormal';
import Utils from '../../../GM/Utils/Utils';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
const { ccclass, property } = _decorator;

@ccclass('UIFriendAdd')
export class UIFriendAdd extends Component {
    private friendSet: Node;
    private friendChildNode: Node;
    private logNode: Node;
    private allConSentBtn: Node;
    private allRefuseBtn: Node;

    private roleId: Map<number, number>;//方便后面进行全部操作
    private roleNode: Map<number, Node>
    protected onLoad(): void {
        this.friendSet = this.node.getChildByPath("bg/ScrollView/view/content");
        this.friendChildNode = instantiate(this.friendSet.children[0]);
        this.logNode = this.node.getChildByPath("bg/none");
        this.allConSentBtn = this.node.getChildByPath("bg/btn_yes");
        this.allRefuseBtn = this.node.getChildByPath("bg/btn_no");
        this.roleId = new Map<number, number>();
        this.roleNode = new Map<number, Node>();
    }
    start() {
        this.InitFriend(Object.values(GM.player.friendSystem.friendApply ? GM.player.friendSystem.friendApply : []));
        this.InitAllButton();
    }
    /**没有申请时 */
    ShowLog(): void {
        this.friendSet.active = false;
        this.logNode.active = true;
        this.allConSentBtn.active = false;
        this.allRefuseBtn.active = false;
    }
    InitAllButton(): void {
        this.SetAllConSentButton();
        this.SetAllRefuseButton();
        // this.SetCloseButton();
    }
    /**获取所有uid */
    GetAllUid(): number[] {
        return Array.from(this.roleId.keys());
    }
    /**全部同意按钮 */
    SetAllConSentButton(): void {
        this.allConSentBtn.on(Button.EventType.CLICK, () => {
            if (this.roleId.size == 0) {
                return;
            }
            GM.Network.SendMsg(11501, {
                fUid: this.GetAllUid()
            }, (proto, data: any) => {
                if (data.code == 0) {
                    Utils.ShowTip(excel.Message_mes[110004].message_zh_CN);
                    this.roleNode.forEach((value: Node, key: number) => {
                        if (!GM.player.friendSystem.friendApply[key]) {
                            //找不到，已经添加成功
                            let uid: number = Number(key);
                            this.roleId.delete(uid);
                            this.roleNode.get(uid).active = false;
                            this.roleNode.delete(uid);
                        }
                    })
                    if (this.roleId.size == 0) {
                        this.ShowLog();
                    }
                }
                if (data.code == 3803) {
                    Utils.ShowTip(excel.Message_mes[110009].message_zh_CN);
                }
                if (data.code == 3804) {
                    Utils.ShowTip(excel.Message_mes[110008].message_zh_CN);
                }
            }, this)
        })
    }
    /**全部拒绝按钮 */
    SetAllRefuseButton(): void {
        this.allRefuseBtn.on(Button.EventType.CLICK, () => {
            if (this.roleId.size == 0) {
                return;
            }
            GM.Network.SendMsg(11502, {
                fUid: this.GetAllUid()
            }, (proto, data: any) => {
                if (data.code == 0) {
                    this.ShowLog();
                }
            }, this)
        })
    }
    /**关闭按钮 */
    SetCloseButton(): void {
        let closeBtn: Node = this.node.getChildByPath("bg/btn_close");
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    /**初始化正在请求的好友 */
    InitFriend(friendLists: PB_t_FriendNormal[]): void {
        let length = friendLists.length;
        let i: number = 0;
        let allInit: number = 0;
        if (length == 0) {
            this.ShowLog();
            return;
        }
        for (; i < length; ++i) {
            let friendList = friendLists[i];
            if (!friendList.lv) {
                //只更新有效的
                continue;
            }
            let friendNode = this.friendSet.children[allInit];
            if (!friendNode) {
                friendNode = instantiate(this.friendChildNode);
                friendNode.setParent(this.friendSet);
            }
            this.InitFriendShow(friendNode, friendList);
            ++allInit;
        }
        if (allInit == 0) {
            //全部失效
            this.ShowLog();
        }
    }
    //初始化好友所有显示
    InitFriendShow(friendNode: Node, friendList: PB_t_FriendNormal) {
        this.SetFriendName(friendNode, friendList.fName, friendList.area);
        this.SetFriendLevel(friendNode, friendList.lv);
        this.SetFriendPower(friendNode, friendList.power);
        this.SetFriendButton(friendNode, friendList.fUid);
        let otherInfo = { uid: friendList.fUid, playerName: friendList.fName, level: friendList.lv, power: friendList.power, icon: friendList.head };
        this.SetFriendHead(friendNode, otherInfo);
    }
    /**设置好友的姓名和区服信息 */
    SetFriendName(friendNode: Node, name: string, area: number): void {
        let nameLabel: Label = friendNode.getChildByName("Name").getComponent(Label);
        nameLabel.string = name + '(' + area.toString() + "服)";
    }
    /**设置好友等级 */
    SetFriendLevel(friendNode: Node, level: number): void {
        let levelLabel: Label = friendNode.getChildByPath("Head/Node/level/num").getComponent(Label);
        levelLabel.string = level.toString();
    }
    /**设置好友头像框 */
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
    /**设置同意或者拒绝按钮 */
    SetFriendButton(friendNode: Node, uid: number): void {
        this.roleId.set(uid, 1);
        this.roleNode.set(uid, friendNode);
        this.SetConsentButton(friendNode, uid);
        this.SetRefuseButton(friendNode, uid);
    }
    //同意
    SetConsentButton(friendNode: Node, uid: number): void {
        let consentBtn: Node = friendNode.getChildByName("btn_yes");
        consentBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11501, {
                fUid: [uid]
            }, (proto, data: any) => {
                if (data.code == 0) {
                    Utils.ShowTip(excel.Message_mes[110004].message_zh_CN);
                    this.roleId.delete(uid);
                    this.roleNode.get(uid).active = false;
                    this.roleNode.delete(uid);
                    if (this.roleId.size == 0) {
                        this.ShowLog();
                    }
                }
                if (data.code == 3803) {
                    Utils.ShowTip(excel.Message_mes[110009].message_zh_CN);
                }
                if (data.code == 3804) {
                    Utils.ShowTip(excel.Message_mes[110008].message_zh_CN);
                }
            }, this)
        })

    }
    //拒绝
    SetRefuseButton(friendNode: Node, uid: number): void {
        let refuseBtn: Node = friendNode.getChildByName("btn_no");
        refuseBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11502, {
                fUid: [uid]
            }, (proto, data: any) => {
                if (data.code == 0) {
                    this.roleId.delete(uid);
                    this.roleNode.get(uid).active = false;
                    this.roleNode.delete(uid);
                    if (this.roleId.size == 0) {
                        this.ShowLog();
                    }
                }
            }, this)
        })
    }

    update(deltaTime: number) {

    }
}


