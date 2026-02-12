import { _decorator, Node, Button, isValid } from "cc";
const { ccclass, property } = _decorator;

enum EventType { SELECT = "select", }

@ccclass("debug$ComboBox")
export class debug$ComboBox extends Button {
    @property(Node) public expandNode: Node = null;
    @property(Node) public items: Node = null;

    public static EventType: typeof EventType & typeof Button.EventType = Object.assign(EventType, Button.EventType) as any;

    protected start(): void {
        if (!this.items) return;
        this.items.active = false;
        let parent = this.items.parent;
        let expand = () => {
            let active = this.items.active = !this.items.active;
            this.items.setParent(active && this.expandNode || parent, true);
        };
        this.node.on(Button.EventType.CLICK, expand, this);
        for (let item of this.items.children) {
            item.on(Button.EventType.CLICK, (button: Button) => {
                expand();
                this.node.emit(debug$ComboBox.EventType.SELECT, button);
            }, this);
        }
    }
}