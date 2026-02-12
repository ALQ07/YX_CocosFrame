import { _decorator, Component, Label, Node, RichText, tween, UITransform, v3, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('UINoticeLED')
export class UINoticeLED extends Component {
    private text: Label;

    private StartPos: Vec3;
    private NoticeArray: Array<string> = [];

    public onLoad(): void {
        this.initData();
    }

    public initData() {
        this.text = this.node.getChildByPath('txt').getComponent(Label);
        this.text.node.active = false;

        this.StartPos = v3(this.node.getComponent(UITransform).width / 2, 0, 0);
        this.text.node.setPosition(this.StartPos);

    }

    public showNotice(notice: string) {
        if (this.text.node.active) {
            this.NoticeArray.push(notice);
        }
        else {
            this.NoticeArray.push(notice);
            this.text.node.active = true;
            this.moveNotice();
        }
    }

    private moveNotice() {
        this.text.string = this.NoticeArray[0];
        if (this.NoticeArray.length > 1)
            this.NoticeArray.splice(0, 1);

        let endPos = v3(-(this.node.getComponent(UITransform).width / 2 + this.text.getComponent(UITransform).width + 100), 0, 0);
        let time = (this.StartPos.x - endPos.x) / 300;
        tween(this.text.node)
            .to(time, { position: endPos })
            .call(() => {
                this.text.node.setPosition(this.StartPos);
                if (this.NoticeArray.length == 0) {
                    this.text.node.active = false;
                } else {
                    this.moveNotice();
                }
            }).start();
    }
}


