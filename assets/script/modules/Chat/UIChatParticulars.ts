import { _decorator, Button, color, Component, EditBox, instantiate, Label, Layout, Node, RichText, ScrollView, Sprite, tween, UITransform } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_Chat } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_Chat';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { ShowTabView } from '../Common/ShowTab/UIShowTab';
import { Chat1 } from '../RedPointList/Chat1';
import { Chat2 } from '../RedPointList/Chat2';
const { ccclass, property } = _decorator;

export enum eMessageType {
    Null = 0,  //默认类型，不做处理
    Share = 1, //配置分享类型
}

export enum eChatType {
    /**聊天公告 暂无*/
    ChatTip = 0,
    /**招募 */
    Recruitment = 1,
    /**跨服 */
    CrossServer = 2,
    /**世界 */
    World = 3,
    /**私聊 */
    PrivateChat = 4,
    /**军团 */
    Army = 5,
    /**组队 */
    Team = 6
}
//重新登录会把跨服和世界、组队的聊天全部清掉
@ccclass('UIChatParticulars')
export class UIChatParticulars extends Component /*implements ShowTabView */ {
    private BaseChat: Node;
    private inputNode: Node = null;
    private sendBtn: Node = null;
    private expressionBtn: Node = null;
    private noMessageNode: Node = null;
    private expressionScv: Node = null;
    private expressionContent: Node = null;
    private editBox: EditBox = null;
    private message: Node = null;
    private messageContent: Node = null;
    private messageRecruit: Node = null;
    private messageRecruitOther: Node = null;
    private scrollView: ScrollView = null;

    //私聊额外的东西
    private privateChatNode: Node = null;
    private privateFriendContent: Node;
    private privateMassageContent: Node;
    private pcScv: ScrollView = null;
    private privateSendBtn: Node;
    private privateEditBox: EditBox;
    private privateExpressionBtn: Node;
    private closeChat: Node = null;
    private pcTitle: Label = null;
    private privateHaveMessage: Node;
    private privateNoMessage: Node;//没有消息
    private privateAddFriendMes: Node;
    private privateAddFriendMes2: Node;
    private selectFriendView: Node;
    private selectFriendContent: Node;
    private closeselectFriendViewBtn: Node;
    private privateTimeLabel: Label;

    //军团
    private GuildChat: Node = null

    private friendID: number;//当前选择私聊对象uuid
    private friendAry: Array<number> = [];

    private last_fromat: string;
    //-------------

    private messageHistory: any = null;
    private curChatType: eChatType;
    private curEditBox: EditBox;
    private maxWidth = 360

    protected onLoad(): void {
        // this.node.parent.parent.getChildByPath('tabScv/view/content/私聊').getChildByPath('red').active = true;
        // this.node.parent.parent.getChildByPath('tabScv/view/content/私聊').getChildByPath('red').addComponent(Chat1);
        this.initNode();
        this.init();
        this.initEvent();
        this.initExpression();


    }

    public changeView(tabName: number) {     //切换不同的聊天界面处理  仅招募和其他不一样
        if (!tabName) return;

        console.log('tabName：' + tabName);
        this.inputNode.active = tabName !== 0;
        this.clearEditBoxStr();

        this.BaseChat.active = false;
        this.privateChatNode.active = false;
        this.GuildChat.active = false;
        this.curEditBox = this.editBox;


        switch (tabName) {
            case 0:
                this.curChatType = eChatType.Recruitment;
                break;
            case 1:
                this.curChatType = eChatType.CrossServer;
                this.BaseChat.active = true;
                this.showMessage(this.curChatType, true);
                break;
            case 2:
                this.curChatType = eChatType.World;
                this.BaseChat.active = true;
                this.showMessage(this.curChatType, true);
                break;
            case 3:
                this.curChatType = eChatType.PrivateChat;
                this.curEditBox = this.privateEditBox;
                this.privateChatNode.active = true;
                this.updatePrivateChat();
                break;
            case 4:
                this.curChatType = eChatType.Army;
                this.showMessage(this.curChatType, false);
                this.GuildChat.active = true;
                break;
            case 5:
                this.curChatType = eChatType.Team;
                this.showMessage(this.curChatType, true);
                break;
            default:
                break;
        }

        this.curEditBox.string = '';
        let messageType = this.node.parent.getComponent(UIComponent).arg?.otherData?.messageType || 0;
        switch (messageType) {
            case eMessageType.Null:
                break;
            case eMessageType.Share:
                this.sendShareMessage();
                break;
        }
    }

    private initNode() {
        let utils = CocosUtils.getInstance();
        this.BaseChat = utils.getObj('Basemap', this.node);
        this.noMessageNode = utils.getObj('Basemap/noMessage', this.node);
        //#region input 
        this.inputNode = utils.getObj('Basemap/input', this.node);
        this.expressionScv = this.node.getChildByPath('expression');
        this.expressionContent = this.node.getChildByPath('expression/ScrollView_expression/view/content');
        this.expressionBtn = this.node.getChildByPath('Basemap/input/btn_expression');
        this.sendBtn = this.node.getChildByPath('Basemap/input/btn_send');
        this.editBox = this.node.getChildByPath('Basemap/input/EditBox').getComponent(EditBox);
        //#endregion
        this.message = this.node.getChildByPath('Basemap/Node/ScrollView_content/view/content/message');
        this.messageRecruit = this.node.getChildByPath('Basemap/Node/ScrollView_content/view/content/message_recruit');
        this.messageRecruitOther = this.node.getChildByPath('Basemap/Node/ScrollView_content/view/content/message_recruit_other');
        this.messageContent = this.node.getChildByPath('Basemap/Node/ScrollView_content/view/content');
        this.scrollView = this.node.getChildByPath('Basemap/Node/ScrollView_content').getComponent(ScrollView);

        this.privateChatNode = this.node.getChildByPath('privateChat');
        this.privateFriendContent = this.node.getChildByPath('privateChat/have/ScrollView/view/content');
        this.privateMassageContent = this.node.getChildByPath('privateChat/have/ScrollView_content/view/content');
        this.selectFriendContent = this.privateChatNode.getChildByPath('Tab/view/content');
        this.privateExpressionBtn = this.node.getChildByPath('privateChat/have/input/btn_expression');
        this.privateSendBtn = this.node.getChildByPath('privateChat/have/input/btn_send');
        this.privateEditBox = this.node.getChildByPath('privateChat/have/input/EditBox').getComponent(EditBox);
        this.pcScv = this.privateChatNode.getChildByPath('have/ScrollView_content').getComponent(ScrollView);
        this.closeChat = this.privateChatNode.getChildByPath('have/bg/closeChat');
        this.pcTitle = this.privateChatNode.getChildByPath('have/bg/privateChatTitle').getComponent(Label);
        // this.privateTimeLabel = this.privateChatNode.getChildByPath('have/ScrollView_content/view/time/time').getComponent(Label);
        this.privateHaveMessage = this.privateChatNode.getChildByPath('have');
        this.privateNoMessage = this.privateChatNode.getChildByPath('noMessage');
        this.privateAddFriendMes = this.privateChatNode.getChildByPath('Btn_add');
        this.privateAddFriendMes2 = this.privateChatNode.getChildByPath('have/Btn_add');
        this.selectFriendView = this.privateChatNode.getChildByPath('Tab');
        this.closeselectFriendViewBtn = this.privateChatNode.getChildByPath('Tab/clickNode');

        //军团
        this.GuildChat = this.node.getChildByPath('GuildChat');

        this.last_fromat = this.pcTitle.string;
    }

    private showprivateNodeActive(active: boolean) {
        this.privateAddFriendMes.active = !active;
    }

    private init() {
        this.messageHistory = [];
        Object.keys(eChatType).slice(0, 6).forEach((value, index) => { this.messageHistory[value] = [] });

        this.messageContent.removeAllChildren();
        let chatmessage = GM.DataMgr.PlayerMgr.player.chatChannel.chatMap;
        this.messageHistory.forEach((value, index) => {
            if ((chatmessage.Get(index)?.chatMap?.GetLen() || 0) > 0) {
                let arry = []
                chatmessage[index].chatMap.ForEach((key, value1) => {
                    arry.push(value1);
                    return true;
                })
                this.messageHistory[index] = arry
            }
        })
    }

    private initEvent() {
        this.sendBtn.on(Button.EventType.CLICK, this.onSend, this);
        this.expressionBtn.on(Button.EventType.CLICK, this.onExpression, this);
        this.expressionScv.on(Button.EventType.CLICK, this.onExpression, this);
        this.privateExpressionBtn.on(Button.EventType.CLICK, this.onExpression, this);
        this.privateSendBtn.on(Button.EventType.CLICK, this.onSend, this)
        this.privateAddFriendMes.on(Button.EventType.CLICK, () => { this.selectFriendView.active = true }, this)
        this.privateAddFriendMes2.on(Button.EventType.CLICK, () => { this.selectFriendView.active = true }, this)
        this.closeselectFriendViewBtn.on(Node.EventType.TOUCH_END, () => { this.selectFriendView.active = false }, this)
        this.closeChat.on(Button.EventType.CLICK, this.deleteFriendChat, this);

        GM.EventMgr.Listen([10400], (proto: number, data: any) => {
            if (data.errCode === 0) {
                this.messageHistory[data.kind].push(data.chat);
                if (data.kind == this.curChatType) {
                    if (this.curChatType == eChatType.PrivateChat) {
                        if (data.chat.id == this.friendID || data.chat.id == GM.player.playerInfo.uid) {
                            this.addPrivateMessage(data.chat);
                        }
                        this.friendAry = [];
                        Object.keys(GM.player.chatChannel.privateChatMap).forEach(key => this.friendAry.push(parseInt(key)));
                        this.updatePrivateFriend()
                        // if (!this.privateTimeLabel.node.parent.active) {
                        //     let friendSysData = GM.player.chatChannel.privateChatMap.Get(this.friendID).chatMap
                        //     let friendData = (friendSysData && !friendSysData.IsEmpty()) ? friendSysData[1].time : 0
                        //     this.privateTimeLabel.node.parent.active = friendData > 0
                        //     if (friendData > 0) {
                        //         let time = friendSysData[1].time
                        //         this.privateTimeLabel.string = this.getDateStr(time)
                        //     }
                        // }
                    } else {
                        this.addBaseMessage(data.chat, true, true);
                    }
                    if (GM.DataMgr.PlayerMgr.player.playerInfo.uid === data.chat.id) {
                        this.clearEditBoxStr();
                    }
                }
            } else {
                // this.errCodeHandler(data.errCode);
            }
        }, this)
    }

    //初始话表情包
    private initExpression() {
        Object.values(excel.chat_expression).forEach((value, index) => {
            let item = null;
            if (!this.expressionContent.children[index]) {
                item = instantiate(this.expressionContent.children[0])
                item.parent = this.expressionContent;
            } else {
                item = this.expressionContent.children[index];
            }

            const path = value.CardImage;
            Utils.setSpriteFrame(item.getComponent(Sprite), path, SpriteType.expression);
            item.getComponent(Sprite).color = color('#ffffff')
            item.off(Button.EventType.CLICK);
            item.on(Button.EventType.CLICK, () => {
                GM.Network.SendMsg(10400, { kind: this.curChatType, content: value.ID.toString(), chatKind: 3, targetUid: this.curChatType == eChatType.PrivateChat ? this.friendID : 0 }, (proto: number, data: any) => {
                    if (data.errCode === 0) {
                        this.expressionScv.active = false;
                        // if (data.kind == this.curChatType) {
                        //     this.messageHistory[data.kind].push(data.chat);
                        //     this.addBaseMessage(data.chat);
                        // }
                    } else {
                        this.errCodeHandler(data.errCode);
                    }
                }, this)

                //向输入框中插入表情文字的表示

                // let numStr = index + 1 < 10 ? `0${index + 1}` : index + 1;
                // this.editBox.string += `[%${numStr}]`; //'[%01]';   
                // this.expressionScv.active = false;
            })
        })
    }

    errCodeHandler(errCode: number) {
        switch (errCode) {
            case 3500: Utils.ShowTip('发送消息频繁，请稍后再试'); break;
            case 1500: Utils.ShowTip('您发言太快了，请稍后再试'); break;
            case 443: Utils.ShowTip('还未加入军团'); break;
            //case 3504: Utils.ShowTip('本周首次进入竞技场后开启'); break;    //还有判断频道类型等于5
            case 404: Utils.ShowTip('功能未解锁'); break;
            default: break;
        }
    }

    /**清空输入框 */
    clearEditBoxStr() {
        this.editBox.string = "";
    }

    onSend() {
        if (this.curEditBox.string.length == 0) {
            Utils.ShowTip('发送内容不能为空')
            return;
        }

        if (this.curChatType == eChatType.Army && (GM.player?.guildSystem?.guildBaseInfo?.guildId || 0) == 0) {
            Utils.ShowTip('未加入军团不可发送信息')
            return;
        }

        Utils.WordVerificationPassed(this.curEditBox.string, (code) => {
            if (code) {
                if (this.curChatType == eChatType.PrivateChat) {
                    if (GM.player.friendSystem.friendInfo?.Get(this.friendID).fUid == 0) {
                        Utils.ShowTip('不是好友无法发送信息');
                        return;
                    }
                }
                GM.Network.SendMsg(10400, { kind: this.curChatType, content: this.curEditBox.string, chatKind: 1, targetUid: this.curChatType == eChatType.PrivateChat ? this.friendID : 0 }, (proto: number, data: any) => {
                    if (data.errCode === 0) {
                        // this.messageHistory[data.kind].push(data.chat);
                        // if (data.kind == this.curChatType) {
                        //     //this.addBaseMessage(data.chat);
                        //     //发送成功 清空输入框
                        //     this.curEditBox.string = "";
                        // }
                        this.curEditBox.string = "";
                    } else {
                        this.errCodeHandler(data.errCode);
                    }
                }, this)
            }
        })
    }

    onExpression() {
        this.expressionScv.active = !this.expressionScv.active;
    }

    private showMessage(type: eChatType, delay: boolean = false) {
        this.messageContent.removeAllChildren();

        if (!this.messageHistory || !this.messageHistory[type]) {
            this.noMessageNode.active = true;
            return;
        } else {
            this.noMessageNode.active = false;
            if (type == eChatType.PrivateChat) {
                //this.privateChatNode.active = true;
            }
        }

        this.messageHistory[type].forEach((element, index) => {
            if (index == this.messageHistory[type].length - 1)
                this.addBaseMessage(element, true, delay);
            else
                this.addBaseMessage(element, false);
        });
    }

    /**发送分享消息 */
    public sendShareMessage() {
        GM.Network.SendMsg(10400, { kind: this.curChatType, content: this.curEditBox.string, chatKind: 4, targetUid: this.curChatType == eChatType.PrivateChat ? this.friendID : 0 }, (proto: number, data: any) => {
            if (data.errCode === 0) {
                this.curEditBox.string = "";
            } else {
                this.errCodeHandler(data.errCode);
            }
        }, this)
    }

    private addBaseMessage(data, end: boolean = true, delay: boolean = false) {
        let playerUid = GM.DataMgr.PlayerMgr.player.playerInfo.uid;
        let message = instantiate(this.message);
        message.parent = this.messageContent;
        this.updateMessage(message, data);

        if (end && !delay)
            this.scrollView.scrollToBottom(0.5);
        else if (end && delay) {
            tween(this.node)
                .delay(0.5)
                .call(() => {
                    this.scrollView.scrollToBottom(0.5);
                })
                .start()
        }
    }

    setHeadInfoUI(tempNode: Node, data: PB_t_Chat) {
        if (tempNode) {
            let temp = data.checkKind == 3 ? tempNode.getChildByPath('express') : tempNode.getChildByPath('mes/info')
            temp.active = true
            let icon = temp.getChildByPath('Head/Node');
            let lv = temp.getChildByPath('level/num').getComponent(Label);
            let server = temp.getChildByPath('Layout/server').getComponent(Label);//称号
            let name = temp.getChildByPath('Layout/name').getComponent(Label);
            Utils.setSpriteFrame(icon, '' + data.playerBaseInfo.icon);
            server.node.active = false
            lv.string = data.playerBaseInfo.lv.toString();
            name.string = `${data.playerBaseInfo.name}`;
            icon.off(Button.EventType.CLICK);
            icon.on(Button.EventType.CLICK, () => {
                const initData = {
                    level: data.playerBaseInfo.lv,
                    power: data.playerBaseInfo.power,
                    uid: data.playerBaseInfo.uid,
                    playerName: data.playerBaseInfo.name,
                    icon: data.playerBaseInfo.icon,
                }
                GM.UIMgr.Open(UIEnum.UIPlayerInfoTip, initData as any);
            }, this)
            tempNode.getComponent(Layout).updateLayout();
        }
    }

    private parseContent(content: string = '这是一个[%01]测试[%02]的例子') {
        const regex = /\[%([0-7][0-9])\]/g;

        //if (this.hasExpression(content, regex)) { 
        let match;
        let newContent: string = content;
        while ((match = regex.exec(content)) !== null) {
            console.log('Found:', match[0], 'with number:', match[1]);
            newContent = newContent.replace(/\[%([0-7][0-9])\]/, `<img src='${this.getExpressResByNum(match[1])}' width='52' height='52'/>`);
        }
        return newContent;
    }

    hasExpression(content: string, regex = /\[%([0-7][0-9])\]/) {
        return content.match(regex)?.length > 0;
    }

    getExpressResByNum(numStr: string) {
        return excel.chat_expression[+numStr].CardImage;
    }

    showPrivateSelectInfo() {
        let friendArr = Object.values(GM.player.friendSystem.friendInfo)
        let temp = null
        let children = this.selectFriendContent.children
        children.forEach((item, index) => { item.active = false })
        for (let index = 0; index < friendArr.length; index++) {
            temp = children[index]
            if (!temp) {
                temp = instantiate(children[0])
                temp.parent = this.selectFriendContent;
            }
            temp.active = true
            temp.getChildByPath('level/num').getComponent(Label).string = friendArr[index].lv.toString()
            temp.getChildByPath('name').getComponent(Label).string = friendArr[index].fName
            temp.getChildByPath('online').getComponent(Label).string = friendArr[index].online == 1 ? '在线' : '离线'
            temp.off(Node.EventType.TOUCH_END)
            temp.on(Node.EventType.TOUCH_END, () => {
                this.friendID = friendArr[index].fUid;
                if (!this.friendAry.includes(friendArr[index].fUid)) {
                    this.friendAry.push(friendArr[index].fUid);
                }
                if (this.friendAry.length > 0) {
                    this.privateHaveMessage.active = true;
                    // let friendSysData = GM.player.chatChannel.privateChatMap.Get(this.friendID).chatMap
                    // let friendData = (friendSysData && !friendSysData.IsEmpty()) ? friendSysData[1].time : 0
                    // this.privateTimeLabel.node.parent.active = friendData > 0
                    // if (friendData > 0) {
                    //     let time = friendSysData[1].time
                    //     this.privateTimeLabel.string = this.getDateStr(time)
                    // }
                    this.updatePrivateFriend();
                    this.updatePrivateChatContent();
                    this.updateNowFriend();
                }
                this.showprivateNodeActive(true)
                this.selectFriendView.active = false;
                this.privateNoMessage.active = false;
            }, this)
        }
    }

    getDateStr(data) {
        let time = Utils.formatTime(data * 1000 as any);
        return `${time.year}-${time.month}-${time.day} ${String(time.hour).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}`;
    }

    //-----------------刷新私聊页面和事件
    updatePrivateChat() {
        this.friendAry = [];
        Object.keys(GM.player.chatChannel.privateChatMap).forEach(key => this.friendAry.push(parseInt(key)));
        // let localFriend: Array<number> = Utils.getLocalDataByUid('FriendChat', GM.player.playerInfo.uid.toString());
        // if (localFriend) {
        //     localFriend.forEach(item => {
        //         if (!this.friendAry.includes(item)) {
        //             this.friendAry.push(item);
        //         }
        //     })
        // }

        let openID = this.node.parent.getComponent(UIComponent).arg?.otherData?.frinedId || 0;
        if (openID && !this.friendAry.includes(openID)) {
            this.friendAry.push(openID);
        }
        this.showPrivateSelectInfo()
        if (this.friendAry.length > 0) {
            this.friendID = this.node.parent.getComponent(UIComponent).arg?.otherData?.frinedId || this.friendAry[0];
            this.privateHaveMessage.active = true;
            // let friendSysData = GM.player.chatChannel.privateChatMap.Get(this.friendID).chatMap
            // let friendData = (friendSysData && !friendSysData.IsEmpty()) ? friendSysData[1].time : 0
            // this.privateTimeLabel.node.parent.active = friendData > 0
            // if (friendData > 0) {
            //     let time = friendSysData[1].time
            //     this.privateTimeLabel.string = this.getDateStr(time)
            // }
            this.privateAddFriendMes.active = false;
            this.privateNoMessage.active = false;
            this.updatePrivateFriend();
            this.updatePrivateChatContent();
            this.updateNowFriend();
        } else {
            this.privateAddFriendMes.active = true;
            this.privateNoMessage.active = true;
            this.privateHaveMessage.active = false;
            // this.privateTimeLabel.node.parent.active = false;  //隐藏时间
        }
    }
    updatePrivateFriend() {
        this.privateFriendContent.children.forEach(item => item.active = false);
        this.friendAry.forEach((item, index) => {
            let temp = this.privateFriendContent.children[index];
            if (!temp) {
                temp = instantiate(this.privateFriendContent.children[0]);
                temp.parent = this.privateFriendContent;
            }
            temp.active = true;
            let select = temp.getChildByPath('selectBg');
            let head = temp.getChildByPath('icon');
            let lv = temp.getChildByPath('level/num').getComponent(Label);
            let name = temp.getChildByPath('name').getComponent(Label);
            let red = temp.getChildByPath('red');
            if (GM.player.chatChannel.privateChatMap.Get(item)?.targetUid != 0) {//有私聊数据直接读私聊数据的信息
                let info = GM.player.chatChannel.privateChatMap.Get(item);
                select.active = item == this.friendID;
                Utils.setSpriteFrame(head, info.playerBaseInfo.icon);
                lv.string = info.playerBaseInfo.lv.toString();
                name.string = info.playerBaseInfo.name;
            } else {//否则是从好友列表里面点击私聊进来的，读好友列表信息
                let info = GM.player.friendSystem.friendInfo.Get(item);
                select.active = item == this.friendID;
                Utils.setSpriteFrame(head, info.head);
                lv.string = info.lv.toString();
                name.string = info.fName;
            }

            // red.active = true;
            if (this.friendID == item) {
                red.active = false;
            } else {
                // red.active = true;
                red.getComponent(Chat2).setId(item)
                let have = 0;
                let playerData = GM.player.chatChannel.privateChatMap.Get(item)
                if (playerData && playerData.isNew == 1) {
                    have = 1;
                }
                red.active = have > 0;
            }

            temp.off(Button.EventType.CLICK);
            temp.on(Button.EventType.CLICK, () => {
                this.friendID = item;
                this.privateFriendContent.children.forEach(item => item.getChildByPath('selectBg').active = false);
                // let friendSysData = GM.player.chatChannel.privateChatMap.Get(this.friendID).chatMap
                // let friendData = (friendSysData && !friendSysData.IsEmpty()) ? friendSysData[1].time : 0
                // this.privateTimeLabel.node.parent.active = friendData > 0
                // if (friendData > 0) {
                //     let time = friendSysData[1].time
                //     this.privateTimeLabel.string = this.getDateStr(time)
                // }
                if (this.friendID == item) {
                    red.active = false;
                } else {
                    red.active = true;
                    red.getComponent(Chat2).setId(item)
                }
                select.active = true;
                this.updatePrivateChatContent();
                this.updateNowFriend();
            }, this);
        })
    }

    updatePrivateChatContent() {
        GM.Network.SendMsg(10404, { targetUid: this.friendID }, (proto: number, data: any) => {

        }, this)
        this.privateMassageContent.children.forEach(item => item.active = false);
        let chatInfo = GM.player.chatChannel.privateChatMap.Get(this.friendID);

        if (chatInfo.chatMap) {
            let index = 0;
            chatInfo.chatMap.ForEach((key, value) => {
                let temp = this.privateMassageContent.children[index++];
                if (!temp) {
                    temp = instantiate(this.privateMassageContent.children[0]);
                    temp.parent = this.privateMassageContent;
                }
                temp.active = true;
                this.updateMessage(temp, value);
                return true;
            })
        }
        this.pcScv.scrollToBottom(0.5);

    }

    updateNowFriend() {
        if (GM.player.chatChannel.privateChatMap.Get(this.friendID)?.targetUid != 0) {//有私聊数据直接读私聊数据的信息
            let info = GM.player.chatChannel.privateChatMap.Get(this.friendID);
            this.pcTitle.string = this.last_fromat.replace('%s', info.playerBaseInfo.name);
        } else {//否则是从好友列表里面点击私聊进来的，读好友列表信息
            let info = GM.player.friendSystem.friendInfo.Get(this.friendID);
            this.pcTitle.string = this.last_fromat.replace('%s', info.fName);
        }
    }

    private addPrivateMessage(data: PB_t_Chat) {
        GM.Network.SendMsg(10404, { targetUid: this.friendID }, (proto: number, data: any) => {
        }, this)
        let message = instantiate(this.privateMassageContent.children[0]);
        message.parent = this.privateMassageContent;
        message.active = true;
        this.updateMessage(message, data);
        this.scheduleOnce(() => {
            this.pcScv.scrollToBottom(0.5);
        }, 0.3)
    }

    updateMessage(massage: Node, data: PB_t_Chat) {
        let sysData = GM.player.chatChannel
        let indexTime = 0
        let arr: PB_t_Chat[] = []
        if (this.curChatType == eChatType.PrivateChat) {
            arr = Object.values(sysData.privateChatMap[this.friendID].chatMap)
        } else {
            arr = Object.values(sysData.chatMap[this.curChatType].chatMap)
        }
        for (let index = 0; index < arr.length; index++) {
            if (arr[index].time == data.time) {
                indexTime = index
            }
        }
        console.log('indexTime', indexTime, data.time)
        let showTime = this.isShowTime(data.time, indexTime)
        let playerUid = GM.DataMgr.PlayerMgr.player.playerInfo.uid;
        massage.getChildByPath('Self').active = false;
        massage.getChildByPath('Other').active = false;
        let temp = data.id == playerUid ? massage.getChildByPath('Self') : massage.getChildByPath('Other');
        temp.active = true;
        this.setHeadInfoUI(temp, data);
        let timeLabel = temp.getChildByPath('time');
        timeLabel.active = showTime.show; //是否显示时间
        if (showTime.show) {
            timeLabel.getChildByPath('time').getComponent(Label).string = showTime.str;
        }
        let text = temp.getChildByPath('mes');
        let expression = temp.getChildByPath('express');
        let share = temp.getChildByPath('share');
        text.active = false;
        expression.active = false;
        share.active = false;
        //这里也可以添加招募的节点

        if (data.checkKind == 1) {//文字
            text.active = true;
            text.getChildByPath('text/Label').getComponent(RichText).string = data.content;
            let chatLabel: RichText = text.getChildByPath('text/Label').getComponent(RichText);
            this._onAutoResizeEx(chatLabel, data.id == playerUid);
        } else if (data.checkKind == 2) {//招募
        } else if (data.checkKind == 3) {//表情包
            expression.active = true;
            expression.getChildByPath('icon/name').active = false
            Utils.setSpriteFrame(temp.getChildByPath('express/icon'), excel.chat_expression[data.content].CardImage, SpriteType.expression);
        } else if (data.checkKind == 4) {//配置分享
            share.active = true;
            let power = share.getChildByPath('bg/Label').getComponent(Label);
            let icon = share.getChildByPath('icon');

            power.string = data.chatShareInfo.power + '';
            let skinConfig = excel.Skin_Skin[data.chatShareInfo.roleSkinId];
            Utils.setSpriteFrame(icon, skinConfig.SkinRes);

            share.off(Button.EventType.CLICK);
            share.on(Button.EventType.CLICK, () => {
                GM.Network.SendMsg(13000, { uid: data.id }, (proto: number, data2: any) => {
                    if (data2.code == 0) {
                        GM.UIMgr.Open(UIEnum.UIShare, { PlayerInfo: data2.shareInfo, ShowBtn: false } as any);
                    }
                }, this)
            }, this);
        }
    }

    deleteFriendChat() {
        Utils.showConfirm({
            txt: '确认所有聊天记录将会被删除',
            onConfirm: () => {
                if (GM.player.chatChannel.privateChatMap.Get(this.friendID)?.targetUid != 0) {//有私聊数据直接读私聊数据的信息
                    GM.Network.SendMsg(10403, { targetUid: this.friendID }, (proto: number, data: any) => {
                        if (data.code === 0) {
                            this.friendAry = this.friendAry.filter(item => item != this.friendID);
                            let boolean = this.friendAry.length > 0;
                            this.showprivateNodeActive(boolean)
                            if (this.friendAry.length > 0) {
                                this.friendID = this.friendAry[0];
                                this.privateHaveMessage.active = true;
                                // let friendSysData = GM.player.chatChannel.privateChatMap.Get(this.friendID).chatMap
                                // let friendData = (friendSysData && !friendSysData.IsEmpty()) ? friendSysData[1].time : 0
                                // this.privateTimeLabel.node.parent.active = friendData > 0
                                // if (friendData > 0) {
                                //     let time = friendSysData[1].time
                                //     this.privateTimeLabel.string = this.getDateStr(time)
                                // }
                                this.privateNoMessage.active = false;
                                this.selectFriendView.active = false
                                this.updatePrivateFriend();
                                this.updatePrivateChatContent();
                                this.updateNowFriend();;
                            } else {
                                this.selectFriendView.active = false
                                this.privateNoMessage.active = true;
                                this.privateHaveMessage.active = false;
                                // this.privateTimeLabel.node.parent.active = false;
                            }
                        } else {
                            this.errCodeHandler(data.errCode);
                        }
                    }, this)
                } else {//否则是从好友列表里面点击私聊进来的，读好友列表信息
                    this.friendAry = this.friendAry.filter(item => item != this.friendID);
                    let boolean = this.friendAry.length > 0;
                    this.showprivateNodeActive(boolean)
                    if (this.friendAry.length > 0) {
                        this.friendID = this.friendAry[0];
                        this.privateHaveMessage.active = true;
                        // let friendSysData = GM.player.chatChannel.privateChatMap.Get(this.friendID).chatMap
                        // let friendData = (friendSysData && !friendSysData.IsEmpty()) ? friendSysData[1].time : 0
                        // this.privateTimeLabel.node.parent.active = friendData > 0
                        // if (friendData > 0) {
                        //     let time = friendSysData[1].time
                        //     this.privateTimeLabel.string = this.getDateStr(time)
                        // }
                        this.privateNoMessage.active = false;
                        this.selectFriendView.active = false
                        this.updatePrivateFriend();
                        this.updatePrivateChatContent();
                        this.updateNowFriend();;
                    } else {
                        this.privateNoMessage.active = true;
                        this.privateHaveMessage.active = false;
                        this.selectFriendView.active = false
                        // this.privateTimeLabel.node.parent.active = false;
                    }

                }

            },
            showCancel: true,
        })

    }

    private _onAutoResizeEx(chatLabel: RichText, isSelf: boolean) {
        const trans = chatLabel.getComponent(UITransform)
        const layout = chatLabel.node.parent.getComponent(Layout);
        console.log(`0----onAutoResize---${trans.width}---${this.maxWidth}`)
        let type = isSelf ? layout.paddingRight : layout.paddingLeft;
        type = 40;
        if (trans.width > this.maxWidth) {
            trans.width = this.maxWidth;
            chatLabel.maxWidth = this.maxWidth;
            layout.type = Layout.Type.VERTICAL;
            chatLabel.node.parent.getComponent(UITransform).width = trans.width + layout.paddingLeft + layout.paddingRight;
        }
        else {
            chatLabel.maxWidth = 0;
            layout.type = Layout.Type.HORIZONTAL;
            chatLabel.node.parent.getComponent(UITransform).height = trans.height + layout.paddingTop + layout.paddingBottom;
        }
        layout.updateLayout();
    }

    isShowTime(time: number, initIndex: number) {
        let obj = {
            show: null,
            str: null
        }
        let arr: PB_t_Chat[] = []
        let sysData = GM.player.chatChannel
        if (this.curChatType == eChatType.PrivateChat) {
            arr = Object.values(sysData.privateChatMap[this.friendID].chatMap)
        } else {
            arr = Object.values(sysData.chatMap[this.curChatType].chatMap)
        }
        if (initIndex == 0) {
            obj.show = true;
        } else {
            obj.show = time - arr[initIndex - 1].time > 3600 * 4 || !this.isSameDay(time, arr[initIndex - 1].time);
        }
        obj.str = this.getTimeText(time);
        return obj
    }

    private getTimeText(timestamp?: number): string {
        const ts = timestamp ?? Utils.getNowTime() / 1000; // 获取秒级时间戳
        const now = Utils.getNowTime() / 1000;
        const date = new Date(ts * 1000);

        // 当天零点时间戳
        const todayStart = this.getStartOfDayTimestamp(now);
        // 昨天零点时间戳
        const yesterdayStart = todayStart - 86400;

        if (ts >= todayStart) { // 当天
            return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
        } else if (ts >= yesterdayStart) { // 昨天
            return `昨天 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
        } else { // 更早日期
            return `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
        }
    }

    private isSameDay(timestamp1: number, timestamp2?: number): boolean {
        // 复用已有的当天零点时间戳计算方法
        const date1 = this.getStartOfDayTimestamp(timestamp1);
        const date2 = this.getStartOfDayTimestamp(timestamp2 ?? Utils.getNowTime() / 1000);
        return date1 === date2;
    }

    private getStartOfDayTimestamp(ts: number): number {
        // 创建一个新的Date对象，基于传入的时间戳ts（假设ts是以秒为单位）
        const date = new Date(ts * 1000);

        // 设置为UTC时间的00:00:00.000
        date.setHours(0, 0, 0, 0);

        // 返回新的时间戳（秒级）
        return Math.floor(date.getTime() / 1000);
    }

}


