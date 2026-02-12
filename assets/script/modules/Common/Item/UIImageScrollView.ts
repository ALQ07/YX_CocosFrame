import { _decorator, Button, Component, Node, NodeEventType, systemEvent, SystemEventType, Tween, tween, Vec2, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('UIImageScrollView')
export class UIImageScrollView extends Component {
    private position: Vec3[] = [];
    private viewContent: Node;
    private genderPicture1;
    private genderPicture2;
    private touchAct: Tween<Node>[] = [];
    private touchEnd: Tween<Node>[] = [];
    private isTouch: boolean = false;
    InitData(): void {
        this.viewContent = this.node.getChildByPath("bg/content");
        this.genderPicture1 = this.viewContent.getChildByPath("image1");
        this.genderPicture2 = this.viewContent.getChildByPath("image2");
        let pos: Vec3 = this.viewContent.getPosition();
        let picture1Pos: Vec3 = this.genderPicture1.getPosition();
        let picture2Pos: Vec3 = this.genderPicture2.getPosition();
        this.position.push(new Vec3(pos));
        pos.x -= picture2Pos.x - picture1Pos.x;
        this.position.push(new Vec3(pos));
    }
    public Init(path1?: string, path2?: string): void {
        this.InitData();
        this.InitSwitchPictureButton();
    }
    //设置图片切换按钮
    InitSwitchPictureButton(): void {
        let switchBtn: Node = this.node.getChildByPath("btn_switch");
        //  按下时触发的三种动作
        this.touchAct[0] = tween(this.viewContent).
            to(0.3,
                { position: this.position[1] }, { easing: 'sineInOut' }

            )
        this.touchAct[1] = tween(this.genderPicture1).
            to(0.3,
                { scale: new Vec2(0, 0) }, { easing: 'quadInOut' }
            )
        this.touchAct[2] = tween(this.genderPicture2).
            to(0.3,
                { scale: new Vec2(1, 1) }, { easing: 'quadInOut' }
            )
        //松开时触发的三种动作
        this.touchEnd[0] = tween(this.viewContent).
            to(0.3,
                { position: this.position[0] }, { easing: 'sineInOut' }

            )
        this.touchEnd[1] = tween(this.genderPicture1).
            to(0.3,
                { scale: new Vec2(1, 1) }, { easing: 'quadInOut' }
            )
        this.touchEnd[2] = tween(this.genderPicture2).
            to(0.3,
                { scale: new Vec2(0, 0) }, { easing: 'quadInOut' }
            )

        switchBtn.on(NodeEventType.TOUCH_START, (event: any) => {
            this.isTouch = true;
            this.touchAct[0].start();
            this.touchAct[1].start();
            this.touchAct[2].start();
        })
        switchBtn.on(NodeEventType.TOUCH_END, this.ClickEnd, this)
        switchBtn.on(NodeEventType.TOUCH_CANCEL, this.ClickEnd, this);
    }
    ClickEnd(): void {
        if (this.isTouch) {
            this.touchAct[0].stop();
            this.touchAct[1].stop();
            this.touchAct[2].stop();
            this.touchEnd[0].start();
            this.touchEnd[1].start();
            this.touchEnd[2].start();
            this.isTouch = false;
        }
    }
    //加载图片
    InitPicture(): void {

    }
}


