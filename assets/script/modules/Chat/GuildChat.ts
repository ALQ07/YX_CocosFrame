import { _decorator, Button, Component, EditBox, instantiate, Label, Layout, Node, RichText, ScrollView, tween, UITransform } from 'cc';
import GM from 'db://assets/GM/GM';
import { UIHome } from '../Home/UIHome';
import { UIShowTab } from '../Common/ShowTab/UIShowTab';
import { eChatType } from './UIChatParticulars';
import { PB_t_Chat } from 'db://assets/GM/DataMgr/PlayerMgr/Datas/PB_t_Chat';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import { UIShowTabChat } from './UIShowTabChat';
const { ccclass, property } = _decorator;

@ccclass('GuildChat')
export class GuildChat extends Component {

    private gotoGuildBtn: Node = null;
    private sendBtn: Node = null;
    private guildName: Label = null;
    private noMessageNode: Node = null;
    private messageNode: Node = null;
    private labelEditor: EditBox = null;
    private content: Node = null
    private expressionBtn: Node = null;
    // private mesTiemLabel: Label = null;
    private maxWidth = 360

    private curChatType: eChatType = eChatType.Army;

    protected onLoad(): void {
        this.messageNode = this.node.getChildByPath("have");
        this.gotoGuildBtn = this.node.getChildByPath("have/Top/Btn_iump");
        this.sendBtn = this.node.getChildByPath("have/input/btn_send");
        this.noMessageNode = this.node.getChildByPath("noMessage");
        this.content = this.node.getChildByPath("have/ScrollView_content/view/content");
        this.guildName = this.node.getChildByPath("have/Top/Label").getComponent(Label);
        // this.mesTiemLabel = this.node.getChildByPath("have/ScrollView_content/view/time/time").getComponent(Label);
        this.expressionBtn = this.node.getChildByPath('have/input/btn_expression');
        this.expressionBtn.on(Button.EventType.CLICK, () => {
            this.node.parent.getChildByPath('expression').active = !this.node.parent.getChildByPath('expression').active;
        }, this)
        this.labelEditor = this.node.getChildByPath("have/input/EditBox").getComponent(EditBox);
        this.gotoGuildBtn.on(Button.EventType.CLICK, () => {
            let node = GM.UIMgr.FindByClass(UIShowTabChat)
            GM.UIMgr.Close(node)
            GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(5);;
        }, this);
        this.sendBtn.on(Button.EventType.CLICK, () => { this.onSend() }, this)
        GM.EventMgr.Listen([10400], (proto: number, data: any) => {
            if (data.errCode === 0) {
                if (data.kind == this.curChatType) {
                    // this.mesTiemLabel.node.parent.active = true;
                    // let time = data.chat.time;
                    // this.mesTiemLabel.string = this.getDateStr(time);
                    // this.addPrivateMessage(data.chat);
                    this.addBaseMessage(data.chat, true, true);
                    if (GM.DataMgr.PlayerMgr.player.playerInfo.uid === data.chat.id) {
                        this.clearEditBoxStr();
                    }
                }
            }
        }, this)
    }

    getDateStr(data) {
        let time = Utils.formatTime(data * 1000 as any);
        return `${time.year}-${time.month}-${time.day} ${String(time.hour).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}`;
    }

    updateMessage(massage: Node, data: PB_t_Chat) {
        let playerUid = GM.DataMgr.PlayerMgr.player.playerInfo.uid;
        let sysData = GM.player.chatChannel
        let indexTime = 0
        let arr: PB_t_Chat[] = Object.values(sysData.chatMap[this.curChatType].chatMap)
        for (let index = 0; index < arr.length; index++) {
            if (arr[index].time == data.time) {
                indexTime = index
            }
        }
        let showTime = this.isShowTime(data.time, indexTime)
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
        if (data.checkKind == 1) {//文字
            text.active = true;
            text.getChildByPath('text/Label').getComponent(RichText).string = data.content;
            let chatLabel: RichText = text.getChildByPath('text/Label').getComponent(RichText);
            this._onAutoResizeEx(chatLabel, data.id == playerUid);
        } else if (data.checkKind == 2) {//招募
        } else if (data.checkKind == 3) {//表情包
            expression.active = true;
            // expression.getChildByPath('icon/name').getComponent(Label).string = excel.chat_expression[data.content].Name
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

    /**清空输入框 */
    clearEditBoxStr() {
        this.labelEditor.string = "";
    }

    start() {
        this.showGuildInfo()
    }

    private showGuildInfo() {
        let guildInfo = GM.player.guildSystem;
        this.guildName.string = guildInfo.guildBaseString.name;
        let chatmessage = GM.DataMgr.PlayerMgr.player.chatChannel.chatMap;
        this.content.children.forEach((value) => { value.active = false })
        // this.noMessageNode.active = Object.keys(chatmessage[this.curChatType].chatMap).length == 0;
        // this.messageNode.active = Object.keys(chatmessage[this.curChatType].chatMap).length > 0;
        // this.mesTiemLabel.node.parent.active = Object.keys(chatmessage[this.curChatType].chatMap).length > 0;
        if (Object.keys(chatmessage[this.curChatType].chatMap).length > 0) {
            let key = +Object.keys(chatmessage[this.curChatType].chatMap)[0]
            let time = chatmessage[this.curChatType].chatMap[key].time;
            // this.mesTiemLabel.string = this.getDateStr(time);
        }
        Object.values(chatmessage[this.curChatType].chatMap).forEach((value) => {
            this.addBaseMessage(value, true, false);
        })
    }

    private addBaseMessage(data, end: boolean = true, delay: boolean = false) {
        let message = instantiate(this.content.children[0]);
        message.parent = this.content;
        message.active = true;
        this.updateMessage(message, data);

        if (end && !delay)
            this.content.parent.parent.getComponent(ScrollView).scrollToBottom(0.5);
        else if (end && delay) {
            tween(this.node)
                .delay(0.5)
                .call(() => {
                    this.content.parent.parent.getComponent(ScrollView).scrollToBottom(0.5);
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
            // server.string = `(${data.playerBaseInfo.zoneId}服)`;
            server.node.active = false
            // nan.active = data.playerBaseInfo.sex == 1;
            // nv.active = data.playerBaseInfo.sex == 0;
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
        }
    }

    onSend() {
        if (this.labelEditor.string.length == 0) {
            Utils.ShowTip('发送内容不能为空')
            return;
        }

        if (this.curChatType == eChatType.Army && (GM.player?.guildSystem?.guildBaseInfo?.guildId || 0) == 0) {
            Utils.ShowTip('未加入军团不可发送信息')
            return;
        }

        Utils.WordVerificationPassed(this.labelEditor.string, (code) => {
            if (code) {
                GM.Network.SendMsg(10400, { kind: this.curChatType, content: this.labelEditor.string, chatKind: 1, targetUid: 0 }, (proto: number, data: any) => {
                    if (data.errCode === 0) {
                        this.labelEditor.string = "";
                    }
                }, this)
            }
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
        let sysData = GM.player.chatChannel
        let arr: PB_t_Chat[] = Object.values(sysData.chatMap[this.curChatType].chatMap)
        if (initIndex == 0) {
            obj.show = true;
        } else {
            obj.show = time - arr[initIndex - 1].time > 3600 * 4 || !this.isSameDay(time, arr[initIndex - 1].time);
        }
        obj.str = this.getTimeText(time);
        return obj
    }

    private isSameDay(timestamp1: number, timestamp2?: number): boolean {
        // 复用已有的当天零点时间戳计算方法
        const date1 = this.getStartOfDayTimestamp(timestamp1);
        const date2 = this.getStartOfDayTimestamp(timestamp2 ?? Utils.getNowTime() / 1000);
        return date1 === date2;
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

    private getStartOfDayTimestamp(ts: number): number {
        // 创建一个新的Date对象，基于传入的时间戳ts（假设ts是以秒为单位）
        const date = new Date(ts * 1000);

        // 设置为UTC时间的00:00:00.000
        date.setHours(0, 0, 0, 0);

        // 返回新的时间戳（秒级）
        return Math.floor(date.getTime() / 1000);
    }
}


