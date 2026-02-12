import { _decorator, Button, Component, instantiate, Label, Node, v3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Dropdown')
export class Dropdown extends Component {
    @property(Label)
    private Type: Label;
    @property(Label)
    private Txt: Label;
    @property(Node)
    private Bg: Node;
    @property(Node)
    private Arrow: Node;
    @property(Node)
    private Mask: Node;
    @property(Node)
    private Scroll: Node;
    @property(Node)
    private Content: Node;
    public SelectIndex = 0;
    private HandlerFun: Function;
    private DataSource: { label: string, value: any }[];

    onLoad() {
        this.Bg.on(Button.EventType.CLICK, this.toggleShow, this);
        this.Mask.on(Node.EventType.TOUCH_END, this.close, this);
        // this.Init('请选择', [{ label: '普通', value: 0 }, { label: '极品', value: 1 }], (value: number) => {
        //   console.log(value);
        // });
    }

    Init(txt: string, DataSource: { label: string, value: any }[], handler: Function, type?: string) {
        this.Txt.string = txt;
        if (type) {
            this.Type.node.active = true;
            this.Type.string = type;
        } else {
            this.Type.node.active = false;
            this.Type.string = '';
        }
        this.DataSource = DataSource;
        this.HandlerFun = handler;
        if (this.HandlerFun == null) {
            this.UiTips();
        } else {
            this.updateUI();
        }
    }
    UiTips(): void {
        this.DataSource.forEach((item, index, data) => {
            let temp = this.Content.children[index];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            };
            temp.getChildByPath('normal').active = true;
            temp.getChildByPath('normal/Label').getComponent(Label).string = item.label;
            // 隐藏最后一个Line节点
            temp.getChildByPath('line').active = index != data.length - 1;
        });
    }
    updateUI() {
        this.DataSource.forEach((item, index, data) => {
            let temp = this.Content.children[index];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            };
            temp.off(Button.EventType.CLICK);
            temp.on(Button.EventType.CLICK, () => this.selectFun(index), temp);
            temp.getChildByPath('select').active = this.SelectIndex == index;
            // temp.getChildByPath('select').active = this.SelectIndex == index;
            temp.getChildByPath('select/Label').getComponent(Label).string = item.label;
            temp.getChildByPath('normal/Label').getComponent(Label).string = item.label;
            // 隐藏最后一个Line节点
            temp.getChildByPath('line').active = index != data.length - 1;
        });
    }
    toggleShow() {
        if (!this.Scroll.active) {
            this.Scroll.active = true;
            this.Mask.active = true;
            this.Arrow.scale = v3(1, -1, 1);
        } else {
            this.close();
        }
    }
    public selectFun(i: number) {
        this.SelectIndex = i;
        const { label, value } = this.DataSource[this.SelectIndex]
        this.updateUI();
        this.Txt.string = label;
        this.HandlerFun(value);
        this.close();
    }
    close() {
        this.Scroll.active = false;
        this.Mask.active = false;
        this.Arrow.scale = v3(1, 1, 1);
    }
}

