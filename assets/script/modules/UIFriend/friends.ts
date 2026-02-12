import { _decorator, Button, color, Component, instantiate, Label, Node, Sprite, Toggle } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_FriendNormal } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_FriendNormal';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { uidUIArg } from './testFriend';
import { ShowTabData } from '../Common/ShowTab/UIShowTab';
import Network from '../../../GM/Network/Network';
import { UIBuyTimesUIArg } from '../Experience/UIBuyTimes';
import { UIShowTabChatData } from '../Chat/UIShowTabChat';
import { pb } from 'db://assets/GM/Protobuf/pb';
const { ccclass, property } = _decorator;
interface FriendState {
    node: Node;
    uid: number;
    time: number;
    lv: number;
};
@ccclass('friends')
export class friends extends Component {
    private friendSet: Node;
    private friendChildNode: Node;
    private friendNone: Node;
    private giveBtn: Node;
    private getBtn: Node;
    private deletBtn: Node;
    private retBtn: Node;
    private sureBtn: Node;
    private sureLabel: Label;
    private giveResidueLabel: Label;
    private haveFriendLabel: Label;
    private friendLimitLabel: Label;
    private getEnergyRedNode: Node;

    private refreshMap: Map<number, FriendState>;//方便后面更新节点状态
    private friendStateSet: FriendState[] = [];
    private uidSet: number[] = [];
    private giveMap: Map<number, () => void>;//方便进行赠送礼物回调
    private deleteGiveMap: Map<number, () => void>;//删除或者拉黑暂时储存的回调
    private deleteMap: Map<number, Toggle>;
    private giveCount: number;
    private giveLimit: number;
    private residue: number = 0;
    private FriendCount: number;

    protected onLoad(): void {
        GM.EventMgr.Listen([105], () => {
            this.ShowFriend();
        }, this)
    }
    start() {
        this.RefreshFriend();
        this.friendSet = this.node.getChildByPath("ScrollView/view/content");
        this.friendChildNode = instantiate(this.friendSet.children[0]);
        this.friendNone = this.node.getChildByPath("none");
        this.friendSet.removeAllChildren();
        this.giveBtn = this.node.getChildByPath("btn_group/btn_yijian");
        this.giveResidueLabel = this.node.getChildByPath("btn_group/btn_yijian/textGroup/times").getComponent(Label);
        this.deletBtn = this.node.getChildByPath("btn_delete");
        this.retBtn = this.node.getChildByPath("btn_back");
        this.sureBtn = this.node.getChildByPath("btn_yijianDelete");
        this.sureLabel = this.node.getChildByPath("btn_yijianDelete/textGroup/times").getComponent(Label);
        this.haveFriendLabel = this.node.getChildByPath("firendCount/num2").getComponent(Label);
        this.friendLimitLabel = this.node.getChildByPath("firendCount/num4").getComponent(Label);
        this.getEnergyRedNode = this.node.getChildByPath("btn_group/btn_get/red");
        this.giveMap = new Map<number, () => void>();
        this.deleteGiveMap = new Map<number, () => void>();
        this.refreshMap = new Map<number, FriendState>();
        this.deleteMap = new Map<number, Toggle>();
        this.giveMap.clear();
        this.refreshMap.clear();
        this.giveLimit = excel.Constant_constant[24].Value1;
        this.giveCount = GM.player.friendSystem.Gift.giftNum;
        this.InitFriend(Object.values(GM.player.friendSystem.friendInfo))
        this.UpdateFriendList();
        //好友上限
        this.friendLimitLabel.string = excel.Constant_constant[31].Value1.toString();
        this.InitAllButton();
        this.SetGiveResidueLabel();
    }

    /**刷新好友 */
    public RefreshFriend(): void {
        GM.Network.SendMsg(11508, {}, (proto, data: any) => {
            if (data.code == 0) {
                this.ShowFriend();
            }
        }, this)
    }

    InitAllButton(): void {
        this.GiveAllButton();
        this.GetAllButton();
        this.AllDeleteBtn();
    }
    //批量删除按钮
    AllDeleteBtn(): void {
        this.deletBtn.on(Button.EventType.CLICK, () => {
            if (this.FriendCount == 0) {
                Utils.ShowTip("暂无好友");
                return;
            }
            this.retBtn.active = true;
            this.deletBtn.active = false;
            this.sureBtn.active = true;
            this.giveBtn.active = false;
            this.getBtn.active = false;
            this.sureLabel.string = this.deleteMap.size.toString();
            this.deleteMap.clear();
            this.ShowFriendToggle();
        })
        this.retBtn.on(Button.EventType.CLICK, () => {
            this.deletBtn.active = true;
            this.retBtn.active = false;
            this.sureBtn.active = false;
            this.giveBtn.active = true;
            this.getBtn.active = true;
            this.sureLabel.string = this.deleteMap.size.toString();
            this.deleteMap.clear();
            this.HideFriendToggle();
        })
        this.sureBtn.on(Button.EventType.CLICK, () => {
            if (this.deleteMap.size == 0) {
                //没有选择
                Utils.ShowTip(excel.Message_mes[110016].message_zh_CN);
                return;
            }
            let decision: boolean[] = [false];
            GM.UIMgr.Open(UIEnum.UIBuyTimes, {
                messageId: 110014,
                title: "",
                cost: 0,
                decision: decision,
                callBack: () => {
                    if (decision[0]) {
                        GM.Network.SendMsg(11506, { fUid: Array.from(this.deleteMap.keys()) }, (proto, data: any) => {
                            if (data.code == 0) {
                                for (const toggle of this.deleteMap.values()) {
                                    toggle.isChecked = false;
                                }
                                this.deleteMap.clear();
                                this.sureLabel.string = this.deleteMap.size.toString();
                            }

                        }, this)
                        return;
                    }
                }
            } as UIBuyTimesUIArg)
        })
    }
    //展示用户删除toggle
    ShowFriendToggle(): void {
        for (const friend of this.refreshMap.values()) {
            let toggle: Toggle = friend.node.getChildByPath("Layout/Toggle").getComponent(Toggle);
            toggle.isChecked = false;
            toggle.node.active = true;
            friend.node.getChildByPath("btn_zengsong").active = false;
        }
    }
    HideFriendToggle(): void {
        for (const friend of this.refreshMap.values()) {
            let toggle: Toggle = friend.node.getChildByPath("Layout/Toggle").getComponent(Toggle);
            toggle.isChecked = false;
            toggle.node.active = false;
            friend.node.getChildByPath("btn_zengsong").active = true;

        }
    }
    public ToggleChangeCallback(event, customEventData) {
        if (event.isChecked) {
            //加入删除列表
            this.deleteMap.set(Number(event.node.parent.parent.name), event.node);
            this.sureLabel.string = this.deleteMap.size.toString();
        } else {
            this.deleteMap.delete(Number(event.node.parent.parent.name));
            this.sureLabel.string = this.deleteMap.size.toString();
        }
    }
    //一键赠送按钮
    GiveAllButton(): void {
        this.giveBtn.on(Button.EventType.CLICK, () => {
            if (this.giveCount + 1 > this.giveLimit) {
                Utils.ShowTip(excel.Message_mes[110001].message_zh_CN);
                return;
            }
            //按顺序赠送
            for (let i = 0; i < this.friendStateSet.length; ++i) {
                if (this.giveCount + this.uidSet.length >= this.giveLimit) {
                    break;
                }
                let value = this.giveMap.get(this.friendStateSet[i].uid);
                if (!value) {
                    //已经赠送过了
                    continue;
                }
                value();
            }
            // for (let value of this.giveMap.values()) {
            //     if (this.giveCount + this.uidSet.length >= this.giveLimit) {
            //         break;
            //     }
            //     value();
            // }
            this.SendTONetWork();
        })
    }
    //领取体力按钮
    GetAllButton(): void {
        let getAllBtn: Node = this.node.getChildByPath("btn_group/btn_get");
        this.getBtn = getAllBtn;
        getAllBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIFriendEnergy);
        })
    }
    //领取体力按钮
    GetEnergyButton(): void {

    }
    /**初始化添加的好友 */
    InitFriend(friendLists: PB_t_FriendNormal[]): void {
        let length = friendLists.length;
        let allLength = 0;
        let i: number = 0;
        for (; i < length; ++i) {
            if (!friendLists[i].lv) {
                continue;
            }
            let friendList = friendLists[i];
            let friendNode: Node = instantiate(this.friendChildNode);
            this.InitFriendShow(friendNode, friendList);
            ++allLength;
        }
        //初始化好友数
        this.FriendCount = allLength;
        this.ShowFriend();
    }
    //初始化好友所有显示
    InitFriendShow(friendNode: Node, friendList: PB_t_FriendNormal) {
        friendNode.name = friendList.fUid.toString();
        this.SetFriendName(friendNode, friendList.fName, friendList.area);
        this.SetFriendLevel(friendNode, friendList.lv);
        this.SetFriendPower(friendNode, friendList.power);
        this.SetLoginState(friendNode, friendList);
        this.ListenFriendState(friendNode, friendList.fUid);
        let otherInfo = { uid: friendList.fUid, playerName: friendList.fName, level: friendList.lv, power: friendList.power, icon: friendList.head };
        this.InitOprateFriendButton(friendNode, otherInfo);
        this.ChatButton(friendNode, friendList)
        this.SetGiveButton(friendNode, friendList);
        let tempfriendState: FriendState = {
            node: friendNode,
            lv: friendList.lv,
            time: friendList.online,
            uid: friendList.fUid
        };
        this.friendStateSet.push(tempfriendState);
        this.refreshMap.set(friendList.fUid, tempfriendState);
    }
    //当无人可赠送时修改一键按钮
    ChangeTogetherButton(): void {
        if (this.giveMap) {
            if (this.giveMap.size == 0 || this.residue == 0) {
                //置灰
                this.giveBtn.getComponent(Button).interactable = false;
                this.giveBtn.getComponent(Sprite).grayscale = true;
                return;
            }
            this.giveBtn.getComponent(Button).interactable = true;
            this.giveBtn.getComponent(Sprite).grayscale = false;
        }
    }
    /**设置剩余赠送次数 */
    SetGiveResidueLabel(): void {
        this.giveCount = GM.player.friendSystem.Gift.giftNum;
        this.residue = this.giveLimit - this.giveCount;
        this.giveResidueLabel.string = this.residue.toString();
        if (this.residue == 0) {
            this.giveResidueLabel.color = color(226, 19, 11);
        }
        this.ChangeTogetherButton();
    }
    //操作好友按钮
    InitOprateFriendButton(friendNode: Node, data: any): void {
        let operateBtn: Node = friendNode.getChildByPath("Layout/mea/Head/Node");
        operateBtn.off(Button.EventType.CLICK);
        operateBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIPlayerInfoTip, data as any);
        }, this);
    }
    /**私聊按钮 */
    ChatButton(friendNode: Node, friendList: PB_t_FriendNormal): void {
        let chatBtn: Node = friendNode.getChildByName("Chat");

        chatBtn.off(Button.EventType.CLICK);
        chatBtn.on(Button.EventType.CLICK, () => {
            // let data: ShowTabData = {
            //     titleNames: ['招募', '跨服', '私聊', '军团', '组队'],
            //     tabNames: ['招募', '跨服', '私聊', '军团', '组队'],
            //     views: [UIEnum.UIChatParticulars],
            //     defaultSelectTabIndex: 2,
            //     otherData: { frinedId: friendList.fUid }
            // };
            // GM.UIMgr.Open(UIEnum.UIShowTab, data as any);
            let strArr = ['招募', '配置求助', '跨服', '私聊', '仙盟', '赛季', '联盟']
            let guildLock = GM.player.guildSystem.guildBaseInfo.guildId ? true : false
            let lock = [false, false, true, true, guildLock, false, false]
            let newData: UIShowTabChatData = {
                index: 3,//索引，从0开始
                titleNames: strArr,
                isLock: lock,//是否锁定ta
                otherData: { frinedId: friendList.fUid }
            }
            GM.UIMgr.Open(UIEnum.UIShowTabChat, newData as any);
        }, this);
    }
    /**设置赠送按钮 */
    SetGiveButton(friendNode: Node, friendList: PB_t_FriendNormal): void {
        let giveState: number = GM.player.friendSystem.Gift.giftList[friendList.fUid] ? GM.player.friendSystem.Gift.giftList[friendList.fUid] : 0;
        let giftBtn: Node = friendNode.getChildByName("btn_zengsong");
        if (giveState == 1) {
            //已经送过体力
            this.AlreadygiveEnergy(giftBtn);
            return;
        }
        this.SetGiveEnergyButton(giftBtn, friendList.fUid);
    }
    //已赠送
    AlreadygiveEnergy(giftBtn: Node): void {
        giftBtn.getComponent(Button).interactable = false;
        giftBtn.getComponent(Sprite).grayscale = true;
        giftBtn.getChildByName("Label").active = false;
        giftBtn.getChildByName("Label2").active = true;
    }
    /**发送协议给后端 */
    SendTONetWork(): void {
        if (this.uidSet.length == 0) {
            return;
        }
        GM.Network.SendMsg(11504, {
            fUid: this.uidSet
        }, (proto, data: any) => {
            if (data.code == 0) {
                Utils.ShowTip(excel.Message_mes[110006].message_zh_CN);
                for (let value of this.uidSet) {
                    this.giveMap.delete(value);
                }
                this.SetGiveResidueLabel();
            }
            this.uidSet.length = 0;
        }, this)
    }
    //设置赠送事件
    SetGiveEnergyButton(giftBtn: Node, uid: number): void {
        this.giveMap.set(uid, () => {
            this.uidSet.push(uid)
            this.AlreadygiveEnergy(giftBtn);
        })
        giftBtn.off(Button.EventType.CLICK)
        giftBtn.on(Button.EventType.CLICK, () => {
            if (this.giveCount + 1 > this.giveLimit) {
                Utils.ShowTip(excel.Message_mes[110001].message_zh_CN);
                return;
            }
            this.giveMap.get(uid)();
            this.SendTONetWork();
        })
    }
    /**设置在线或者离线状态 */
    SetLoginState(friendNode: Node, friendList: PB_t_FriendNormal): void {
        let onlineState: Node = friendNode.getChildByName("state");
        let onlineNode: Node = onlineState.getChildByName("online");
        let offlienNode: Node = onlineState.getChildByName("offonline");
        if (friendList.online == 1) {
            //默认是在线
            this.SetOnline(onlineNode, offlienNode);
            return;
        }
        this.SetOffline(onlineState, onlineNode, offlienNode, friendList.online);
    }
    //在线状态
    SetOnline(onlineNode: Node, offlienNode: Node): void {
        onlineNode.active = true;
        offlienNode.active = false;
    }
    //离线状态
    SetOffline(onlineState: Node, onlineNode: Node, offlienNode: Node, time: number): void {
        let offLineLabel: Label = onlineState.getChildByName("offonline").getComponent(Label);
        onlineNode.active = false;
        offlienNode.active = true;
        let nowtime: number = Network.getInstance().GetServerTime();//Math.floor(Date.now() / 1000);
        let timeInterval = nowtime - time;
        if (timeInterval <= 60) {
            offLineLabel.string = "刚刚离线";
            return;
        }
        if (timeInterval <= (60 * 60)) {
            offLineLabel.string = "离线" + Math.floor(timeInterval / 60).toString() + "分钟";
            return;
        }
        if (timeInterval <= (24 * 60 * 60)) {
            offLineLabel.string = "离线" + Math.floor(timeInterval / (60 * 60)).toString() + "小时";
            return;
        }
        if (timeInterval <= (10 * 24 * 60 * 60)) {
            offLineLabel.string = "离线" + Math.floor(timeInterval / (24 * 60 * 60)).toString() + "天";
            return;
        }
        offLineLabel.string = "离线十天以上";
    }
    /**设置好友的姓名和区服信息 */
    SetFriendName(friendNode: Node, name: string, area: number): void {
        let nameLabel: Label = friendNode.getChildByPath("Layout/mea/Name").getComponent(Label);
        nameLabel.string = name + '(' + area.toString() + "服)";
    }
    /**设置好友等级 */
    SetFriendLevel(friendNode: Node, level: number): void {
        let levelLabel: Label = friendNode.getChildByPath("Layout/mea/level/num").getComponent(Label);
        levelLabel.string = level.toString();
    }
    /**设置好友头像框 */
    SetFriendHead(friendNode: Node, HeadName: string) {

    }
    /**设置好友战力 */
    SetFriendPower(friendNode: Node, power: number): void {
        let powerLabel: Label = friendNode.getChildByPath("Layout/mea/Power/num").getComponent(Label);
        powerLabel.string = power.toString();
    }
    UpdateFriendList() {
        GM.EventMgr.Listen(["player.friendSystem.friendInfo.*"], (proto, data: any) => {
            let uid: number = Number(data.key);
            let friendList: PB_t_FriendNormal = GM.player.friendSystem.friendInfo[data.key];
            if (!friendList) {
                //被拉黑或者删除
                this.UpdateFriendShow(uid);
                return;
            }
            //新增好友
            this.UpdataFriendState(friendList, uid);
            this.haveFriendLabel.string = this.FriendCount.toString();
            this.ChangeTogetherButton()
        }, this)
    }
    /**监听好友状态 */
    ListenFriendState(friendNode: Node, id: number) {
        //网络变化
        GM.EventMgr.Listen(["player.friendSystem.friendInfo." + id.toString() + ".online"], (proto, data: any) => {
            let friendList: PB_t_FriendNormal = GM.player.friendSystem.friendInfo[id];
            //改变数据
            this.SetLoginState(friendNode, friendList);
        }, this)
        //战力变化
        GM.EventMgr.Listen(["player.friendSystem.friendInfo." + id.toString() + ".power"], (proto, data: any) => {
            let friendList: PB_t_FriendNormal = GM.player.friendSystem.friendInfo[id];
            //改变数据
            this.SetFriendPower(friendNode, friendList.power);
        }, this)
        //头像框变化
        GM.EventMgr.Listen(["player.friendSystem.friendInfo." + id.toString() + ".headFrame"], (proto, data: any) => {

        }, this)
        //头像变化
        GM.EventMgr.Listen(["player.friendSystem.friendInfo." + id.toString() + ".head"], (proto, data: any) => {

        }, this)
        //等级变化
        GM.EventMgr.Listen(["player.friendSystem.friendInfo." + id.toString() + ".lv"], (proto, data: any) => {
            let friendList: PB_t_FriendNormal = GM.player.friendSystem.friendInfo[id];
            //改变数据
            this.SetFriendLevel(friendNode, friendList.lv);
        }, this)
        //姓名变化
        GM.EventMgr.Listen(["player.friendSystem.friendInfo." + id.toString() + ".fName"], (proto, data: any) => {
            let friendList: PB_t_FriendNormal = GM.player.friendSystem.friendInfo[id];
            //改变数据
            this.SetFriendName(friendNode, friendList.fName, friendList.area);
        }, this)
        // //性别变化
        // GM.EventMgr.Listen(["player.friendSystem.friendInfo." + id.toString() + ".sex"], (proto, data: any) => {
        //     let friendList: PB_t_FriendInfo = GM.player.friendSystem.friendInfo[id];
        //     //改变数据
        //     this.SetFriendLevel(friendNode, friendList.lv);
        // }, this)
    }

    /**控制好友显示 */
    UpdateFriendShow(uid: number): void {
        //储存删除的好友
        this.deleteGiveMap.set(uid, this.giveMap.get(uid));
        this.giveMap.delete(uid);


        let tempFriendState: FriendState = this.refreshMap.get(uid);
        tempFriendState.node.active = false;
        --this.FriendCount;
        this.haveFriendLabel.string = this.FriendCount.toString();
    }
    /**更新好友状态 */
    UpdataFriendState(friendList: PB_t_FriendNormal, uid: number): void {
        let tempFriendState: FriendState = this.refreshMap.get(uid);
        if (!tempFriendState) {
            //节点不存在
            let tempFriendNode = instantiate(this.friendChildNode);
            this.InitFriendShow(tempFriendNode, friendList);
            ++this.FriendCount;
            this.ShowFriend();
            return;
        }
        //恢复到待赠送区
        this.giveMap.set(uid, this.deleteGiveMap.get(uid));
        this.deleteGiveMap.delete(uid);
        if (!tempFriendState.node.active) {
            ++this.FriendCount
            tempFriendState.node.active = true;
        }
        tempFriendState.lv = friendList.lv;
        tempFriendState.time = friendList.online;
        tempFriendState.node.getChildByPath("Layout/Toggle").getComponent(Toggle).isChecked = false;
        this.ShowFriend();
    }
    //将好友排序并展示
    ShowFriend(): void {
        this.friendSet.removeAllChildren();
        //好友总数
        this.haveFriendLabel.string = this.FriendCount.toString();
        this.SortFriend();
        if (this.FriendCount == 0) {
            this.friendNone.active = true;
            return;
        }
        this.friendNone.active = false;
        //保存到展示节点
        for (let value of this.friendStateSet) {
            this.friendSet.addChild(value.node);
        }
    }
    SortFriend(): void {
        //降序
        this.friendStateSet.sort((a: FriendState, b: FriendState) => {
            if (b.time == a.time) {
                return b.lv - a.lv;
            }
            //当在线时
            if (a.time == 1) {
                return -1;
            }
            if (b.time == 1) {
                return 1;
            }
            return b.time - a.time;
        })
    }
}


