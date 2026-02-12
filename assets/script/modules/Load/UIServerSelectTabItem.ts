import { _decorator, Component, Label, Node } from 'cc';
import { togData } from './UIServerSelect';
const { ccclass, property } = _decorator;

@ccclass('UIServerSelectTabItem')
export class UIServerSelectTabItem extends Component {
    private nameLab: Label = null;
    private normalNode: Node = null;
    private selectNode: Node = null;

    public tabIndex: number;
    public index: number = 0;
    public cb: (tabIndex: number) => void = null;

    protected onLoad(): void {
        this.initNode();
        this.node.on(Node.EventType.TOUCH_END, this.onClickTab, this);
    }

    initNode() {
        this.nameLab = this.node.getChildByPath('name').getComponent(Label);
        this.normalNode = this.node.getChildByPath('normal');
        this.selectNode = this.node.getChildByPath('select');
    }

    showUI(togdata: togData, index: number, selectIndex: number, cb: (tabIndex: number) => void) {
        this.tabIndex = index;
        this.cb = cb;
        if (togdata.type == 1) {
            this.nameLab.string = '最近登录';
        }
        else {
            // const serverGroupInfo = excel.Regional_Servers[togdata.serverGroupID];
            // this.nameLab.string = serverGroupInfo.act_name;
            this.nameLab.string = '';
        }
        this.switchSelectState(selectIndex);
    }

    switchSelectState(selectIndex: number) {
        this.selectNode.active = selectIndex == this.tabIndex;
        this.normalNode.active = !this.selectNode.active;
    }

    onClickTab() {
        //触发右侧滑动页面刷新
        this.cb(this.tabIndex);
    }

    start() {

    }

    update(deltaTime: number) {
    }
}