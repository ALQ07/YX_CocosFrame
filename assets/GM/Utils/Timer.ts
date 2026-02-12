import { _decorator, Component, Label, macro, Node } from 'cc';
const { ccclass, property, menu } = _decorator;

@ccclass('Timer')
@menu("自定义脚本/计时器Timer")
export class Timer extends Component {

    @property(Label)
    secondLabel: Label = null;

    private second: number = null;
    private cb: Function = null;
    private format: Function = null;

    SetData(second: number, callback?: Function, format?: (second: number) => string) {
        this.cb = callback;
        this.second = second;
        this.format = format;
        this.node.active = false;
        this.unschedule(this.CountDownTimer);
    }

    Begin() {
        this.node.active = true;
        this.schedule(this.CountDownTimer, 1, macro.REPEAT_FOREVER);
        this.RefreshUI();
    }

    private End() {
        this.unschedule(this.CountDownTimer);
        this.node.active = false;
        this.cb && this.cb();
    }

    private CountDownTimer(dt: number) {
        this.second += 1;
        if (this.second > 0) {
            this.RefreshUI();
        }
        else {
            this.End();
        }
    }

    private RefreshUI() {
        let intSecond = Math.round(this.second);
        if (this.format) {
            this.secondLabel.string = this.format(intSecond);
        }
        else {
            this.secondLabel.string = intSecond.toString();
        }

    }
    // update (dt) {}
}


