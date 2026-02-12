import { _decorator, Component, Label, Node } from 'cc';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

@ccclass('WallLvUpEffect')
export class WallLvUpEffect extends Component {
    private upInfo: Node;
    private fighting: Label;
    private attrItem: Node;

    protected onLoad(): void {
        this.upInfo = this.node.getChildByPath("upInfo");
        this.attrItem = this.node.getChildByPath("upInfo/attr1");
        this.fighting = this.node.getChildByPath("float/changeLabelPar/num1").getComponent(Label);
    }

    start() {
        let attrInfo = excel.Attr_Attr[902];
        this.fighting.string = GM.player.powerInfo.power.toString();
        let arg = this.node.getComponent(UIComponent).arg;
        this.attrItem.getChildByName("Before").getComponent(Label).string = attrInfo.name + arg.curAttr.toString();
        this.attrItem.getChildByName("After").getComponent(Label).string = attrInfo.name + arg.nextAttr.toString();
        this.schedule(() => {
            GM.UIMgr.Close(this.node);
        }, 2)
    }

    update(deltaTime: number) {

    }
}


