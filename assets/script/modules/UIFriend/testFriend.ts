import { _decorator, Button, Component, Node } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;
export interface uidUIArg extends UIArg {
    uid: number //用户id
}
@ccclass('testFriend')
export class testFriend extends Component {
    private uid: number;
    protected onLoad(): void {
        this.uid = this.getComponent(UIComponent).arg.uid;
    }
    start() {
        let Button1 = this.node.getChildByPath("bg/button1");
        let Button2 = this.node.getChildByPath("bg/button2")
        Button1.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11902, {
                uid: [this.uid],
                operator: 1
            }, (proto, data: any) => {
                if (data.code == 0) {
                    Utils.ShowTip(excel.Message_mes[110005].message_zh_CN);
                    GM.UIMgr.Close(this.node);
                }
            }, this)
        })
        Button2.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11506, {
                fUid: [this.uid],
            }, (proto, data: any) => {
                if (data.code == 0) {
                    GM.UIMgr.Close(this.node);
                }
            }, this)
        })
    }

    update(deltaTime: number) {

    }
}


