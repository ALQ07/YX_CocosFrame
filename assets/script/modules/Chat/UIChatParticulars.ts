import { _decorator, Button, Component, EditBox, instantiate, Label, Node, RichText, ScrollView, Sprite, tween } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_Chat } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_Chat';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils from '../../../GM/Utils/Utils';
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
export class UIChatParticulars extends Component implements ShowTabView {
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
    private privateNoMessage: Node;

    private friendID: number;//当前选择私聊对象uuid
    private friendAry: Array<number> = [];

    private last_fromat: string;
    //-------------

    private messageHistory: any = null;
    private curChatType: eChatType;
    private curEditBox: EditBox;

    protected onLoad(): void {
        this.node.parent.parent.getChildByPath('tabScv/view/content/私聊').getChildByPath('red').active = true;
        this.node.parent.parent.getChildByPath('tabScv/view/content/私聊').getChildByPath('red').addComponent(Chat1);
        this.initNode();
        this.init();
        this.initEvent();
        this.initExpression();


    }

    changeView(tabName: string) {     //切换不同的聊天界面处理  仅招募和其他不一样
        if (!tabName) return;

        console.log('tabName：' + tabName);
        this.inputNode.active = tabName !== '招募';
        this.clearEditBoxStr();

        this.BaseChat.active = false;
        this.privateChatNode.active = false;
        this.curEditBox = this.editBox;


        switch (tabName) {
            case '招募':
                this.curChatType = eChatType.Recruitment;
                break;
            case '跨服':
                this.curChatType = eChatType.CrossServer;
                this.BaseChat.active = true;
                this.showMessage(this.curChatType, true);
                break;
            case '世界':
                this.curChatType = eChatType.World;
                this.BaseChat.active = true;
                this.showMessage(this.curChatType, true);
                break;
            case '私聊':
                this.curChatType = eChatType.PrivateChat;
                this.curEditBox = this.privateEditBox;
                this.privateChatNode.active = true;
                this.updatePrivateChat();
                break;
            case '军团':
                this.curChatType = eChatType.Army;
                this.showMessage(this.curChatType, true);
                this.BaseChat.active = true;
                break;
            case '组队':
                this.curChatType = eChatType.Team;
                this.showMessage(this.curChatType, true);
                break;
            default:
                break;
        }

        this.curEditBox.string = '';
        let messageType = this.node.parent.parent.parent.getComponent(UIComponent).arg?.otherData?.messageType || 0;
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
        this.privateExpressionBtn = this.node.getChildByPath('privateChat/have/input/btn_expression');
        this.privateSendBtn = this.node.getChildByPath('privateChat/have/input/btn_send');
        this.privateEditBox = this.node.getChildByPath('privateChat/have/input/EditBox').getComponent(EditBox);
        this.pcScv = this.privateChatNode.getChildByPath('have/ScrollView_content').getComponent(ScrollView);
        this.closeChat = this.privateChatNode.getChildByPath('have/bg/closeChat');
        this.pcTitle = this.privateChatNode.getChildByPath('have/bg/privateChatTitle').getComponent(Label);
        this.privateHaveMessage = this.privateChatNode.getChildByPath('have');
        this.privateNoMessage = this.privateChatNode.getChildByPath('noMessage');

        this.last_fromat = this.pcTitle.string;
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
        this.closeChat.on(Button.EventType.CLICK, this.deleteFriendChat, this);

        GM.EventMgr.Listen([10400], (proto: number, data: any) => {
            if (data.errCode === 0) {
                this.messageHistory[data.kind].push(data.chat);
                if (data.kind == this.curChatType) {
                    if (this.curChatType == eChatType.PrivateChat) {
                        this.addPrivateMessage(data.chat);
                    } else {
                        this.addBaseMessage(data.chat);
                    }
                    if (GM.DataMgr.PlayerMgr.player.playerInfo.uid === data.chat.id) {
                        this.clearEditBoxStr();
                    }
                }
            } else {
                this.errCodeHandler(data.errCode);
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
            Utils.setSpriteFrame(item.getComponent(Sprite), path);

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
            let icon = tempNode.getChildByPath('Mask/icon');
            let lv = tempNode.getChildByPath('lvBg/lv').getComponent(Label);
            let title = tempNode.getChildByPath('title')
            let nan = tempNode.getChildByPath('Layout/nan');
            let nv = tempNode.getChildByPath('Layout/nv');
            let server = tempNode.getChildByPath('Layout/server').getComponent(Label);//称号
            let name = tempNode.getChildByPath('Layout/name').getComponent(Label);

            Utils.setSpriteFrame(title, '' + data.playerBaseInfo.headBox);
            Utils.setSpriteFrame(icon, '' + data.playerBaseInfo.icon);
            server.string = `(${data.playerBaseInfo.zoneId}服)`;
            nan.active = data.playerBaseInfo.sex == 1;
            nv.active = data.playerBaseInfo.sex == 0;
            lv.string = data.playerBaseInfo.lv.toString();
            name.string = `${data.playerBaseInfo.name}`;

            icon.off(Button.EventType.CLICK);
            icon.on(Button.EventType.CLICK, () => {
            }, this)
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

        let openID = this.node.parent.parent.parent.getComponent(UIComponent).arg?.otherData?.frinedId || 0;
        if (openID && !this.friendAry.includes(openID)) {
            this.friendAry.push(openID);
        }

        if (this.friendAry.length > 0) {
            this.privateHaveMessage.active = true;
            this.privateNoMessage.active = false;
            this.friendID = this.node.parent.parent.parent.getComponent(UIComponent).arg?.otherData?.frinedId || this.friendAry[0];
            this.updatePrivateFriend();
            this.updatePrivateChatContent();
            this.updateNowFriend();
        } else {
            this.privateNoMessage.active = true;
            this.privateHaveMessage.active = false;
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
            let lv = temp.getChildByPath('lvBg/lv').getComponent(Label);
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

            if (this.friendID == item) {
                red.active = false;
            } else {
                red.active = true;
                red.getComponent(Chat2).setId(item)
            }

            temp.off(Button.EventType.CLICK);
            temp.on(Button.EventType.CLICK, () => {
                this.friendID = item;
                this.privateFriendContent.children.forEach(item => item.getChildByPath('selectBg').active = false);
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

        this.pcScv.scrollToBottom(0.5);
    }

    updateMessage(massage: Node, data: PB_t_Chat) {
        let playerUid = GM.DataMgr.PlayerMgr.player.playerInfo.uid;
        massage.getChildByPath('Self').active = false;
        massage.getChildByPath('Other').active = false;
        let temp = data.id == playerUid ? massage.getChildByPath('Self') : massage.getChildByPath('Other');
        temp.active = true;
        this.setHeadInfoUI(temp, data);
        let text = temp.getChildByPath('text');
        let expression = temp.getChildByPath('express');
        let share = temp.getChildByPath('share');
        text.active = false;
        expression.active = false;
        share.active = false;

        //这里也可以添加招募的节点

        if (data.checkKind == 1) {//文字
            text.active = true;
            temp.getChildByPath('text/Label').getComponent(RichText).string = data.content;
        } else if (data.checkKind == 2) {//招募
        } else if (data.checkKind == 3) {//表情包
            expression.active = true;
            Utils.setSpriteFrame(temp.getChildByPath('express/icon'), excel.chat_expression[data.content].CardImage);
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
                            if (this.friendAry.length > 0) {
                                this.privateHaveMessage.active = true;
                                this.privateNoMessage.active = false;
                                this.friendID = this.friendAry[0];
                                this.updatePrivateFriend();
                                this.updatePrivateChatContent();
                                this.updateNowFriend();;
                            } else {
                                this.privateNoMessage.active = true;
                                this.privateHaveMessage.active = false;
                            }
                        } else {
                            this.errCodeHandler(data.errCode);
                        }
                    }, this)
                } else {//否则是从好友列表里面点击私聊进来的，读好友列表信息
                    this.friendAry = this.friendAry.filter(item => item != this.friendID);
                    if (this.friendAry.length > 0) {
                        this.privateHaveMessage.active = true;
                        this.privateNoMessage.active = false;
                        this.friendID = this.friendAry[0];
                        this.updatePrivateFriend();
                        this.updatePrivateChatContent();
                        this.updateNowFriend();;
                    } else {
                        this.privateNoMessage.active = true;
                        this.privateHaveMessage.active = false;
                    }

                }

            },
            showCancel: true,
        })

    }
}


