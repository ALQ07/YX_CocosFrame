import { _decorator, Button, Component, Label, Node, RichText } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

export interface UIRuleUIArg extends UIArg {
    title: string;//标题
    text: string;//内容
}
@ccclass('UIRule')
export class UIRule extends Component {
    private richTextNode: Node;
    private titleNode: Node;
    private closeBtn: Node;
    private richText: string;
    private title: string;
    protected onLoad(): void {
        this.richTextNode = this.node.getChildByPath("ScrollView/view/content/RichText");
        this.titleNode = this.node.getChildByPath("tltie");
        this.closeBtn = this.node.getChildByPath("chose");
        this.richText = this.node.getComponent(UIComponent).arg.text;
        this.title = this.node.getComponent(UIComponent).arg.title;
    }
    start() {
        if (this.title) {
            this.titleNode.getComponent(Label).string = this.title;
        }
        if (this.richText) {
            this.richTextNode.getComponent(RichText).string = this.richText;
        }
        this.closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
}


