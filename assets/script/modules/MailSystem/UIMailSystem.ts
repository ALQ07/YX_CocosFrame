import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import GM from '../../../GM/GM';
//import { PB_t_MailInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_MailInfo';
import { MailSystemItem } from './MailSystemItem';
//import { PB_t_ChatInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_ChatInfo';
import Utils from '../../../GM/Utils/Utils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
//import { viewType } from '../Character/UICharactereletePop';
const { ccclass, property } = _decorator;

@ccclass('UIMailSystem')
export class UIMailSystem extends Component {
    private closeBtn: Node = null;
    private oneKeyReple: Node = null;   //一键领取按钮
    private content: Node = null;
    private emptyNode: Node = null;

    protected onLoad(): void {
        this.initNode();

        GM.EventMgr.Listen(['player.mailSystem.*', 'player.mailSystem.*.state',], () => {     //读邮件
            this.updateUI();
        }, this);

        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this)
        this.oneKeyReple.on(Button.EventType.CLICK, this.clickOneKeyReple, this)
    }

    private initNode() {
        this.closeBtn = this.node.getChildByPath('bg/close');
        this.oneKeyReple = this.node.getChildByPath('bg/btn_Read');
        this.content = this.node.getChildByPath('bg/ScrollView/view/content');
        this.emptyNode = this.node.getChildByPath('bg/empty');
        this.emptyNode.active = false;

    }

    private upDataContentInfo(type: number = 0) {
        this.emptyNode.active = false;//先关闭”暂无邮件“

        let children = this.content.children
        children.forEach(e => {
            e.active = false;
        })

        let data = [];
        GM.player.mailSystem.ForEach((key, value) => {
            if (value.mailUuid) {
                data.push(value);
                return true;
            }
            return false;
        });
        data.sort((a, b) => {
            return b.beginTime - a.beginTime
            // let is
            // //同为已领取或同为非已领取时，比较时间
            // if ((a.state == 2 && b.state == 2) || (a.state != 2 && b.state != 2)) {
            //     //时间越近，越大
            //     return b.beginTime - a.beginTime
            // } else {
            //     //此时只剩已领取与非已领取两种情况，已领取优先
            //     return a.state - b.state
            // }
        });
        if (data.length == 0) {
            this.emptyNode.active = true;
            return;
        }
        for (let i = 0; i < data.length; i++) {
            let temp = children[i]
            if (!temp) {
                temp = instantiate(children[0])
                temp.parent = this.content;
            }
            temp.active = true;
            temp.getComponent(MailSystemItem).init(data[i])
        }
    }

    start() {
        this.updateUI();
    }

    updateUI() {
        this.upDataContentInfo();
        this.oneKeyRepleShow();
    }

    /**一键领取按钮的显示与否 */
    oneKeyRepleShow() {
        let haveAward: boolean = false;
        GM.DataMgr.PlayerMgr.player.mailSystem.ForEach((key, item) => {
            if (item.lootInfoList.length > 0 && item.state != 2) {
                haveAward = true;
                return false;
            }
            return true;
        });
        this.oneKeyReple.active = haveAward;
    }

    clickOneKeyReple() {
        let sendData = [];
        let sendID = null;
        let reward: { [key: number]: number } = {};

        sendID = 10200;
        GM.DataMgr.PlayerMgr.player.mailSystem.ForEach((key, item) => {
            if (item.state === 0 || item.state === 1) {
                //非领取状态
                sendData.push(item.mailUuid)

                let tempAward = item.lootInfoList;
                for (let [i, v] of tempAward.entries() as any) {
                    if (reward[tempAward[i].itemId]) {
                        reward[tempAward[i].itemId] += tempAward[i].itemNum as number;
                    } else {
                        reward[tempAward[i].itemId] = tempAward[i].itemNum as number;
                    }
                }
            }
            return true;
        })

        if (sendData.length > 0) {
            GM.Network.SendMsg(sendID, { eUuids: sendData }, (proto: number, data: any) => {
                if (data.code === 0) {
                    // GM.UIMgr.Open(UIEnum.UIAward, {
                    //     award: getAward,
                    //     type: 0,
                    // } as UIAwardUIArg);
                    GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                    Utils.ShowTip('领取所有邮件奖励成功');
                }
            }, this);

            //刷新按钮
            this.oneKeyReple.active = false;
        } else {
            Utils.ShowTip(Utils.getText(1022));
        }
    }
}