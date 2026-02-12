import { _decorator, Component, Node, RichText, tween, UITransform, Vec3 } from 'cc';
import GM from '../../../../GM/GM';
import { UIComponent } from '../../../../GM/UIMgr/UIComponent';
import { UIHome } from '../../Home/UIHome';
const { ccclass, property } = _decorator;
/**
 * 头顶跑马灯提示文字动画
 */
@ccclass('UIHorseRaceLamp')
export class UIHorseRaceLamp extends Component {
    private richText: RichText;

    get targetX() {
        return this.startX - this._bgWidth - this.richText.node.getComponent(UITransform).width;
    }

    get nv3() {
        if (!this._nv3) this._nv3 = new Vec3(0, 0, 0);
        this._nv3.x = this.targetX;
        return this._nv3;
    }

    private startX: number;
    private readonly timeNum: number = 6;
    private _bgWidth: number;
    private _runing: boolean = false;
    private _nv3: Vec3;
    private _textList = [];

    protected onLoad(): void {
        let richTextNode = this.node.getChildByPath('bg/maskNode/RichText');
        this.richText = richTextNode.getComponent(RichText);
        this.startX = richTextNode.getPosition().x;
        this._bgWidth = this.node.getChildByPath('bg').getComponent(UITransform).width;
        let arg = this.node.getComponent(UIComponent).arg;
        this.updateTextList(arg);
        UIHome.isHorseRaceLamp = true;
    }

    start() { }

    update(deltaTime: number) { }

    updateTextList(newContent) {
        if (!newContent) return;
        UIHome.isHorseRaceLamp = true;

        if (Array.isArray(newContent))
            newContent.forEach(item => this._textList.push(item));
        else
            this._textList.push(newContent);

        if (!this._runing) {
            this.runHorseRaceLamp();
        }
    }

    async runHorseRaceLamp() {
        this._runing = true;
        let leng = this._textList.length
        while (leng > 0) {
            const content = this._textList.pop();
            const runNode = this.richText.node;
            this.richText.string = content;

            await this.run(runNode, this);
            leng = this._textList.length
        }
        // for (let i = 0; i < this._textList.length; i++) {
        //     const content = this._textList[i];
        //     const runNode = this.richText.node;
        //     this.richText.string = content;

        //     await this.run(runNode, this);
        // }
        this.defaultInit();
        GM.UIMgr.Close(this.node);
        UIHome.isHorseRaceLamp = false
    }

    private run(runNode: Node, thisObj: any) {
        return new Promise((resolve) => {
            tween(runNode).to(thisObj.timeNum, { position: thisObj.nv3 }, {
                onComplete() {
                    thisObj.richText.node.setPosition(thisObj.startX, 0)
                    resolve('ok');
                },
            }).start();
        });
    }

    protected onDestroy(): void {
        this.defaultInit();
    }

    defaultInit() {
        this._runing = false;
        this._textList.length = 0;
        UIHome.isHorseRaceLamp = false
    }
}


