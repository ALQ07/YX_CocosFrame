import { _decorator, Button, Component, Label, Node } from 'cc';
import { PB_t_MailInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_MailInfo';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { Mail3 } from '../RedPointList/Mail3';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

@ccclass('MailSystemItem')
export class MailSystemItem extends Component {
    private mask: Node;
    // private awardIcon: Node = null;
    private readIconOpen: Node = null;
    private readIconClose: Node = null;
    private endTime: Label;
    private timeLabel: Label = null
    private titleLabel: Label = null;
    private red: Node = null;
    private notReadIcon: Node = null;
    private haveReadIcon: Node = null;

    private endTime_format: string;

    private mailData: PB_t_MailInfo;
    protected onLoad(): void {
        this.initNode();
        this.node.on(Button.EventType.CLICK, this.openDetails, this);
    }

    private initNode() {
        this.mask = this.node.getChildByPath('zhezhao');
        // this.awardIcon = this.node.getChildByPath('awardIcon');
        this.endTime = this.node.getChildByPath('ExpireTime').getComponent(Label);
        this.timeLabel = this.node.getChildByPath('time').getComponent(Label);
        this.titleLabel = this.node.getChildByPath('title').getComponent(Label);
        this.red = this.node.getChildByPath('red');
        this.notReadIcon = this.node.getChildByPath('read_open-001')   // 未读未领取的邮件(有附件)
        this.haveReadIcon = this.node.getChildByPath('read_open-002')  // 已读未领取的邮件(有附件)
        this.readIconOpen = this.node.getChildByPath('read_open');     // 已读没有附件的邮件或者已经领取完附件的邮件
        this.readIconClose = this.node.getChildByPath('read_close');   // 未读没有附件的邮件

        this.endTime_format = this.endTime.string;
    }

    init(data: PB_t_MailInfo) {
        let mailConfig = excel.Mail_mail[data.index];
        this.mailData = data;
        if ((data.lootInfoList.length == 0 && data.state == 1) || (data.lootInfoList.length > 0 && data.state == 2)) {
            this.mask.active = true;
        } else {
            this.mask.active = false;
        }

        this.red.getComponent(Mail3).setId(data.mailUuid);
        // this.awardIcon.active = (data.lootInfoList.length > 0 && data.state != 2);
        // this.readIconOpen.active = data.state == 1 || data.state == 2;
        // this.readIconClose.active = !this.readIconOpen.active;
        // 重置所有图标状态
        this.notReadIcon.active = false;
        this.haveReadIcon.active = false;
        this.readIconOpen.active = false;
        this.readIconClose.active = false;

        const hasAttachment = data.lootInfoList.length > 0;

        // 互斥条件判断
        if (data.state === 2) {
            this.readIconOpen.active = true;  // 已领取状态强制显示已读图标
        } else if (data.state === 0) {
            // 未读状态
            if (hasAttachment) {
                this.notReadIcon.active = true;    // 未读+有附件
            } else {
                this.readIconClose.active = true;  // 未读+无附件
            }
        } else if (hasAttachment) {
            this.haveReadIcon.active = true;       // 已读未领取+有附件
        } else {
            this.readIconOpen.active = true;       // 已读+无附件
        }

        this.titleLabel.string = mailConfig.title;
        this.timeLabel.string = this.getDateStr();
        if (data.endTime != 0) {
            this.endTime.node.active = true;
            this.endTime.string = this.endTime_format.replace('%d', this.daysUntilNow(data.endTime as number).toString());
        } else {
            this.endTime.node.active = false;
        }
    }

    openDetails() {
        GM.Network.SendMsg(10202, { eUuid: this.mailData.mailUuid }, null, this);
        GM.UIMgr.Open(UIEnum.UIMailSystemmail, this.mailData as any);
    }

    start() { }

    getDateStr() {
        let data = Utils.formatTime(Utils.getNowTime());
        return `${data.year}-${data.month}-${data.day}`;
    }

    daysUntilNow(timestamp: number): number {
        const now = Utils.getNowTime() / 1000;
        const diffInMilliseconds = timestamp - now;
        const diffInDays = diffInMilliseconds / (1000 * 60 * 60 * 24);
        return Math.ceil(diffInDays);
    }
}