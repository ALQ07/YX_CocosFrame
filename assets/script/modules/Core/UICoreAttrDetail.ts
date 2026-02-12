import { _decorator, Component, Label, Node } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
const { ccclass, property } = _decorator;
export interface UICoreAttrDetailUIArg extends UIArg {
    skillAttr: number[];
}
@ccclass('UICoreAttrDetail')
export class UICoreAttrDetail extends Component {
    private skillAttr: number[];

    //节点
    private attrNode: Node;
    start() {
        this.InitInitialAttr();
        this.InitLevelUpAttr();
        this.InitGemAttr();
    }
    protected onLoad(): void {
        this.skillAttr = this.getComponent(UIComponent).arg.skillAttr;
        this.attrNode = this.node.getChildByPath("bg/Group");
    }
    InitInitialAttr(): void {
        let initialAttrLabel: Label = this.attrNode.getChildByName("Attr1").getComponent(Label);
        initialAttrLabel.string = initialAttrLabel.string.replace("%d", this.skillAttr[0].toString());
    }
    InitLevelUpAttr(): void {
        let upgradeAttrLabel: Label = this.attrNode.getChildByName("Attr2").getComponent(Label);
        upgradeAttrLabel.string = upgradeAttrLabel.string.replace("%d", this.skillAttr[1].toString());
    }
    InitGemAttr(): void {
        let gemAttrLabel: Label = this.attrNode.getChildByName("Attr3").getComponent(Label);
        gemAttrLabel.string = gemAttrLabel.string.replace("%d", this.skillAttr[2].toString());
    }
}


