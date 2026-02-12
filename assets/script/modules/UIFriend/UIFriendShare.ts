import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
import { ShowTabData } from '../Common/ShowTab/UIShowTab';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { eMessageType } from '../Chat/UIChatParticulars';
import { UIShowTabChatData } from '../Chat/UIShowTabChat';
const { ccclass, property } = _decorator;

@ccclass('UIFriendShare')
export class UIFriendShare extends Component {
    private CloseBtn: Node;
    private Content: Node;
    private No: Node;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('btn_close');
        this.Content = this.node.getChildByPath('ScrollView/view/content');
        this.No = this.node.getChildByPath('no');

        this.CloseBtn.on(Button.EventType.CLICK, () => GM.UIMgr.Close(this.node), this);
    }

    protected start(): void {
        let onlineList = Object.values(GM.player.friendSystem?.friendInfo || []).filter(item => item.online == 1);
        this.No.active = onlineList.length <= 0;
        this.Content.parent.parent.active = onlineList.length > 0;
        onlineList.forEach((item, index) => {
            let temp = this.Content.children[index];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }

            let avatar = temp.getChildByPath('Avatar')
            let icon = temp.getChildByPath('Avatar/icon');
            let lv = temp.getChildByPath('Avatar/level/num').getComponent(Label);
            let name = temp.getChildByPath('Name').getComponent(Label);
            let power = temp.getChildByPath('Power/num').getComponent(Label);
            let shareBtn = temp.getChildByPath('btn_share')

            Utils.setSpriteFrame(avatar, item.headFrame)
            Utils.setSpriteFrame(icon, item.head)
            name.string = `${item.fName}(${item.area}服)`;
            power.string = item.power + '';
            lv.string = item.lv + '';

            shareBtn.off(Button.EventType.CLICK);
            shareBtn.on(Button.EventType.CLICK, () => {
                // let data: ShowTabData = {
                //     titleNames: ['招募', '跨服', '私聊', '军团', '组队'],
                //     tabNames: ['招募', '跨服', '私聊', '军团', '组队'],
                //     views: [UIEnum.UIChatParticulars],
                //     defaultSelectTabIndex: 2,
                //     otherData: { messageType: eMessageType.Share, frinedId: item.fUid }
                // };
                // GM.UIMgr.Open(UIEnum.UIShowTab, data as any);
                let strArr = ['招募', '配置求助', '跨服', '私聊', '仙盟', '赛季', '联盟']
                let guildLock = GM.player.guildSystem.guildBaseInfo.guildId ? true : false
                let lock = [false, false, true, true, guildLock, false, false]
                let newData: UIShowTabChatData = {
                    index: 3,//索引，从0开始
                    titleNames: strArr,
                    isLock: lock,//是否锁定ta
                    otherData: { messageType: eMessageType.Share, frinedId: item.fUid },
                }
                GM.UIMgr.Open(UIEnum.UIShowTabChat, newData as any);
            }, this);
        })

    }
}