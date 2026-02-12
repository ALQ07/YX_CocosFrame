import { _decorator, Button, color, Component, instantiate, Label, Node } from 'cc';
import GM from '../../../GM/GM';
import { PB_t_FriendNormal } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_FriendNormal';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIFriendAdd')
export class UIFriendAdd extends Component {
    private friendSet: Node;
    private friendChildNode: Node;
    private logNode: Node;
    private getResidueLabel: Label;

    private roleId: Map<number, () => void>;//方便后面进行全部操作
    private uidSet: number[] = [];
    private energyNum: number;//获得的体力数
    private energyLimit: number;//领取上限
    private alreadyGetEnergy: number;
    protected onLoad(): void {
        this.friendSet = this.node.getChildByPath("bg/ScrollView/view/content");
        this.friendChildNode = instantiate(this.friendSet.children[0]);
        this.friendSet.removeAllChildren();
        this.logNode = this.node.getChildByPath("bg/none");
        this.getResidueLabel = this.node.getChildByPath("bg/textGroup/times").getComponent(Label);
        this.roleId = new Map<number, () => void>();
        this.energyNum = excel.Constant_constant[26].Value1;
        this.energyLimit = excel.Constant_constant[25].Value1;
        this.alreadyGetEnergy = GM.player.friendSystem.Gift.harvestNum;

    }
    start() {
        this.SetEnergyNum(this.friendChildNode);
        this.InitFriend(Object.values(GM.player.friendSystem.bribe ? GM.player.friendSystem.bribe : []));
        this.getResidueLabel.string = (this.energyLimit - this.alreadyGetEnergy).toString();
        this.InitAllButton();
    }
    /**没有申请时 */
    ShowLog(): void {
        this.friendSet.active = false;
        this.logNode.active = true;
    }
    InitAllButton(): void {
        this.SetAllConSentButton();
        // this.SetCloseButton();
    }
    /**获取所有uid */
    GetAllUid(): number[] {
        let values: number[] = Array.from(this.roleId.keys());

        return values;

    }
    /**全部同意按钮 */
    SetAllConSentButton(): void {
        let allConSentBtn: Node = this.node.getChildByPath("bg/btn_receive");
        allConSentBtn.on(Button.EventType.CLICK, () => {
            if (this.roleId.size == 0) {
                return;
            }
            if (this.alreadyGetEnergy + 1 > this.energyLimit) {
                Utils.ShowTip(excel.Message_mes[110002].message_zh_CN);
                return;
            }
            for (let value of Array.from(this.roleId.values())) {
                if (this.alreadyGetEnergy + this.uidSet.length >= this.energyLimit) {
                    //人数已经满了
                    break;
                }
                value();
            }
            this.SendTONetWork();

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
        let allLength = 0;
        let i: number = 0;
        for (; i < length; ++i) {
            let friendList = friendLists[i];
            if (!friendList.lv) {
                continue;
            }
            let friendNode = this.friendSet.children[allLength];
            if (!friendNode) {
                friendNode = instantiate(this.friendChildNode);
                friendNode.setParent(this.friendSet);
            }
            this.InitFriendShow(friendNode, friendList);
            ++allLength;
        }
        if (allLength == 0) {
            this.ShowLog();
            return;
        }
    }
    //初始化好友所有显示
    InitFriendShow(friendNode: Node, friendList: PB_t_FriendNormal) {
        this.SetFriendName(friendNode, friendList.fName, friendList.area);
        this.SetFriendLevel(friendNode, friendList.lv);
        this.SetFriendPower(friendNode, friendList.power);
        this.SetGetButton(friendNode, friendList.fUid);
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
    /**设置好友头像框 */
    SetFriendHead(friendNode: Node, HeadName: string) {

    }
    /**设置好友战力 */
    SetFriendPower(friendNode: Node, power: number): void {
        let powerLabel: Label = friendNode.getChildByPath("Power/num").getComponent(Label);
        powerLabel.string = power.toString();
    }
    //设置领取的体力多少
    SetEnergyNum(friendNode: Node): void {
        let getEnergyLabel: Label = friendNode.getChildByPath("btn_receive/num").getComponent(Label);
        getEnergyLabel.string = this.energyNum.toString();
    }
    /**发送协议给后端 */
    SendTONetWork(): void {
        if (this.uidSet.length == 0) {
            return;
        }
        GM.Network.SendMsg(11505, {
            fUid: this.uidSet
        }, (proto, data: any) => {
            if (data.code == 0) {
                Utils.ShowTip(excel.Message_mes[110007].message_zh_CN);
                for (let value of this.uidSet) {
                    this.roleId.delete(value);
                }
                this.SetGiveResidueLabel();
                if (this.roleId.size == 0) {
                    this.ShowLog();
                }
            }
            this.uidSet.length = 0;
        }, this)
    }

    /**设置剩余赠送次数 */
    SetGiveResidueLabel(): void {
        this.alreadyGetEnergy = GM.player.friendSystem.Gift.harvestNum;
        let residue: number = (this.energyLimit - this.alreadyGetEnergy);
        this.getResidueLabel.string = residue.toString();
        if (residue == 0) {
            this.getResidueLabel.color = color(226, 19, 11);
        }
    }
    /**设置领取按钮 */
    SetGetButton(friendNode: Node, uid: number): void {
        this.roleId.set(uid, () => {
            friendNode.active = false;
            this.uidSet.push(uid);
        });
        let getBtn: Node = friendNode.getChildByName("btn_receive");
        getBtn.on(Button.EventType.CLICK, () => {
            if (this.alreadyGetEnergy + 1 > this.energyLimit) {
                Utils.ShowTip(excel.Message_mes[110002].message_zh_CN);
                return;
            }

            this.roleId.get(uid)();
            this.SendTONetWork();
        })

    }

}
