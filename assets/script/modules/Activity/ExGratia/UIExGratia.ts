import { _decorator, Button, Component, Node } from 'cc';
import GM from '../../../../GM/GM';
import { UIArg } from '../../../../GM/UIMgr/UIMgr';
import { UIComponent } from '../../../../GM/UIMgr/UIComponent';
const { ccclass, property } = _decorator;
export interface UIExGratiaUIArg extends UIArg {
    index: number;//显示的层数
}
@ccclass('UIExGratia')
export class UIExGratia extends Component {
    @property(Node)
    private CloseBtn: Node = null;
    @property(Node)
    private PassportBtn: Node = null;
    @property(Node)
    private BattlePassBtn: Node = null;
    @property(Node)
    private FundBtn: Node = null;
    @property([Node])
    private pages: Node[] = [];

    start() {
        let index: number = this.node.getComponent(UIComponent).arg.index;
        if (index) {
            this.showPage(index);
        }
        this.CloseBtn.on(Button.EventType.CLICK, () => GM.UIMgr.Close(this.node));
        this.PassportBtn.on(Button.EventType.CLICK, () => this.showPage(0));
        this.BattlePassBtn.on(Button.EventType.CLICK, () => this.showPage(1));
        this.FundBtn.on(Button.EventType.CLICK, () => this.showPage(2));
    }

    showPage(index: number) {
        for (let i = 0; i < this.pages.length; i++) {
            this.pages[i].active = i == index;
        }
    }

    update(deltaTime: number) {

    }
}


