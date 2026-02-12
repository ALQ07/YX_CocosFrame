import { _decorator, Button, Component, Label, Node, RichText } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
const { ccclass, property } = _decorator;
export interface UIBuyTimesUIArg extends UIArg {
    messageId: number;//文本信息
    cost?: number;//需要的花费
    decision?: boolean[];//需要选择结果
    title?: string;//标题
    callBack: () => void;//执行回调
}
@ccclass('UIBuyTimes')
export class UIBuyTimes extends Component {
    private title: string;//标题
    private decision: boolean[];//需要选择结果
    private messageId: number;//文本信息
    private cost: number;//需要的花费
    private callBack: () => void;
    protected onLoad(): void {
        this.decision = this.node.getComponent(UIComponent).arg.decision;
        this.messageId = this.node.getComponent(UIComponent).arg.messageId;
        this.cost = this.node.getComponent(UIComponent).arg.cost;
        this.title = this.node.getComponent(UIComponent).arg.title;
        this.callBack = this.node.getComponent(UIComponent).arg.callBack;
    }
    start() {
        this.SetMessage();
        this.SetButton();
    }
    //设置信息提示
    SetMessage(): void {
        let mess: string = excel.Message_mes[this.messageId].message_zh_CN;
        let messLable: RichText = this.node.getChildByPath('bg/Label').getComponent(RichText);
        if (this.cost) {
            mess = mess.replace('%d', this.cost.toString());
        }
        if (this.cost == 0) {
            mess = mess.replace('%d', this.cost.toString());
        }
        if (this.title != null) {
            this.node.getChildByPath("bg/Top/title").getComponent(Label).string = this.title;
        }
        messLable.string = mess;
    }
    //设置按钮
    SetButton(): void {
        //确定
        let confirmBtn: Node = this.node.getChildByPath('bg/btn_buy');
        confirmBtn.on(Button.EventType.CLICK, () => {
            this.decision[0] = true;
            GM.UIMgr.Close(this.node);
        });
        //取消
        let cancelBtn: Node = this.node.getChildByPath('bg/btn_back');
        cancelBtn.on(Button.EventType.CLICK, () => {
            this.decision[0] = false;
            GM.UIMgr.Close(this.node);
        })
    }
    protected onDestroy(): void {
        // if (this.decision[0] == true) {
        this.callBack();
        // }
    }
}


