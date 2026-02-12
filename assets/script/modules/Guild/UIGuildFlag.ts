import { _decorator, Button, Component, instantiate, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import Utils from '../../../GM/Utils/Utils';
import { UIGuildCreate } from './UIGuildCreate';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
const { ccclass, property } = _decorator;

@ccclass('UIGuildFlag')
export class UIGuildFlag extends Component {
    private CloseBtn: Node;
    private BackBtn: Node;
    private FlagIcon: Node;
    private Content: Node;
    private ReplaceBtn: Node;
    private Tips: Label;
    private SelectFlag: number; //选中的旗帜ID
    private InitFlag: number;
    private ChangeFlagPrompt: Node;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.BackBtn = this.node.getChildByPath('bg/btn_exit');
        this.FlagIcon = this.node.getChildByPath('bg/Back_I05_CM/Flag');
        this.Content = this.node.getChildByPath('bg/Back_I05_CM/ScrollView/view/content');
        this.ReplaceBtn = this.node.getChildByPath('bg/btn_replace');
        this.ChangeFlagPrompt = this.node.getChildByPath('bg/btn_replace/prompt');
        this.Tips = this.node.getChildByPath('bg/Back_I05_CM/ScrollView/Tips').getComponent(Label);
        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.BackBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.ReplaceBtn.on(Button.EventType.CLICK, this.replaceBtnClick, this);
        const FlagId = this.node.getComponent(UIComponent).arg;
        this.SelectFlag = FlagId ? FlagId : GM.player.guildSystem.guildBaseInfo.flag;
        this.InitFlag = this.SelectFlag;
    }

    protected start(): void {
        this.updateUI();
    }

    private closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    private replaceBtnClick() {
        // if (this.getIsLock(this.SelectFlag)) {
        //     GM.PopTips(Utils.getText(10094));
        //     return
        // }
        // 已加入公会
        if (GM.player.guildSystem?.guildBaseInfo?.guildId) {
            GM.Network.SendMsg(11407, { flag: this.SelectFlag }, (proto: number, data: pb.ISCResult) => {
                if (data.code === 0) {
                    Utils.ShowTip(Utils.getText(150010));
                    GM.UIMgr.Close(this.node);
                }
            }, this);
            // 未加入公会
        } else {
            GM.UIMgr.FindByClass(UIGuildCreate).getComponent(UIGuildCreate).updateFlag(this.SelectFlag);
            GM.UIMgr.Close(this.node);
        }
    }

    private updateUI() {

        let flagArray: Array<excel.IAlliance_FlagRow> = [];
        Object.keys(excel.Alliance_Flag).forEach((key) => {
            flagArray.push(excel.Alliance_Flag[key]);
        });
        // if (GM.player.guildSystem?.guildBaseInfo?.guildId) {
        //     const Permission = Utils.HavePermission(8)
        //     this.ReplaceBtn.getComponent(Button).interactable = Permission;
        //     this.ReplaceBtn.getChildByPath('no').active = !Permission;
        //     this.ChangeFlagPrompt.active = !Permission;
        // } else {
        //     this.ChangeFlagPrompt.active = false
        //     this.ReplaceBtn.getChildByPath('no').active = false
        // }
        this.updateContent(flagArray);
        this.updateSelect(flagArray);
        this.updateFlag();
    }

    private updateFlag() {
        let flagConfig = excel.Alliance_Flag[this.SelectFlag];
        if (flagConfig.GuildRes) {
            Utils.setSpriteFrame(this.FlagIcon.getComponent(Sprite), flagConfig.GuildRes);
        }
    }



    private updateContent(flagArray: Array<excel.IAlliance_FlagRow>) {
        for (let i = 0; i < flagArray.length; i++) {
            const config = flagArray[i];
            let temp = this.Content.children[i];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }

            if (config.GuildRes) {
                Utils.setSpriteFrame(temp.getChildByPath('flag').getComponent(Sprite), config.GuildRes);
            }
            if (config.FlagID == this.InitFlag) {
                temp.getChildByPath('state').active = true;
            } else {
                temp.getChildByPath('state').active = false;
            }

            // if (this.getIsLock(config.FlagID)) {//未解锁状态
            //     temp.getChildByPath('mask').active = true;
            // } else {
            //     temp.getChildByPath('mask').active = false;
            // }

            temp.off(Button.EventType.CLICK);
            temp.on(Button.EventType.CLICK, () => {
                this.SelectFlag = config.FlagID;
                this.updateFlag();
                this.updateSelect(flagArray);
            }, this);

        }
    }

    private updateSelect(flagArray: Array<excel.IAlliance_FlagRow>) {
        for (let i = 0; i < flagArray.length; i++) {
            if (flagArray[i].FlagID == this.SelectFlag) {
                this.Content.children[i].getChildByPath('sel').active = true;
            } else {
                this.Content.children[i].getChildByPath('sel').active = false;
            }
        }
        // const FlagDesc = excel.Alliance_Flag[this.SelectFlag].FlagDesc;
        // if (this.getIsLock(this.SelectFlag)) {
        //     this.Tips.node.active = true;
        //     this.Tips.string = Utils.getText(FlagDesc).replace('%d', `${excel.Alliance_Flag[this.SelectFlag].LockCondtion[1]}`);
        // } else {
        //     this.Tips.node.active = false;
        // }
    }

    // 判断该旗帜是否解锁  返回true: 未解锁 false: 已解锁
    getIsLock(FlagId: number) {
        const { LockCondtion } = excel.Alliance_Flag[FlagId];
        let result = true;
        const guildBaseInfo = GM.player.guildSystem?.guildBaseInfo;
        const guildId = guildBaseInfo?.guildId;
        // 是否有妖盟
        if (guildId) {
            const { lv } = guildBaseInfo;
            const flagMap = GM.player.guildSystem.flagMap;
            const LimitedTime = excel.Alliance_Flag[FlagId].LimitedTime;
            const guildFlagMap = flagMap?.guildFlagMap[FlagId];
            // 有解锁条件
            if (LockCondtion.length > 0) {
                const value = LockCondtion[1];
                // 未解锁
                let unLock = false;
                switch (LockCondtion[0]) {
                    case 1:
                        // 类型为1时 判断妖盟等级是否足够
                        if (value >= lv) {
                            unLock = true;
                        }
                        break;
                }
                // 已解锁 且 已拥有该旗帜 且 (该旗帜永久获取 或 未过期)
                if (unLock && guildFlagMap && (LimitedTime == 0 || (guildFlagMap.time as number + LimitedTime) * 1000 > Utils.getNowTime())) {
                    result = false;
                }
            } else result = false;
            // 没有解锁条件 直接解锁
        } else if (LockCondtion.length == 0) {
            result = false;
        }
        return result
    }
}


