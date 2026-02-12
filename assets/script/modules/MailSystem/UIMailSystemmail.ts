import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { PB_t_MailInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_MailInfo';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import Utils from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass } = _decorator;

@ccclass('UIMailSystemmail')
export class UIMailSystemmail extends Component {
    private title: Label = null;
    private contentLab: Label = null;

    private alreadyGain: Node = null;
    private rewardBtn: Node = null;
    private showNode: Node = null;

    private initData: PB_t_MailInfo = null;

    protected onLoad(): void {
        this.initData = this.node.getComponent(UIComponent).arg;

        // GM.EventMgr.Listen(['UIAwardClosed', 10200], () => {
        //     this.showUI();
        // }, this); 

        this.initNode();
        this.rewardBtn.on(Button.EventType.CLICK, this.onReward, this);
    }

    private initNode() {
        this.rewardBtn = this.node.getChildByPath('BG/btn_Receive')
        this.alreadyGain = this.node.getChildByPath('BG/alreadyGain')
        this.contentLab = this.node.getChildByPath('BG/Desc').getComponent(Label);
        this.showNode = this.node.getChildByPath('BG/ScrollView/view/content')
        this.title = this.node.getChildByPath('BG/title').getComponent(Label);//邮件标题        
    }

    start() {
        this.showUI();
    }

    showUI() {
        let mailInfo = excel.Mail_mail[this.initData.index];
        this.alreadyGain.active = this.initData.state == 2 && this.initData.lootInfoList.length > 0;
        this.rewardBtn.active = this.initData.state != 2 && this.initData.lootInfoList.length > 0;
        this.title.string = mailInfo.title;
        if (this.initData.args.length > 0) {
            this.contentLab.string = mailInfo.content.replace('d%', this.initData.args[0])

        } else {
            this.contentLab.string = mailInfo.content;
        }
        if (this.initData.lootInfoList.length > 0) {
            this.showRewards();
        } else {
            this.showNode.parent.parent.active = false;
        }
    }

    showRewards() {
        let children = this.showNode.children;
        children.forEach(item => {
            item.active = false
        });
        let arr = this.initData.lootInfoList.sort(function (a, b) {
            return +a.itemNum - +b.itemNum;
        });
        //根据奖励品质排序
        for (let index = 0; index < arr.length; index++) {
            //系统奖励
            if (!this.showNode.children[index]) {
                const newNode = instantiate(this.showNode.children[0]);
                newNode.parent = this.showNode;
            }
            let item = this.showNode.children[index];
            item.active = true;
            item.getComponent(Goods).init(arr[index].itemId, { num: Number(arr[index].itemNum), showGeted: this.initData.state == 2, showMask: this.initData.state == 2, showEffect: true });
        }
    }

    onReward() {
        //领取
        let sendData = []
        sendData.push(this.initData.mailUuid)
        const thisObj = this;
        GM.Network.SendMsg(10200, { eUuids: sendData }, (proto: number, data: any) => {
            if (data.code === 0) {
                GM.UIMgr.Close(this.node);
                //弹出奖励领取界面
                // let reward: { [key: number]: number } = {};
                // let tempAward = this.initData.lootInfoList;
                // for (let [i, v] of tempAward.entries() as any) {
                //     if (reward[tempAward[i].itemId]) {
                //         reward[tempAward[i].itemId] += tempAward[i].itemNum as number;
                //     } else {
                //         reward[tempAward[i].itemId] = tempAward[i].itemNum as number;
                //     }
                // }

                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                Utils.ShowTip('成功领取当前奖励');
            }
        }, this);
    }
}


