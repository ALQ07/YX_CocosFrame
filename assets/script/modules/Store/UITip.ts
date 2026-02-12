import { _decorator, Component, Label, Node } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;
enum tip {
    emptycurrency = "货币不足",
}
@ccclass('UITip')
export class UITip extends Component {
    private str: string;
    start() {
        this.InitLable();
    }
    protected onLoad(): void {
        this.str = this.getComponent(UIComponent).arg.str;
    }
    InitLable(): void {
        let tipNode: Label = this.node.getChildByPath("bg/tipLabel").getComponent(Label);
        tipNode.string = tip[this.str];
        // setTimeout(() => {
        //     GM.UIMgr.Close(this.node);
        // }, 3000);
    }
}


