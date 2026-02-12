import { _decorator, Button, Component, Label, Node } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
const { ccclass, property } = _decorator;
export interface UIHongBaosendUIArg extends UIArg {
    redPacketId: number;
    key: number;
}

@ccclass('UIHongBaosend')
export class UIHongBaosend extends Component {
    @property(Label)
    /**发送红包名称 */
    private redPacketName: Label = null;
    @property(Label)
    /**发送红包详情 */
    private redPacketDetail: Label = null;
    @property(Node)
    /**发送红包按钮 */
    private redPacketBtn: Node = null;

    private redPacketId: number;
    private key: number;
    start() {
        this.redPacketId = this.getComponent(UIComponent).arg.redPacketId;
        this.key = this.getComponent(UIComponent).arg.key;
        this.InitLabel();
        this.InitButton();
    }
    InitLabel(): void {
        let redPacketRow: excel.IHongBao_HongBaoRow = excel.HongBao_HongBao[this.redPacketId];
        let redPacketTypeRow: excel.IHongBao_TypeRow = excel.HongBao_Type[redPacketRow.Type2];
        this.redPacketName.string = redPacketTypeRow.Name;
        let str: string = redPacketTypeRow.Content;
        if (redPacketRow.Value) {
            str = str.replace('%d', redPacketRow.Value.toString());
        }
        this.redPacketDetail.string = str;
    }
    InitButton(): void {
        let redPacketRow: excel.IHongBao_HongBaoRow = excel.HongBao_HongBao[this.redPacketId];
        this.redPacketBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11705, {
                function: 3,
                id: redPacketRow.ID,
                op1: this.key,
                op2: 0
            }, (proto: number, data: any) => {
                if (data.code == 0) {
                    GM.UIMgr.Close(this.node);
                }
            }, this)
        });
    }

}


