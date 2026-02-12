import { _decorator, Button, Component, Label, Node, Tween, tween, UIOpacity, Vec3 } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;
export interface UIPlayerFuctionUnlockUIarg extends UIArg {
    functionRow: excel.IFuction_functionRow[];
    onClose: () => void;
}
@ccclass('UIPlayerFuctionUnlock')
export class UIPlayerFuctionUnlock extends Component {
    @property(Label)
    private functionName: Label;
    @property(Node)
    private icon: Node;
    @property(UIOpacity)
    private title: UIOpacity;
    @property(Node)
    private skip: Node;
    private primePos: Vec3;
    private begin: number = 0
    private iconRun: Tween<Node> = null;
    private titleRun: Tween<UIOpacity> = null;
    private functionRow: excel.IFuction_functionRow[];
    private onClose: () => void;
    protected onLoad(): void {
        this.primePos = this.icon.getPosition();
        // this.onClose = this.node.getComponent(UIComponent).arg.onClose;
        this.functionRow = this.node.getComponent(UIComponent).arg.functionRow;
    }
    start() {
        this.SetSkipButton();
        this.ShowAnimation();

    }
    //播放动画
    ShowAnimation(): void {
        let curFunctionRow: excel.IFuction_functionRow = this.functionRow[this.begin];
        this.functionName.string = curFunctionRow.FunctionName;
        let iconMove = tween(this.icon).to(1, { position: new Vec3(curFunctionRow.AxisXY[0], curFunctionRow.AxisXY[1], this.primePos.z) })
        let icomScale = tween(this.icon).to(1, { scale: new Vec3(0.2, 0.2, this.primePos.z,) }, { easing: 'sineIn' })
        this.iconRun = tween(this.icon).parallel(iconMove, icomScale).call(() => {
            this.UpdateCount();
        })
        this.titleRun = tween(this.title).to(1, { opacity: 0 }).call(() => {
            this.titleRun = null;
            if (this.iconRun) {
                this.iconRun.start();
            }
        })
        this.titleRun.start();
        this.skip.active = true;
    }
    //手动停止
    SetSkipButton(): void {
        this.skip.on(Button.EventType.CLICK, () => {
            if (this.titleRun) {
                this.titleRun.stop();
            }
            if (this.iconRun) {
                this.iconRun.stop();
            }
            this.skip.active = false;
            this.UpdateCount();
        })
    }
    UpdateCount(): void {
        //两个动作都不存在
        if (!this.iconRun && !this.titleRun) {
            return;
        }
        this.iconRun = null;
        this.titleRun = null;
        ++this.begin;
        if (this.begin >= this.functionRow.length) {
            //没有后续功能了
            GM.UIMgr.Close(this.node);
            // this.onClose();
            return;
        }
        this.icon.setPosition(this.primePos);
        this.icon.setScale(new Vec3(1, 1, 1));
        this.title.opacity = 255;
        this.ShowAnimation();
    }
    update(deltaTime: number) {

    }
}


