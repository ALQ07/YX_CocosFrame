import { _decorator, Button, color, Component, instantiate, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_FriendNormal } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_FriendNormal';
import GM from '../../../GM/GM';
import Network from '../../../GM/Network/Network';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import Utils from '../../../GM/Utils/Utils';
import { LevelType } from 'db://assets/plugin/FightUtils';
const { ccclass, property } = _decorator;

export interface TeamUpUIArg extends UIArg {
    curLevelId: number;//当前关卡id
}
interface InviteList {
    callBcak: () => void;//邀请回调
    uid: number;//受邀人id
    leisure: boolean;//是否空闲
}
interface WaitList {
    timeStamp: number;//邀请时间戳
    timeLabel: Label;//显示节点
    recoverCallback: () => void;//恢复回调
}
enum InviteIndex {
    recommend = 0,
    friend = 1
}
@ccclass('UITeamUp')
export class UITeamUp extends Component {
    private curLevelId: number;
    private recommmendList: PB_t_FriendNormal[] = [];
    private recommendListRefresh: boolean = false;
    private friendList: PB_t_FriendNormal[] = [];
    private inviteList: InviteList[][] = [];
    private waitList: Map<number, WaitList>[] = [];
    private waitOver: number[][] = [];
    private uidList: number[] = [];
    private limitCount: number;


    private selectFriend: Node;
    private friendLayer: Node;
    private friendNodeSet: Node;
    private friendAllInviteBtn: Node;
    private friendAcquire: Label;
    private friendRedius: Label;
    private friendNone: Node;
    private recommendLayer: Node;
    private recommendNodeSet: Node;
    private recruitmentBtn: Node;
    private recommendAllInviteBtn: Node;
    private recommendAcquire: Label;
    private recommendRedius: Label;
    private selectRecommend: Node;
    private friendNode: Node;
    protected onLoad(): void {
        this.curLevelId = this.node.getComponent(UIComponent).arg.curLevelId;

        this.recommendLayer = this.node.getChildByPath("RecommendList");
        this.recommendNodeSet = this.recommendLayer.getChildByPath("ScrollView/view/content");
        this.recruitmentBtn = this.recommendLayer.getChildByPath("btn_group/btn_yijian");
        this.recommendAllInviteBtn = this.recommendLayer.getChildByPath("btn_group/btn_get");
        this.recommendAcquire = this.recommendLayer.getChildByPath("btn_group/textGroup/times").getComponent(Label);
        this.recommendRedius = this.recommendLayer.getChildByPath("btn_group/textGroup/redius").getComponent(Label);
        this.selectRecommend = this.node.getChildByPath("Tab/tab0")
        this.friendLayer = this.node.getChildByPath("FriendList");
        this.friendNodeSet = this.friendLayer.getChildByPath("ScrollView/view/content");
        this.friendAllInviteBtn = this.friendLayer.getChildByPath("btn_group/btn_get");
        this.friendNode = instantiate(this.friendNodeSet.children[0]);
        this.friendAcquire = this.friendLayer.getChildByPath("btn_group/textGroup/times").getComponent(Label);
        this.friendRedius = this.friendLayer.getChildByPath("btn_group/textGroup/redius").getComponent(Label);
        this.friendNone = this.friendLayer.getChildByPath("none");
        this.friendNodeSet.removeAllChildren();//方便统一处理
        this.recommendNodeSet.removeAllChildren();
        this.selectFriend = this.node.getChildByPath("Tab/tab1");

        this.limitCount = excel.Constant_constant[46].Value1;
        this.waitList[InviteIndex.recommend] = new Map<number, WaitList>();
        this.waitList[InviteIndex.friend] = new Map<number, WaitList>();
        this.inviteList[InviteIndex.recommend] = [];
        this.inviteList[InviteIndex.friend] = [];
        this.waitOver[InviteIndex.recommend] = [];
        this.waitOver[InviteIndex.friend] = [];
    }
    start() {
        this.InitData();
        this.InitAllButton();
        this.SetRecommendInviteeInfo();
        let friendHasSelect: Node = this.selectFriend.getChildByPath("select");
        let recommendHasSelect: Node = this.selectRecommend.getChildByPath("select");
        recommendHasSelect.active = true;
        friendHasSelect.active = false;
    }
    InitData(): void {
        //修改奖励以及次数的显示
        this.recommendAcquire.string = this.friendAcquire.string = excel.Constant_constant[47].Value3[0][1].toString();
        let recommendLimitLabel: Label = this.node.getChildByPath('RecommendList/btn_group/textGroup/Label-003').getComponent(Label);
        let friendLimitLabel: Label = this.node.getChildByPath('FriendList/btn_group/textGroup/Label-003').getComponent(Label);
        recommendLimitLabel.string = friendLimitLabel.string = recommendLimitLabel.string.replace('%d', this.limitCount.toString());
    }
    //设置待邀请信息
    SetRecommendInviteeInfo(): void {
        GM.Network.SendMsg(11721, {
            op: 1,
            lv: this.curLevelId,
            partner: [0]
        }, (proto, data: any) => {
            if (data.code == 0) {
                this.recommmendList = data.partnerList;
                this.ShowRecommend();
                let residue: number = data.additionalGoldTimes;
                if (Number(this.recommendRedius.string) != residue) {
                    if (residue == 0) {
                        this.recommendRedius.color = color(255, 0, 0)
                    }
                    this.recommendRedius.string = residue.toString();
                }
            }
        }, this)
    }
    //设置好友信息
    SetfriendInfo(): void {
        GM.Network.SendMsg(11721, {
            op: 2,
            lv: this.curLevelId,
            partner: [0]
        }, (proto, data: any) => {
            if (data.code == 0) {
                this.friendList = data.partnerList;
                this.ShowFriend();
                let residue: number = this.limitCount - data.time;
                if (Number(this.friendRedius.string) != residue) {
                    if (residue == 0) {
                        this.friendRedius.color = color(255, 0, 0)
                    }
                    this.friendRedius.string = residue.toString();
                }
            }
        }, this)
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
    /**设置邀请按钮 */
    SetInviteButton(friendNode: Node, index: number, inviteIndex: InviteIndex): void {
        let inviteBtn: Node = friendNode.getChildByPath("btn_yaoqign");
        let inviteLabel: Node = friendNode.getChildByPath("btn_yaoqign/Label");
        let timeLabel: Node = friendNode.getChildByPath("btn_yaoqign/time");
        this.inviteList[inviteIndex][index] = {
            callBcak: (): void => {
                inviteLabel.active = false;
                inviteBtn.getComponent(Button).interactable = false;
                inviteBtn.getComponent(Sprite).grayscale = true;
                timeLabel.active = true;
                this.inviteList[inviteIndex][index].leisure = false;
                this.uidList.push(this.inviteList[inviteIndex][index].uid);
                //进入等待队列
                let timeStamp: number = Network.getInstance().GetServerTime() + 60;
                let waitIndex: number = this.waitList[inviteIndex].size;
                let waitData: WaitList = {
                    recoverCallback: (): void => {
                        timeLabel.active = false;
                        inviteBtn.getComponent(Button).interactable = true;
                        inviteBtn.getComponent(Sprite).grayscale = false;
                        inviteLabel.active = true;
                        this.inviteList[inviteIndex][index].leisure = true;
                    },
                    timeStamp: timeStamp,
                    timeLabel: timeLabel.getComponent(Label)
                }
                this.waitList[inviteIndex].set(waitIndex, waitData);
            },
            uid: 0,
            leisure: true
        }
        inviteBtn.on(Button.EventType.CLICK, () => {
            const sceneData = excel.Scene_Scene[this.curLevelId];
            if (sceneData.Scene_type == LevelType.Global) {
                if (!GM.player.bagMap[1007]) {
                    Utils.ShowTip('入场卷不足');
                    return;
                }
                if (GM.player.bagMap[1007].itemNum < sceneData.cost[0][1]) {
                    Utils.ShowTip('入场卷不足');
                    return;
                }
            }
            this.inviteList[inviteIndex][index].callBcak();
            this.SendToNet();
        })
    }
    //发送给后端
    SendToNet(): void {
        GM.Network.SendMsg(11721, {
            op: 3,
            lv: this.curLevelId,
            partner: this.uidList
        }, (proto, data: any) => {
            switch (data.code) {
                case 0:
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
                    break;
            }
            if (data.code == 0) {

            }
        }, this)
        this.uidList.length = 0;

    }
    /**设置好友战力 */
    SetFriendPower(friendNode: Node, power: number): void {
        let powerLabel: Label = friendNode.getChildByPath("Power/num").getComponent(Label);
        powerLabel.string = power.toString();
    }
    //体力是否足够
    EnoughEnergy(friendNode: Node, haveEnergy: number): void {
        let lowEnergy: Node = friendNode.getChildByName("lowEnergy");
        let inviteBtn: Node = friendNode.getChildByName("btn_yaoqign");
        if (haveEnergy < 5) {
            lowEnergy.active = true;
            inviteBtn.active = false;
            return;
        }
        lowEnergy.active = false;
        inviteBtn.active = true;

    }
    //初始化人物信息
    InitPeopleShow(friendNode: Node, list: PB_t_FriendNormal) {
        this.SetFriendName(friendNode, list.fName, list.area);
        this.SetFriendLevel(friendNode, list.lv);
        this.SetFriendPower(friendNode, list.power);
        this.EnoughEnergy(friendNode, list.energy);
    }

    //展示推荐
    ShowRecommend(): void {
        let i: number = 0;
        for (; i < this.recommmendList.length; ++i) {
            let friendNode: Node = this.recommendNodeSet.children[i];
            let recommmendList: PB_t_FriendNormal = this.recommmendList[i];
            if (!friendNode) {
                friendNode = instantiate(this.friendNode);
                this.recommendNodeSet.addChild(friendNode);
                this.SetInviteButton(friendNode, i, InviteIndex.recommend)
            }
            friendNode.active = true;
            this.inviteList[InviteIndex.recommend][i].uid = recommmendList.fUid;
            this.InitPeopleShow(friendNode, recommmendList);
            this.recommendListRefresh = true;
        }
        //隐藏多余节点
        for (; i < this.recommendNodeSet.children.length; ++i) {
            this.recommendNodeSet.children[i].active = false;
        }
    }
    //展示好友
    ShowFriend(): void {
        let i: number = 0;
        for (; i < this.friendList.length; ++i) {
            let friendNode: Node = this.friendNodeSet.children[i];
            let friendList: PB_t_FriendNormal = this.friendList[i];
            if (!friendNode) {
                friendNode = instantiate(this.friendNode);
                this.friendNodeSet.addChild(friendNode);
                this.SetInviteButton(friendNode, i, InviteIndex.friend)
            }
            friendNode.active = true;
            this.inviteList[InviteIndex.friend][i].uid = friendList.fUid;
            this.InitPeopleShow(friendNode, friendList);
        }
        if (i == 0) {
            //没有好友推荐
            this.friendNone.active = true;
        } else {
            this.friendNone.active = false;
        }
        //隐藏多余节点
        for (; i < this.friendNodeSet.children.length; ++i) {
            this.friendNodeSet.children[i].active = false;
        }

    }
    //选择展示页面
    SelectLayer(): void {
        let friendHasSelect: Node = this.selectFriend.getChildByPath("select");
        let recommendHasSelect: Node = this.selectRecommend.getChildByPath("select");
        this.selectFriend.on(Button.EventType.CLICK, () => {
            if (this.friendLayer.active) {
                //当前在好友邀请界面
                return;
            }
            //按钮
            friendHasSelect.active = true;
            recommendHasSelect.active = false;
            //页面
            this.friendLayer.active = true;
            this.recommendLayer.active = false;

            this.SetfriendInfo();
        })
        this.selectRecommend.on(Button.EventType.CLICK, () => {
            if (this.recommendLayer.active) {
                //当前在推荐界面
                return;
            }
            //按钮
            friendHasSelect.active = false;
            recommendHasSelect.active = true;
            //页面
            this.friendLayer.active = false;
            this.recommendLayer.active = true;

            this.SetRecommendInviteeInfo();
        })
    }
    InitAllButton(): void {
        this.SetCloseBtn();
        this.SelectLayer();
        this.SetRecommendAllInviteButton();
        this.SetFriendAllInviteButton();
    }
    //关闭按钮
    SetCloseBtn(): void {
        let closeBtn: Node = this.node.getChildByPath("btn_close");
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node)
        });
    }
    //推荐一键邀请按钮
    SetRecommendAllInviteButton(): void {
        this.recommendAllInviteBtn.on(Button.EventType.CLICK, () => {
            const sceneData = excel.Scene_Scene[this.curLevelId];
            if (sceneData.Scene_type == LevelType.Global) {
                if (!GM.player.bagMap[1007]) {
                    Utils.ShowTip('入场卷不足');
                    return;
                }
                if (GM.player.bagMap[1007].itemNum < sceneData.cost[0][1]) {
                    Utils.ShowTip('入场卷不足');
                    return;
                }
            }
            this.InviteAllPeople(InviteIndex.recommend);
        })
    }
    //好友一键邀请
    SetFriendAllInviteButton(): void {
        this.friendAllInviteBtn.on(Button.EventType.CLICK, () => {
            this.InviteAllPeople(InviteIndex.friend);
        })
    }
    //将没有邀请的放入待邀请列表
    InviteAllPeople(inviteIndex: InviteIndex) {
        this.inviteList[inviteIndex].forEach((value) => {
            if (value.leisure) {
                value.callBcak();
            }
        })
        this.SendToNet();
    }
    protected update(dt: number): void {
        let curTimeStamp: number = Network.getInstance().GetServerTime()//Math.floor(Date.now() / 1000);
        //倒计时
        for (let i = 0; i < 2; ++i) {
            for (const [key, value] of this.waitList[i]) {
                let interval: number = value.timeStamp - curTimeStamp;
                if (interval <= 0 || (this.recommendListRefresh && i == 0)) {
                    //倒计时结束||推荐列表刷新
                    value.recoverCallback();
                    this.waitOver[i].push(key);
                    continue;
                }
                value.timeLabel.string = interval.toString().padStart(2, '0') + 's';
            }
        }
        this.recommendListRefresh = false;
        //清空倒计时结束的
        for (let i = 0; i < 2; ++i) {
            for (let j = 0; j < this.waitOver[i].length; ++j) {
                this.waitList[i].delete(this.waitOver[i][j]);
            }
            this.waitOver[i].length = 0;
        }

    }
}


