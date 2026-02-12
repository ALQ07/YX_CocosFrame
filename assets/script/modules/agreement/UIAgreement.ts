import { _decorator, Component, Label, Node, RichText } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

@ccclass('UIArenaAgreement')
export class UIArenaAgreement extends Component {
    @property(Node) closeBtn: Node = null;
    @property(RichText) contentLab1: RichText = null;

    protected onLoad(): void {
        let string = this.contentLab1.string;
        this.closeBtn.on(Node.EventType.TOUCH_END, () => { GM.UIMgr.Close(this.node) }, this);
        this.contentLab1.string = string.replace('%s', excel.Message_mes[30003].message_zh_CN);

    }

    start() {

    }

    update(deltaTime: number) {

    }
}


